import express from 'express';
import { body, query, param, validationResult } from 'express-validator';
import { Alert, AlertSeverity, AlertStatus, AlertType } from '../../models/Alert';
import { Site } from '../../models/Site';
import { Device } from '../../models/Device';
import { requireAuth, requirePermissions } from '../../middleware/auth';
import { asyncHandler } from '../../middleware/errorHandler';
import { notificationService } from '../../services/notificationService';
import logger from '../../utils/logger';
import mongoose from 'mongoose';

const router = express.Router();

// Apply authentication to all routes
router.use(requireAuth);

/**
 * @swagger
 * /alerts:
 *   get:
 *     summary: Get alerts with filtering and pagination
 *     tags: [Alerts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: siteId
 *         schema:
 *           type: string
 *       - in: query
 *         name: severity
 *         schema:
 *           type: string
 *           enum: [info, warning, critical, emergency]
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, acknowledged, resolved, suppressed]
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *       - in: query
 *         name: assignedTo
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
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, priority, severity, updatedAt]
 *           default: createdAt
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *     responses:
 *       200:
 *         description: List of alerts
 *       400:
 *         description: Validation error
 */
router.get('/', [
  query('siteId').optional().isMongoId().withMessage('Invalid site ID'),
  query('severity').optional().isIn(Object.values(AlertSeverity)),
  query('status').optional().isIn(Object.values(AlertStatus)),
  query('type').optional().isIn(Object.values(AlertType)),
  query('assignedTo').optional().isMongoId().withMessage('Invalid user ID'),
  query('search').optional().isString().trim(),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('sortBy').optional().isIn(['createdAt', 'priority', 'severity', 'updatedAt']),
  query('sortOrder').optional().isIn(['asc', 'desc'])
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
      siteId,
      severity,
      status,
      type,
      assignedTo,
      search,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build query based on user's site access
    const query: any = {};

    // Filter by user's accessible sites
    if (req.user.sites && req.user.sites.length > 0) {
      query.siteId = { $in: req.user.sites };
    }

    // Apply additional filters
    if (siteId) {
      if (!req.user.sites?.includes(siteId as string)) {
        return res.status(403).json({
          error: 'Access denied',
          message: 'You do not have access to this site'
        });
      }
      query.siteId = siteId;
    }

    if (severity) query.severity = severity;
    if (status) query.status = status;
    if (type) query.type = type;
    if (assignedTo) query.assignedTo = assignedTo;

    // Text search
    if (search) {
      query.$text = { $search: search as string };
    }

    // Build sort object
    const sort: any = {};
    sort[sortBy as string] = sortOrder === 'asc' ? 1 : -1;

    // Execute query with pagination
    const skip = (page - 1) * limit;
    
    const [alerts, totalCount, criticalCount, warningCount] = await Promise.all([
      Alert.find(query)
        .populate('siteId', 'name address')
        .populate('deviceId', 'name type location')
        .populate('assignedTo', 'profile.firstName profile.lastName email')
        .populate('actions.userId', 'profile.firstName profile.lastName')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Alert.countDocuments(query),
      Alert.countDocuments({ ...query, severity: AlertSeverity.CRITICAL, status: AlertStatus.ACTIVE }),
      Alert.countDocuments({ ...query, severity: AlertSeverity.WARNING, status: AlertStatus.ACTIVE })
    ]);

    res.status(200).json({
      message: 'Alerts retrieved successfully',
      data: {
        alerts,
        pagination: {
          page,
          limit,
          totalCount,
          totalPages: Math.ceil(totalCount / limit),
          hasNextPage: page < Math.ceil(totalCount / limit),
          hasPrevPage: page > 1
        },
        summary: {
          criticalAlerts: criticalCount,
          warningAlerts: warningCount,
          totalActiveAlerts: criticalCount + warningCount
        }
      }
    });
  } catch (error) {
    console.error('Get alerts error:', error);
    res.status(500).json({
      error: 'Failed to retrieve alerts',
      message: 'An error occurred while retrieving alerts'
    });
  }
}));

/**
 * @swagger
 * /alerts:
 *   post:
 *     summary: Create a new alert
 *     tags: [Alerts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - siteId
 *               - type
 *               - severity
 *               - title
 *               - description
 *               - location
 *             properties:
 *               siteId:
 *                 type: string
 *               deviceId:
 *                 type: string
 *               type:
 *                 type: string
 *               severity:
 *                 type: string
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               location:
 *                 type: object
 *               details:
 *                 type: object
 *     responses:
 *       201:
 *         description: Alert created successfully
 *       400:
 *         description: Validation error
 *       403:
 *         description: Access denied
 */
