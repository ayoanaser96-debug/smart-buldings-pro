import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - email
 *         - password
 *         - organizationId
 *         - role
 *       properties:
 *         _id:
 *           type: string
 *           description: User unique identifier
 *         organizationId:
 *           type: string
 *           description: Organization the user belongs to
 *         email:
 *           type: string
 *           format: email
 *           description: User email address
 *         role:
 *           type: string
 *           enum: [super_admin, org_admin, site_manager, tenant, maintenance, security]
 *           description: User role in the system
 *         permissions:
 *           type: array
 *           items:
 *             type: string
 *           description: List of permissions assigned to the user
 *         sites:
 *           type: array
 *           items:
 *             type: string
 *           description: List of site IDs the user has access to
 *         profile:
 *           type: object
 *           properties:
 *             firstName:
 *               type: string
 *             lastName:
 *               type: string
 *             phone:
 *               type: string
 *             avatar:
 *               type: string
 *             jobTitle:
 *               type: string
 *             department:
 *               type: string
 *         preferences:
 *           type: object
 *           properties:
 *             language:
 *               type: string
 *               default: en-US
 *             timezone:
 *               type: string
 *               default: America/Los_Angeles
 *             theme:
 *               type: string
 *               enum: [light, dark, auto]
 *               default: light
 *         status:
 *           type: string
 *           enum: [active, inactive, suspended]
 *           default: active
 *         lastLogin:
 *           type: string
 *           format: date-time
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

// Interface for User document
export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  organizationId: mongoose.Types.ObjectId;
  email: string;
  password: string;
  role: UserRole;
  permissions: string[];
  sites: mongoose.Types.ObjectId[];
  profile: {
    firstName: string;
    lastName: string;
    phone?: string;
    avatar?: string;
    jobTitle?: string;
    department?: string;
  };
  preferences: {
    language: string;
    timezone: string;
    theme: 'light' | 'dark' | 'auto';
    notifications: {
      email: boolean;
      sms: boolean;
      push: boolean;
      alertTypes: string[];
    };
    dashboard: {
      defaultView: string;
      autoRefresh: number;
    };
  };
  security: {
    mfaEnabled: boolean;
    mfaSecret?: string;
    lastPasswordChange: Date;
    failedLoginAttempts: number;
    accountLocked: boolean;
    lockoutUntil?: Date;
  };
  status: 'active' | 'inactive' | 'suspended';
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: mongoose.Types.ObjectId;

  // Instance methods
  comparePassword(candidatePassword: string): Promise<boolean>;
  getPublicProfile(): Partial<IUser>;
  hasPermission(permission: string): boolean;
  hasSiteAccess(siteId: string): boolean;
  incrementLoginAttempts(): Promise<void>;
  resetLoginAttempts(): Promise<void>;
  lockAccount(): Promise<void>;
  unlockAccount(): Promise<void>;
}

// User roles enum
export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  ORG_ADMIN = 'org_admin',
  SITE_MANAGER = 'site_manager',
  TENANT = 'tenant',
  MAINTENANCE = 'maintenance',
  SECURITY = 'security'
}

// Permission constants
export const PERMISSIONS = {
  // Site management
  SITES_READ: 'sites:read',
  SITES_WRITE: 'sites:write',
  SITES_DELETE: 'sites:delete',

  // Device management
  DEVICES_READ: 'devices:read',
  DEVICES_WRITE: 'devices:write',
  DEVICES_DELETE: 'devices:delete',
  DEVICES_CONTROL: 'devices:control',

  // Energy management
  ENERGY_READ: 'energy:read',
  ENERGY_WRITE: 'energy:write',
  ENERGY_ANALYTICS: 'energy:analytics',

  // Access control
  ACCESS_READ: 'access:read',
  ACCESS_WRITE: 'access:write',
  ACCESS_MANAGE: 'access:manage',
  ACCESS_LOGS: 'access:logs',

  // User management
  USERS_READ: 'users:read',
  USERS_WRITE: 'users:write',
  USERS_DELETE: 'users:delete',

  // Alert management
  ALERTS_READ: 'alerts:read',
  ALERTS_WRITE: 'alerts:write',
  ALERTS_MANAGE: 'alerts:manage',

  // Report generation
  REPORTS_READ: 'reports:read',
  REPORTS_GENERATE: 'reports:generate',
  REPORTS_EXPORT: 'reports:export',

  // Maintenance
  MAINTENANCE_READ: 'maintenance:read',
  MAINTENANCE_WRITE: 'maintenance:write',
  MAINTENANCE_ASSIGN: 'maintenance:assign',

  // Organization management
  ORG_READ: 'org:read',
  ORG_WRITE: 'org:write',
  ORG_SETTINGS: 'org:settings',

  // System administration
  SYSTEM_ADMIN: 'system:admin',
  SYSTEM_LOGS: 'system:logs',
  SYSTEM_HEALTH: 'system:health'
};

