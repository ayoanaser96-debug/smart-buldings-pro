import express from 'express';
import { body, query, param, validationResult } from 'express-validator';
import { User, UserRole, PERMISSIONS } from '../../models/User';
import { Organization } from '../../models/Organization';
import { Site } from '../../models/Site';
import { requirePermissions, requireRoles } from '../../middleware/auth';
import { asyncHandler } from '../../middleware/errorHandler';
import { businessLogger } from '../../utils/logger';
import mongoose from 'mongoose';

const router = express.Router();

/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: Get all users with filtering and pagination (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: organizationId
 *         schema:
 *           type: string
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: List of users
 *       403:
 *         description: Insufficient permissions
 */
router.get('/users', [
  requireRoles(UserRole.SUPER_ADMIN, UserRole.ORG_ADMIN),
  query('organizationId').optional().isMongoId().withMessage('Invalid organization ID'),
  query('role').optional().isIn(Object.values(UserRole)).withMessage('Invalid role'),
  query('status').optional().isIn(['active', 'inactive', 'suspended']).withMessage('Invalid status'),
  query('search').optional().isString().trim(),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt()
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  const {
    organizationId,
    role,
    status,
    search,
    page = 1,
    limit = 20
  } = req.query;

  try {
    // Build query
    const query: any = {};

    // Super admin can see all users, org admin only their organization
    if (req.user.role === UserRole.ORG_ADMIN) {
      query.organizationId = req.user.organizationId;
    } else if (organizationId) {
      query.organizationId = organizationId;
    }

    if (role) query.role = role;
    if (status) query.status = status;

    // Text search
    if (search) {
      query.$or = [
        { 'profile.firstName': new RegExp(search as string, 'i') },
        { 'profile.lastName': new RegExp(search as string, 'i') },
        { email: new RegExp(search as string, 'i') }
      ];
    }

    // Execute query with pagination
    const skip = (page - 1) * limit;
    const [users, totalCount] = await Promise.all([
      User.find(query)
        .populate('organizationId', 'name type')
        .populate('sites', 'name address')
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query)
    ]);

    res.status(200).json({
      message: 'Users retrieved successfully',
      data: {
        users,
        pagination: {
          page,
          limit,
          totalCount,
          totalPages: Math.ceil(totalCount / limit),
          hasNextPage: page < Math.ceil(totalCount / limit),
          hasPrevPage: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      error: 'Failed to retrieve users',
      message: 'An error occurred while retrieving users'
    });
  }
}));

/**
 * @swagger
 * /admin/users:
 *   post:
 *     summary: Create new user (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - firstName
 *               - lastName
 *               - organizationId
 *               - role
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               organizationId:
 *                 type: string
 *               role:
 *                 type: string
 *               sites:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: User created successfully
 *       400:
 *         description: Validation error
 *       403:
 *         description: Insufficient permissions
 */
router.post('/users', [
  requireRoles(UserRole.SUPER_ADMIN, UserRole.ORG_ADMIN),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('firstName').trim().isLength({ min: 1 }).withMessage('First name is required'),
  body('lastName').trim().isLength({ min: 1 }).withMessage('Last name is required'),
  body('organizationId').isMongoId().withMessage('Valid organization ID is required'),
  body('role').isIn(Object.values(UserRole)).withMessage('Valid role is required'),
  body('sites').optional().isArray().withMessage('Sites must be an array'),
  body('sites.*').optional().isMongoId().withMessage('Each site must be a valid ID')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  try {
    const {
      email,
      password,
      firstName,
      lastName,
      organizationId,
      role,
      sites = []
    } = req.body;

    // Check if org admin is trying to create user in their organization
    if (req.user.role === UserRole.ORG_ADMIN && organizationId !== req.user.organizationId) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You can only create users in your organization'
      });
    }

    // Check if super admin is trying to create another super admin
    if (role === UserRole.SUPER_ADMIN && req.user.role !== UserRole.SUPER_ADMIN) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'Only super admins can create super admin users'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        error: 'User already exists',
        message: 'A user with this email already exists'
      });
    }

    // Verify organization exists
    const organization = await Organization.findById(organizationId);
    if (!organization) {
      return res.status(404).json({
        error: 'Organization not found',
        message: 'The specified organization does not exist'
      });
    }

    // Check organization user limit
    const canAddUser = await organization.canAddUser();
    if (!canAddUser) {
      return res.status(400).json({
        error: 'User limit exceeded',
        message: 'Organization has reached its user limit'
      });
    }

    // Verify sites belong to the organization
    if (sites.length > 0) {
      const sitesCount = await Site.countDocuments({
        _id: { $in: sites },
        organizationId
      });
      
      if (sitesCount !== sites.length) {
        return res.status(400).json({
          error: 'Invalid sites',
          message: 'Some sites do not belong to the specified organization'
        });
      }
    }

    // Create user
    const user = new User({
      email,
      password,
      organizationId,
      role,
      sites,
      profile: {
        firstName,
        lastName
      },
      createdBy: req.user.id
    });

    await user.save();

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    businessLogger.accessEvent(
      req.user.id,
      organizationId,
      'user_created',
      'success'
    );

    res.status(201).json({
      message: 'User created successfully',
      data: { user: userResponse }
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({
      error: 'Failed to create user',
      message: 'An error occurred while creating the user'
    });
  }
}));

/**
 * @swagger
 * /admin/users/{id}:
 *   put:
 *     summary: Update user (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User updated successfully
 *       404:
 *         description: User not found
 *       403:
 *         description: Insufficient permissions
 */
