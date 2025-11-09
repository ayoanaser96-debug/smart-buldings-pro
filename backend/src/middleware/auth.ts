import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { environmentConfig } from '../config/environment';
import { redisService } from '../config/redis';

// Extend Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: any;
      organizationId?: string;
    }
  }
}

interface JWTPayload {
  userId: string;
  organizationId: string;
  email: string;
  role: string;
  permissions: string[];
  iat?: number;
  exp?: number;
}

interface AuthMiddlewareOptions {
  optional?: boolean;
  permissions?: string[];
  roles?: string[];
}

/**
 * JWT Authentication Middleware
 * Verifies JWT token and attaches user information to request
 */
export const authMiddleware = (options: AuthMiddlewareOptions = {}) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = extractToken(req);

      if (!token) {
        if (options.optional) {
          return next();
        }
        return res.status(401).json({
          error: 'Authentication required',
          message: 'No token provided',
        });
      }

      // Check if token is blacklisted
      const isBlacklisted = await isTokenBlacklisted(token);
      if (isBlacklisted) {
        return res.status(401).json({
          error: 'Token invalid',
          message: 'Token has been revoked',
        });
      }

      // Verify and decode token
      const decoded = jwt.verify(token, environmentConfig.JWT_SECRET) as JWTPayload;

      // Get user from database
      const user = await User.findById(decoded.userId)
        .populate('organizationId')
        .select('-password');

      if (!user) {
        return res.status(401).json({
          error: 'Authentication failed',
          message: 'User not found',
        });
      }

      // Check if user account is active
      if (user.status !== 'active') {
        return res.status(401).json({
          error: 'Account inactive',
          message: 'Your account has been suspended',
        });
      }

      // Attach user information to request
      req.user = {
        id: user._id,
        email: user.email,
        role: user.role,
        permissions: user.permissions,
        organizationId: user.organizationId,
        sites: user.sites,
      };
      req.organizationId = user.organizationId.toString();

      // Check role-based access
      if (options.roles && options.roles.length > 0) {
        if (!options.roles.includes(user.role)) {
          return res.status(403).json({
            error: 'Insufficient permissions',
            message: `Required role: ${options.roles.join(' or ')}`,
          });
        }
      }

      // Check permission-based access
      if (options.permissions && options.permissions.length > 0) {
        const hasPermission = options.permissions.some(permission =>
          user.permissions.includes(permission)
        );

        if (!hasPermission) {
          return res.status(403).json({
            error: 'Insufficient permissions',
            message: `Required permission: ${options.permissions.join(' or ')}`,
          });
        }
      }

      next();
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        return res.status(401).json({
          error: 'Invalid token',
          message: error.message,
        });
      }

      if (error instanceof jwt.TokenExpiredError) {
        return res.status(401).json({
          error: 'Token expired',
          message: 'Please refresh your token',
        });
      }

      console.error('Auth middleware error:', error);
      return res.status(500).json({
        error: 'Authentication error',
        message: 'Internal server error',
      });
    }
  };
};

/**
 * Permission-based authorization middleware
 */
export const requirePermissions = (...permissions: string[]) => {
  return authMiddleware({ permissions });
};

/**
 * Role-based authorization middleware
 */
export const requireRoles = (...roles: string[]) => {
  return authMiddleware({ roles });
};

/**
 * Site access authorization middleware
 * Ensures user has access to the requested site
 */
export const requireSiteAccess = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const siteId = req.params.siteId || req.body.siteId || req.query.siteId;

    if (!siteId) {
      return res.status(400).json({
        error: 'Site ID required',
        message: 'Site ID must be provided',
      });
    }

    const user = req.user;

    // Super admin and org admin have access to all sites
    if (user.role === 'super_admin' || user.role === 'org_admin') {
      return next();
    }

    // Check if user has access to specific site
    if (user.sites && user.sites.length > 0) {
      const hasAccess = user.sites.includes(siteId);
      if (!hasAccess) {
        return res.status(403).json({
          error: 'Site access denied',
          message: 'You do not have access to this site',
        });
      }
    }

    next();
  } catch (error) {
    console.error('Site access middleware error:', error);
    return res.status(500).json({
      error: 'Authorization error',
      message: 'Internal server error',
    });
  }
};

/**
 * Organization access middleware
 * Ensures user belongs to the same organization
 */
export const requireSameOrganization = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const targetUserId = req.params.userId || req.body.userId;
    
    if (targetUserId) {
      const targetUser = await User.findById(targetUserId).select('organizationId');
      
      if (!targetUser) {
        return res.status(404).json({
          error: 'User not found',
          message: 'Target user does not exist',
        });
      }

      if (targetUser.organizationId.toString() !== req.organizationId) {
        return res.status(403).json({
          error: 'Access denied',
          message: 'You can only access users from your organization',
        });
      }
    }

    next();
  } catch (error) {
    console.error('Organization access middleware error:', error);
    return res.status(500).json({
      error: 'Authorization error',
      message: 'Internal server error',
    });
  }
};

/**
 * Extract JWT token from request headers
 */
function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  // Check for token in cookie (optional)
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }

  return null;
}

/**
 * Check if token is blacklisted in Redis
 */
async function isTokenBlacklisted(token: string): Promise<boolean> {
  try {
    const result = await redisService.get(`blacklist:${token}`);
    return result !== null;
  } catch (error) {
    console.error('Error checking token blacklist:', error);
    return false; // Fail open - don't block valid tokens due to Redis issues
  }
}

/**
 * Add token to blacklist (for logout)
 */
export async function blacklistToken(token: string, expiration: number): Promise<void> {
  try {
    const ttl = Math.max(0, expiration - Math.floor(Date.now() / 1000));
    if (ttl > 0) {
      await redisService.set(`blacklist:${token}`, 'revoked', ttl);
    }
  } catch (error) {
    console.error('Error blacklisting token:', error);
    throw error;
  }
}

/**
 * Generate JWT token
 */
export function generateToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, environmentConfig.JWT_SECRET, {
    expiresIn: environmentConfig.JWT_EXPIRES_IN,
  });
}

/**
 * Generate refresh token
 */
export function generateRefreshToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, environmentConfig.JWT_REFRESH_SECRET, {
    expiresIn: environmentConfig.JWT_REFRESH_EXPIRES_IN,
  });
}

/**
 * Verify refresh token
 */
export function verifyRefreshToken(token: string): JWTPayload {
  return jwt.verify(token, environmentConfig.JWT_REFRESH_SECRET) as JWTPayload;
}

export default authMiddleware;