// Default permissions by role
export const DEFAULT_ROLE_PERMISSIONS = {
  [UserRole.SUPER_ADMIN]: Object.values(PERMISSIONS),
  
  [UserRole.ORG_ADMIN]: [
    PERMISSIONS.SITES_READ,
    PERMISSIONS.SITES_WRITE,
    PERMISSIONS.DEVICES_READ,
    PERMISSIONS.DEVICES_WRITE,
    PERMISSIONS.DEVICES_CONTROL,
    PERMISSIONS.ENERGY_READ,
    PERMISSIONS.ENERGY_WRITE,
    PERMISSIONS.ENERGY_ANALYTICS,
    PERMISSIONS.ACCESS_READ,
    PERMISSIONS.ACCESS_WRITE,
    PERMISSIONS.ACCESS_MANAGE,
    PERMISSIONS.ACCESS_LOGS,
    PERMISSIONS.USERS_READ,
    PERMISSIONS.USERS_WRITE,
    PERMISSIONS.ALERTS_READ,
    PERMISSIONS.ALERTS_WRITE,
    PERMISSIONS.ALERTS_MANAGE,
    PERMISSIONS.REPORTS_READ,
    PERMISSIONS.REPORTS_GENERATE,
    PERMISSIONS.REPORTS_EXPORT,
    PERMISSIONS.MAINTENANCE_READ,
    PERMISSIONS.MAINTENANCE_WRITE,
    PERMISSIONS.MAINTENANCE_ASSIGN,
    PERMISSIONS.ORG_READ,
    PERMISSIONS.ORG_WRITE,
    PERMISSIONS.ORG_SETTINGS
  ],
  
  [UserRole.SITE_MANAGER]: [
    PERMISSIONS.SITES_READ,
    PERMISSIONS.DEVICES_READ,
    PERMISSIONS.DEVICES_WRITE,
    PERMISSIONS.DEVICES_CONTROL,
    PERMISSIONS.ENERGY_READ,
    PERMISSIONS.ENERGY_WRITE,
    PERMISSIONS.ENERGY_ANALYTICS,
    PERMISSIONS.ACCESS_READ,
    PERMISSIONS.ACCESS_WRITE,
    PERMISSIONS.ACCESS_MANAGE,
    PERMISSIONS.ACCESS_LOGS,
    PERMISSIONS.ALERTS_READ,
    PERMISSIONS.ALERTS_WRITE,
    PERMISSIONS.REPORTS_READ,
    PERMISSIONS.REPORTS_GENERATE,
    PERMISSIONS.MAINTENANCE_READ,
    PERMISSIONS.MAINTENANCE_WRITE,
    PERMISSIONS.MAINTENANCE_ASSIGN
  ],
  
  [UserRole.TENANT]: [
    PERMISSIONS.DEVICES_READ,
    PERMISSIONS.ENERGY_READ,
    PERMISSIONS.ALERTS_READ,
    PERMISSIONS.MAINTENANCE_READ,
    PERMISSIONS.MAINTENANCE_WRITE
  ],
  
  [UserRole.MAINTENANCE]: [
    PERMISSIONS.DEVICES_READ,
    PERMISSIONS.ALERTS_READ,
    PERMISSIONS.MAINTENANCE_READ,
    PERMISSIONS.MAINTENANCE_WRITE,
    PERMISSIONS.ACCESS_READ
  ],
  
  [UserRole.SECURITY]: [
    PERMISSIONS.ACCESS_READ,
    PERMISSIONS.ACCESS_WRITE,
    PERMISSIONS.ACCESS_MANAGE,
    PERMISSIONS.ACCESS_LOGS,
    PERMISSIONS.ALERTS_READ,
    PERMISSIONS.DEVICES_READ
  ]
};