router.post('/', [
  requirePermissions('alerts:create'),
  body('siteId').isMongoId().withMessage('Valid site ID is required'),
  body('deviceId').optional().isMongoId().withMessage('Device ID must be valid'),
  body('type').isIn(Object.values(AlertType)).withMessage('Valid alert type is required'),
  body('severity').isIn(Object.values(AlertSeverity)).withMessage('Valid severity is required'),
  body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Title must be 1-200 characters'),
  body('description').trim().isLength({ min: 1, max: 1000 }).withMessage('Description must be 1-1000 characters'),
  body('location.building').trim().isLength({ min: 1 }).withMessage('Building is required'),
  body('location.floor').optional().isInt({ min: -10, max: 200 }),
  body('location.room').optional().trim(),
  body('location.zone').optional().trim(),
  body('details').optional().isObject(),
  body('priority').optional().isInt({ min: 1, max: 5 })
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  try {
    const { siteId, deviceId, type, severity, title, description, location, details, priority } = req.body;

    // Verify user has access to the site
    if (req.user.sites && !req.user.sites.includes(siteId)) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You do not have access to this site'
      });
    }

    // Verify site exists
    const site = await Site.findById(siteId);
    if (!site) {
      return res.status(404).json({
        error: 'Site not found',
        message: 'The specified site does not exist'
      });
    }

    // Verify device exists if provided
    if (deviceId) {
      const device = await Device.findOne({ _id: deviceId, siteId });
      if (!device) {
        return res.status(404).json({
          error: 'Device not found',
          message: 'The specified device does not exist or is not in the specified site'
        });
      }
    }

    // Check for duplicate alerts (same type, site, device within 5 minutes)
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const existingAlert = await Alert.findOne({
      siteId,
      type,
      deviceId: deviceId || { $exists: false },
      status: { $ne: AlertStatus.RESOLVED },
      createdAt: { $gte: fiveMinutesAgo }
    });

    if (existingAlert) {
      return res.status(409).json({
        error: 'Duplicate alert',
        message: 'A similar alert already exists for this location',
        existingAlertId: existingAlert._id
      });
    }

    // Create alert
    const alert = new Alert({
      siteId,
      deviceId,
      type,
      severity,
      title,
      description,
      location,
      details: details || {},
      priority: priority || undefined, // Let the pre-save middleware set it if not provided
      recurrence: {
        isRecurring: false,
        previousOccurrences: 0
      }
    });

    await alert.save();
    await alert.populate([
      { path: 'siteId', select: 'name address' },
      { path: 'deviceId', select: 'name type location' }
    ]);

    // Send notifications asynchronously
    notificationService.sendAlertNotifications(alert, site)
      .catch(error => {
        logger.error('Failed to send alert notifications:', error);
      });

    logger.info(`Alert created: ${alert._id} for site: ${siteId}`);

    res.status(201).json({
      message: 'Alert created successfully',
      data: { alert }
    });
  } catch (error) {
    console.error('Create alert error:', error);
    res.status(500).json({
      error: 'Failed to create alert',
      message: 'An error occurred while creating the alert'
    });
  }
}));

/**
 * @swagger
 * /alerts/{id}:
 *   get:
 *     summary: Get alert by ID
 *     tags: [Alerts]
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
 *         description: Alert details
 *       404:
 *         description: Alert not found
 *       403:
 *         description: Access denied
 */
router.get('/:id', [
  param('id').isMongoId().withMessage('Invalid alert ID')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  try {
    const alert = await Alert.findById(req.params.id)
      .populate('siteId', 'name address')
      .populate('deviceId', 'name type location')
      .populate('assignedTo', 'profile.firstName profile.lastName email')
      .populate('actions.userId', 'profile.firstName profile.lastName')
      .populate('resolution.resolvedBy', 'profile.firstName profile.lastName');

    if (!alert) {
      return res.status(404).json({
        error: 'Alert not found',
        message: 'Alert with the specified ID does not exist'
      });
    }

    // Check if user has access to the site
    if (req.user.sites && !req.user.sites.includes(alert.siteId.toString())) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You do not have access to this alert'
      });
    }

    res.status(200).json({
      message: 'Alert retrieved successfully',
      data: { alert }
    });
  } catch (error) {
    console.error('Get alert error:', error);
    res.status(500).json({
      error: 'Failed to retrieve alert',
      message: 'An error occurred while retrieving the alert'
    });
  }
}));

/**
 * @swagger
 * /alerts/{id}/acknowledge:
 *   post:
 *     summary: Acknowledge an alert
 *     tags: [Alerts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Alert acknowledged successfully
 *       400:
 *         description: Invalid operation
 *       404:
 *         description: Alert not found
 */
router.post('/:id/acknowledge', [
  requirePermissions('alerts:acknowledge'),
  param('id').isMongoId().withMessage('Invalid alert ID'),
  body('notes').optional().trim().isLength({ max: 500 })
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  try {
    const alert = await Alert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({
        error: 'Alert not found',
        message: 'Alert with the specified ID does not exist'
      });
    }

    // Check site access
    if (req.user.sites && !req.user.sites.includes(alert.siteId.toString())) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You do not have access to this alert'
      });
    }

    await alert.acknowledge(req.user.id, req.body.notes);

    res.status(200).json({
      message: 'Alert acknowledged successfully',
      data: { alert }
    });
  } catch (error) {
    if (error.message === 'Only active alerts can be acknowledged') {
      return res.status(400).json({
        error: 'Invalid operation',
        message: error.message
      });
    }

    console.error('Acknowledge alert error:', error);
    res.status(500).json({
      error: 'Failed to acknowledge alert',
      message: 'An error occurred while acknowledging the alert'
    });
  }
}));