router.put('/users/:id', [
  requireRoles(UserRole.SUPER_ADMIN, UserRole.ORG_ADMIN),
  param('id').isMongoId().withMessage('Invalid user ID'),
  body('email').optional().isEmail().normalizeEmail(),
  body('firstName').optional().trim().isLength({ min: 1 }),
  body('lastName').optional().trim().isLength({ min: 1 }),
  body('role').optional().isIn(Object.values(UserRole)),
  body('status').optional().isIn(['active', 'inactive', 'suspended']),
  body('sites').optional().isArray(),
  body('sites.*').optional().isMongoId()
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        error: 'User not found',
        message: 'User with the specified ID does not exist'
      });
    }

    // Check permissions
    if (req.user.role === UserRole.ORG_ADMIN) {
      if (user.organizationId.toString() !== req.user.organizationId) {
        return res.status(403).json({
          error: 'Access denied',
          message: 'You can only manage users in your organization'
        });
      }
    }

    // Prevent non-super admins from modifying super admin users
    if (user.role === UserRole.SUPER_ADMIN && req.user.role !== UserRole.SUPER_ADMIN) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'Only super admins can modify super admin users'
      });
    }

    // Update user fields
    const updateFields = [
      'email', 'role', 'status', 'sites'
    ];
    
    updateFields.forEach(field => {
      if (req.body[field] !== undefined) {
        if (field === 'email' || field === 'role' || field === 'status' || field === 'sites') {
          user[field] = req.body[field];
        }
      }
    });

    // Update profile fields
    if (req.body.firstName) user.profile.firstName = req.body.firstName;
    if (req.body.lastName) user.profile.lastName = req.body.lastName;
    if (req.body.phone) user.profile.phone = req.body.phone;
    if (req.body.jobTitle) user.profile.jobTitle = req.body.jobTitle;
    if (req.body.department) user.profile.department = req.body.department;

    await user.save();

    const userResponse = user.toObject();
    delete userResponse.password;

    businessLogger.accessEvent(
      req.user.id,
      user.organizationId.toString(),
      'user_updated',
      'success'
    );

    res.status(200).json({
      message: 'User updated successfully',
      data: { user: userResponse }
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      error: 'Failed to update user',
      message: 'An error occurred while updating the user'
    });
  }
}));

/**
 * @swagger
 * /admin/users/{id}:
 *   delete:
 *     summary: Delete user (Super Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User deleted successfully
 *       404:
 *         description: User not found
 *       403:
 *         description: Insufficient permissions
 */
router.delete('/users/:id', [
  requireRoles(UserRole.SUPER_ADMIN),
  param('id').isMongoId().withMessage('Invalid user ID')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        error: 'User not found',
        message: 'User with the specified ID does not exist'
      });
    }

    // Prevent deletion of super admin users
    if (user.role === UserRole.SUPER_ADMIN) {
      return res.status(403).json({
        error: 'Cannot delete',
        message: 'Super admin users cannot be deleted'
      });
    }

    await User.findByIdAndDelete(req.params.id);

    businessLogger.accessEvent(
      req.user.id,
      user.organizationId.toString(),
      'user_deleted',
      'success'
    );

    res.status(200).json({
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      error: 'Failed to delete user',
      message: 'An error occurred while deleting the user'
    });
  }
}));

/**
 * @swagger
 * /admin/organizations:
 *   get:
 *     summary: Get all organizations (Super Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of organizations
 *       403:
 *         description: Insufficient permissions
 */
router.get('/organizations', [
  requireRoles(UserRole.SUPER_ADMIN),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt()
], asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;

  try {
    const skip = (page - 1) * limit;
    const [organizations, totalCount] = await Promise.all([
      Organization.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Organization.countDocuments()
    ]);

    res.status(200).json({
      message: 'Organizations retrieved successfully',
      data: {
        organizations,
        pagination: {
          page,
          limit,
          totalCount,
          totalPages: Math.ceil(totalCount / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get organizations error:', error);
    res.status(500).json({
      error: 'Failed to retrieve organizations',
      message: 'An error occurred while retrieving organizations'
    });
  }
}));

/**
 * @swagger
 * /admin/system/stats:
 *   get:
 *     summary: Get system statistics (Super Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: System statistics
 *       403:
 *         description: Insufficient permissions
 */
router.get('/system/stats', [
  requireRoles(UserRole.SUPER_ADMIN)
], asyncHandler(async (req, res) => {
  try {
    const [
      totalOrganizations,
      totalUsers,
      totalSites,
      totalDevices,
      usersByRole,
      organizationsByPlan
    ] = await Promise.all([
      Organization.countDocuments(),
      User.countDocuments(),
      Site.countDocuments(),
      mongoose.model('Device').countDocuments(),
      User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } }
      ]),
      Organization.aggregate([
        { $group: { _id: '$subscription.plan', count: { $sum: 1 } } }
      ])
    ]);

    const stats = {
      totals: {
        organizations: totalOrganizations,
        users: totalUsers,
        sites: totalSites,
        devices: totalDevices
      },
      usersByRole: usersByRole.reduce((acc: any, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      organizationsByPlan: organizationsByPlan.reduce((acc: any, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {})
    };

    res.status(200).json({
      message: 'System statistics retrieved successfully',
      data: { stats }
    });
  } catch (error) {
    console.error('Get system stats error:', error);
    res.status(500).json({
      error: 'Failed to retrieve system statistics',
      message: 'An error occurred while retrieving system statistics'
    });
  }
}));

export default router;