// User schema
const userSchema = new Schema<IUser>({
  organizationId: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: true,
    minlength: 8,
    select: false // Don't include password in query results by default
  },
  role: {
    type: String,
    enum: Object.values(UserRole),
    required: true,
    default: UserRole.TENANT
  },
  permissions: [{
    type: String,
    enum: Object.values(PERMISSIONS)
  }],
  sites: [{
    type: Schema.Types.ObjectId,
    ref: 'Site'
  }],
  profile: {
    firstName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50
    },
    phone: {
      type: String,
      trim: true,
      match: [/^\+?[\d\s\-\(\)]+$/, 'Please enter a valid phone number']
    },
    avatar: {
      type: String,
      trim: true
    },
    jobTitle: {
      type: String,
      trim: true,
      maxlength: 100
    },
    department: {
      type: String,
      trim: true,
      maxlength: 100
    }
  },
  preferences: {
    language: {
      type: String,
      default: 'en-US',
      trim: true
    },
    timezone: {
      type: String,
      default: 'America/Los_Angeles',
      trim: true
    },
    theme: {
      type: String,
      enum: ['light', 'dark', 'auto'],
      default: 'light'
    },
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      sms: {
        type: Boolean,
        default: false
      },
      push: {
        type: Boolean,
        default: true
      },
      alertTypes: [{
        type: String,
        enum: ['critical', 'warning', 'info'],
        default: ['critical', 'warning']
      }]
    },
    dashboard: {
      defaultView: {
        type: String,
        default: 'overview',
        trim: true
      },
      autoRefresh: {
        type: Number,
        default: 300, // 5 minutes
        min: 30,
        max: 3600
      }
    }
  },
  security: {
    mfaEnabled: {
      type: Boolean,
      default: false
    },
    mfaSecret: {
      type: String,
      select: false
    },
    lastPasswordChange: {
      type: Date,
      default: Date.now
    },
    failedLoginAttempts: {
      type: Number,
      default: 0
    },
    accountLocked: {
      type: Boolean,
      default: false
    },
    lockoutUntil: {
      type: Date
    }
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active'
  },
  lastLogin: {
    type: Date
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes
userSchema.index({ organizationId: 1, email: 1 }, { unique: true });
userSchema.index({ organizationId: 1, role: 1 });
userSchema.index({ sites: 1 });
userSchema.index({ status: 1 });
userSchema.index({ lastLogin: -1 });

// Virtual for full name
userSchema.virtual('fullName').get(function(this: IUser) {
  return `${this.profile.firstName} ${this.profile.lastName}`;
});

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return next();

  try {
    // Hash password with cost of 12
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    
    // Update last password change timestamp
    this.security.lastPasswordChange = new Date();
    
    next();
  } catch (error) {
    next(error as Error);
  }
});

// Pre-save middleware to set default permissions based on role
userSchema.pre('save', function(next) {
  if (this.isModified('role') || this.isNew) {
    this.permissions = DEFAULT_ROLE_PERMISSIONS[this.role] || [];
  }
  next();
});

// Instance method to compare password
userSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

// Instance method to get public profile (excluding sensitive data)
userSchema.methods.getPublicProfile = function(): Partial<IUser> {
  const userObject = this.toObject();
  delete userObject.password;
  delete userObject.security.mfaSecret;
  return userObject;
};

// Instance method to check if user has specific permission
userSchema.methods.hasPermission = function(permission: string): boolean {
  return this.permissions.includes(permission);
};

// Instance method to check if user has access to specific site
userSchema.methods.hasSiteAccess = function(siteId: string): boolean {
  // Super admin and org admin have access to all sites
  if (this.role === UserRole.SUPER_ADMIN || this.role === UserRole.ORG_ADMIN) {
    return true;
  }
  
  // Check if user has specific site access
  return this.sites.some((site: mongoose.Types.ObjectId) => site.toString() === siteId);
};

// Instance method to increment failed login attempts
userSchema.methods.incrementLoginAttempts = async function(): Promise<void> {
  this.security.failedLoginAttempts += 1;
  
  // Lock account after 5 failed attempts
  if (this.security.failedLoginAttempts >= 5) {
    this.security.accountLocked = true;
    this.security.lockoutUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
  }
  
  await this.save();
};

// Instance method to reset failed login attempts
userSchema.methods.resetLoginAttempts = async function(): Promise<void> {
  this.security.failedLoginAttempts = 0;
  this.security.accountLocked = false;
  this.security.lockoutUntil = undefined;
  await this.save();
};

// Instance method to lock account
userSchema.methods.lockAccount = async function(): Promise<void> {
  this.security.accountLocked = true;
  this.status = 'suspended';
  await this.save();
};

// Instance method to unlock account
userSchema.methods.unlockAccount = async function(): Promise<void> {
  this.security.accountLocked = false;
  this.security.failedLoginAttempts = 0;
  this.security.lockoutUntil = undefined;
  this.status = 'active';
  await this.save();
};

export const User = mongoose.model<IUser>('User', userSchema);
export default User;