/**
 * @swagger
 * /alerts/{id}/resolve:
 *   post:
 *     summary: Resolve an alert
 *     tags: [Alerts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - resolutionNotes
 *             properties:
 *               resolutionNotes:
 *                 type: string
 *               rootCause:
 *                 type: string
 *     responses:
 *       200:
 *         description: Alert resolved successfully
 *       400:
 *         description: Invalid operation or validation error
 *       404:
 *         description: Alert not found
 */
router.post('/:id/resolve', [
  requirePermissions('alerts:resolve'),
  param('id').isMongoId().withMessage('Invalid alert ID'),
  body('resolutionNotes').trim().isLength({ min: 1, max: 1000 }).withMessage('Resolution notes are required (1-1000 characters)'),
  body('rootCause').optional().trim().isLength({ max: 500 })
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  try {
    const alert = await Alert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({
        error: 'Alert not found',
        message: 'Alert with the specified ID does not exist'
      });
    }

    // Check site access
    if (req.user.sites && !req.user.sites.includes(alert.siteId.toString())) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You do not have access to this alert'
      });
    }

    await alert.resolve(req.user.id, req.body.resolutionNotes, req.body.rootCause);

    res.status(200).json({
      message: 'Alert resolved successfully',
      data: { alert }
    });
  } catch (error) {
    if (error.message === 'Alert is already resolved') {
      return res.status(400).json({
        error: 'Invalid operation',
        message: error.message
      });
    }

    console.error('Resolve alert error:', error);
    res.status(500).json({
      error: 'Failed to resolve alert',
      message: 'An error occurred while resolving the alert'
    });
  }
}));

/**
 * @swagger
 * /alerts/{id}/assign:
 *   post:
 *     summary: Assign alert to a user
 *     tags: [Alerts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - assignedTo
 *             properties:
 *               assignedTo:
 *                 type: string
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Alert assigned successfully
 *       404:
 *         description: Alert not found
 */
router.post('/:id/assign', [
  requirePermissions('alerts:assign'),
  param('id').isMongoId().withMessage('Invalid alert ID'),
  body('assignedTo').isMongoId().withMessage('Valid user ID is required'),
  body('notes').optional().trim().isLength({ max: 500 })
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  try {
    const alert = await Alert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({
        error: 'Alert not found',
        message: 'Alert with the specified ID does not exist'
      });
    }

    // Check site access
    if (req.user.sites && !req.user.sites.includes(alert.siteId.toString())) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You do not have access to this alert'
      });
    }

    alert.assignedTo = new mongoose.Types.ObjectId(req.body.assignedTo);
    await alert.addAction(req.user.id, 'assigned', req.body.notes || `Assigned to user ${req.body.assignedTo}`);

    res.status(200).json({
      message: 'Alert assigned successfully',
      data: { alert }
    });
  } catch (error) {
    console.error('Assign alert error:', error);
    res.status(500).json({
      error: 'Failed to assign alert',
      message: 'An error occurred while assigning the alert'
    });
  }
}));

/**
 * @swagger
 * /alerts/statistics:
 *   get:
 *     summary: Get alert statistics
 *     tags: [Alerts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: siteId
 *         schema:
 *           type: string
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           default: 30
 *     responses:
 *       200:
 *         description: Alert statistics
 */
router.get('/statistics', [
  query('siteId').optional().isMongoId().withMessage('Invalid site ID'),
  query('days').optional().isInt({ min: 1, max: 365 }).toInt()
], asyncHandler(async (req, res) => {
  try {
    const { siteId, days = 30 } = req.query;

    // Filter by user's accessible sites
    const siteFilter: any = {};
    if (req.user.sites && req.user.sites.length > 0) {
      siteFilter.siteId = { $in: req.user.sites };
    }

    if (siteId) {
      if (req.user.sites && !req.user.sites.includes(siteId as string)) {
        return res.status(403).json({
          error: 'Access denied',
          message: 'You do not have access to this site'
        });
      }
      siteFilter.siteId = siteId;
    }

    const statistics = await Alert.getStatistics(
      siteId as string || undefined,
      days as number
    );

    res.status(200).json({
      message: 'Alert statistics retrieved successfully',
      data: { statistics, period: `${days} days` }
    });
  } catch (error) {
    console.error('Get alert statistics error:', error);
    res.status(500).json({
      error: 'Failed to retrieve statistics',
      message: 'An error occurred while retrieving alert statistics'
    });
  }
}));

export default router;



