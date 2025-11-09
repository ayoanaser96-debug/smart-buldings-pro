import express from 'express';
import { body, query, param, validationResult } from 'express-validator';
import { Device, DeviceType, DeviceCategory, DeviceProtocol, DeviceStatus } from '../../models/Device';
import { requirePermissions, requireSiteAccess } from '../../middleware/auth';
import { asyncHandler } from '../../middleware/errorHandler';
import { PERMISSIONS } from '../../models/User';
import { businessLogger } from '../../utils/logger';

const router = express.Router();

/**
 * @swagger
 * /devices:
 *   get:
 *     summary: Get all devices with filtering and pagination
 *     tags: [Devices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: siteId
 *         schema:
 *           type: string
 *         description: Filter by site ID
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [online, offline, error, maintenance, decommissioned]
 *         description: Filter by device status
 *       - in: query
 *         name: deviceType
 *         schema:
 *           type: string
 *         description: Filter by device type
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [environmental, energy, security, hvac, lighting, safety]
 *         description: Filter by device category
 *       - in: query
 *         name: building
 *         schema:
 *           type: string
 *         description: Filter by building name
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in device name, manufacturer, model
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of items per page
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           default: -createdAt
 *         description: Sort field and order (e.g., 'name', '-lastSeen')
 *     responses:
 *       200:
 *         description: List of devices
 *       400:
 *         description: Invalid query parameters
 *       403:
 *         description: Insufficient permissions
 */
router.get('/', [
  requirePermissions(PERMISSIONS.DEVICES_READ),
  query('siteId').optional().isMongoId().withMessage('Invalid site ID'),
  query('status').optional().isIn(Object.values(DeviceStatus)).withMessage('Invalid status'),
  query('deviceType').optional().isIn(Object.values(DeviceType)).withMessage('Invalid device type'),
  query('category').optional().isIn(Object.values(DeviceCategory)).withMessage('Invalid category'),
  query('building').optional().isString().trim(),
  query('search').optional().isString().trim(),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('sort').optional().isString()
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  const {
    siteId,
    status,
    deviceType,
    category,
    building,
    search,
    page = 1,
    limit = 20,
    sort = '-createdAt'
  } = req.query;

  try {
    // Build query
    const query: any = {};

    // Site filter
    if (siteId) {
      query.siteId = siteId;
    } else if (req.user.sites && req.user.sites.length > 0) {
      // Restrict to user's accessible sites if not super admin or org admin
      query.siteId = { $in: req.user.sites };
    }

    // Status filter
    if (status) {
      query.status = status;
    }

    // Device type filter
    if (deviceType) {
      query.deviceType = deviceType;
    }

    // Category filter
    if (category) {
      query.category = category;
    }

    // Building filter
    if (building) {
      query['location.building'] = new RegExp(building as string, 'i');
    }

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Execute query with pagination
    const [devices, totalCount] = await Promise.all([
      Device.find(query)
        .populate('siteId', 'name address')
        .populate('gatewayId', 'name status')
        .sort(sort as string)
        .skip(skip)
        .limit(limit)
        .lean(),
      Device.countDocuments(query)
    ]);

    res.status(200).json({
      message: 'Devices retrieved successfully',
      data: {
        devices,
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
    console.error('Get devices error:', error);
    res.status(500).json({
      error: 'Failed to retrieve devices',
      message: 'An error occurred while retrieving devices'
    });
  }
}));

/**
 * @swagger
 * /devices/{id}:
 *   get:
 *     summary: Get device by ID
 *     tags: [Devices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Device ID
 *     responses:
 *       200:
 *         description: Device details
 *       404:
 *         description: Device not found
 *       403:
 *         description: Insufficient permissions
 */
router.get('/:id', [
  requirePermissions(PERMISSIONS.DEVICES_READ),
  param('id').isMongoId().withMessage('Invalid device ID')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  try {
    const device = await Device.findById(req.params.id)
      .populate('siteId', 'name address timezone')
      .populate('gatewayId', 'name status ipAddress');

    if (!device) {
      return res.status(404).json({
        error: 'Device not found',
        message: 'Device with the specified ID does not exist'
      });
    }

    // Check site access
    if (!req.user.hasSiteAccess(device.siteId.toString())) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You do not have access to this device'
      });
    }

    res.status(200).json({
      message: 'Device retrieved successfully',
      data: { device }
    });
  } catch (error) {
    console.error('Get device error:', error);
    res.status(500).json({
      error: 'Failed to retrieve device',
      message: 'An error occurred while retrieving device'
    });
  }
}));

/**
 * @swagger
 * /devices:
 *   post:
 *     summary: Register a new device
 *     tags: [Devices]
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
 *               - name
 *               - deviceType
 *               - category
 *               - protocol
 *               - connection
 *               - location
 *               - specifications
 *             properties:
 *               siteId:
 *                 type: string
 *               name:
 *                 type: string
 *               deviceType:
 *                 type: string
 *               category:
 *                 type: string
 *               protocol:
 *                 type: string
 *               connection:
 *                 type: object
 *               location:
 *                 type: object
 *               specifications:
 *                 type: object
 *               thresholds:
 *                 type: object
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Device registered successfully
 *       400:
 *         description: Validation error
 *       403:
 *         description: Insufficient permissions
 */
router.post('/', [
  requirePermissions(PERMISSIONS.DEVICES_WRITE),
  requireSiteAccess,
  body('siteId').isMongoId().withMessage('Invalid site ID'),
  body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Name is required and must be less than 100 characters'),
  body('deviceType').isIn(Object.values(DeviceType)).withMessage('Invalid device type'),
  body('category').isIn(Object.values(DeviceCategory)).withMessage('Invalid category'),
  body('protocol').isIn(Object.values(DeviceProtocol)).withMessage('Invalid protocol'),
  body('connection.address').trim().isLength({ min: 1 }).withMessage('Connection address is required'),
  body('connection.interval').isInt({ min: 1, max: 3600 }).withMessage('Interval must be between 1 and 3600 seconds'),
  body('location.building').trim().isLength({ min: 1 }).withMessage('Building is required'),
  body('specifications.manufacturer').trim().isLength({ min: 1 }).withMessage('Manufacturer is required'),
  body('specifications.model').trim().isLength({ min: 1 }).withMessage('Model is required'),
  body('tags').optional().isArray().withMessage('Tags must be an array')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  try {
    const deviceData = {
      ...req.body,
      status: DeviceStatus.OFFLINE, // New devices start offline
      healthScore: 100
    };

    const device = new Device(deviceData);
    await device.save();

    // Populate references for response
    await device.populate('siteId', 'name address');

    businessLogger.deviceEvent(device._id.toString(), 'device_registered', {
      name: device.name,
      type: device.deviceType,
      protocol: device.protocol,
      userId: req.user.id
    });

    res.status(201).json({
      message: 'Device registered successfully',
      data: { device }
    });
  } catch (error) {
    console.error('Device registration error:', error);
    res.status(500).json({
      error: 'Device registration failed',
      message: 'An error occurred while registering the device'
    });
  }
}));

/**
 * @swagger
 * /devices/{id}:
 *   put:
 *     summary: Update device configuration
 *     tags: [Devices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Device ID
 *     responses:
 *       200:
 *         description: Device updated successfully
 *       404:
 *         description: Device not found
 *       403:
 *         description: Insufficient permissions
 */
router.put('/:id', [
  requirePermissions(PERMISSIONS.DEVICES_WRITE),
  param('id').isMongoId().withMessage('Invalid device ID'),
  body('name').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Name must be less than 100 characters'),
  body('deviceType').optional().isIn(Object.values(DeviceType)).withMessage('Invalid device type'),
  body('category').optional().isIn(Object.values(DeviceCategory)).withMessage('Invalid category'),
  body('protocol').optional().isIn(Object.values(DeviceProtocol)).withMessage('Invalid protocol'),
  body('connection.interval').optional().isInt({ min: 1, max: 3600 }).withMessage('Interval must be between 1 and 3600 seconds'),
  body('tags').optional().isArray().withMessage('Tags must be an array')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  try {
    const device = await Device.findById(req.params.id);

    if (!device) {
      return res.status(404).json({
        error: 'Device not found',
        message: 'Device with the specified ID does not exist'
      });
    }

    // Check site access
    if (!req.user.hasSiteAccess(device.siteId.toString())) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You do not have access to this device'
      });
    }

    // Update device fields
    Object.assign(device, req.body);
    await device.save();

    businessLogger.deviceEvent(device._id.toString(), 'device_updated', {
      name: device.name,
      userId: req.user.id
    });

    res.status(200).json({
      message: 'Device updated successfully',
      data: { device }
    });
  } catch (error) {
    console.error('Device update error:', error);
    res.status(500).json({
      error: 'Device update failed',
      message: 'An error occurred while updating the device'
    });
  }
}));

/**
 * @swagger
 * /devices/{id}/status:
 *   patch:
 *     summary: Update device status
 *     tags: [Devices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Device ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [online, offline, error, maintenance, decommissioned]
 *     responses:
 *       200:
 *         description: Device status updated successfully
 *       404:
 *         description: Device not found
 *       403:
 *         description: Insufficient permissions
 */
router.patch('/:id/status', [
  requirePermissions(PERMISSIONS.DEVICES_CONTROL),
  param('id').isMongoId().withMessage('Invalid device ID'),
  body('status').isIn(Object.values(DeviceStatus)).withMessage('Invalid status')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  try {
    const device = await Device.findById(req.params.id);

    if (!device) {
      return res.status(404).json({
        error: 'Device not found',
        message: 'Device with the specified ID does not exist'
      });
    }

    // Check site access
    if (!req.user.hasSiteAccess(device.siteId.toString())) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You do not have access to this device'
      });
    }

    const oldStatus = device.status;
    await device.updateStatus(req.body.status);

    businessLogger.deviceEvent(device._id.toString(), 'status_changed', {
      name: device.name,
      oldStatus,
      newStatus: device.status,
      userId: req.user.id
    });

    res.status(200).json({
      message: 'Device status updated successfully',
      data: { 
        device: {
          id: device._id,
          name: device.name,
          status: device.status,
          healthScore: device.healthScore,
          lastSeen: device.lastSeen
        }
      }
    });
  } catch (error) {
    console.error('Device status update error:', error);
    res.status(500).json({
      error: 'Status update failed',
      message: 'An error occurred while updating device status'
    });
  }
}));

/**
 * @swagger
 * /devices/{id}/heartbeat:
 *   post:
 *     summary: Record device heartbeat
 *     tags: [Devices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Device ID
 *     responses:
 *       200:
 *         description: Heartbeat recorded successfully
 *       404:
 *         description: Device not found
 */
router.post('/:id/heartbeat', [
  param('id').isMongoId().withMessage('Invalid device ID')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  try {
    const device = await Device.findById(req.params.id);

    if (!device) {
      return res.status(404).json({
        error: 'Device not found',
        message: 'Device with the specified ID does not exist'
      });
    }

    await device.recordHeartbeat();

    res.status(200).json({
      message: 'Heartbeat recorded successfully',
      data: {
        deviceId: device._id,
        status: device.status,
        lastSeen: device.lastSeen,
        healthScore: device.healthScore
      }
    });
  } catch (error) {
    console.error('Heartbeat recording error:', error);
    res.status(500).json({
      error: 'Heartbeat recording failed',
      message: 'An error occurred while recording heartbeat'
    });
  }
}));

/**
 * @swagger
 * /devices/{id}:
 *   delete:
 *     summary: Delete device
 *     tags: [Devices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Device ID
 *     responses:
 *       200:
 *         description: Device deleted successfully
 *       404:
 *         description: Device not found
 *       403:
 *         description: Insufficient permissions
 */
router.delete('/:id', [
  requirePermissions(PERMISSIONS.DEVICES_DELETE),
  param('id').isMongoId().withMessage('Invalid device ID')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  try {
    const device = await Device.findById(req.params.id);

    if (!device) {
      return res.status(404).json({
        error: 'Device not found',
        message: 'Device with the specified ID does not exist'
      });
    }

    // Check site access
    if (!req.user.hasSiteAccess(device.siteId.toString())) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You do not have access to this device'
      });
    }

    await Device.findByIdAndDelete(req.params.id);

    businessLogger.deviceEvent(device._id.toString(), 'device_deleted', {
      name: device.name,
      type: device.deviceType,
      userId: req.user.id
    });

    res.status(200).json({
      message: 'Device deleted successfully'
    });
  } catch (error) {
    console.error('Device deletion error:', error);
    res.status(500).json({
      error: 'Device deletion failed',
      message: 'An error occurred while deleting the device'
    });
  }
}));

/**
 * @swagger
 * /devices/statistics:
 *   get:
 *     summary: Get device statistics
 *     tags: [Devices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: siteId
 *         schema:
 *           type: string
 *         description: Filter by site ID
 *     responses:
 *       200:
 *         description: Device statistics
 *       403:
 *         description: Insufficient permissions
 */
router.get('/statistics', [
  requirePermissions(PERMISSIONS.DEVICES_READ),
  query('siteId').optional().isMongoId().withMessage('Invalid site ID')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  try {
    const { siteId } = req.query;
    
    // Build match query
    const matchQuery: any = {};
    
    if (siteId) {
      matchQuery.siteId = new mongoose.Types.ObjectId(siteId as string);
    } else if (req.user.sites && req.user.sites.length > 0) {
      matchQuery.siteId = { $in: req.user.sites.map((id: string) => new mongoose.Types.ObjectId(id)) };
    }

    // Aggregate statistics
    const [statusStats, typeStats, categoryStats, healthStats] = await Promise.all([
      // Status distribution
      Device.aggregate([
        { $match: matchQuery },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      
      // Device type distribution
      Device.aggregate([
        { $match: matchQuery },
        { $group: { _id: '$deviceType', count: { $sum: 1 } } }
      ]),
      
      // Category distribution
      Device.aggregate([
        { $match: matchQuery },
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      
      // Health score statistics
      Device.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: null,
            avgHealthScore: { $avg: '$healthScore' },
            minHealthScore: { $min: '$healthScore' },
            maxHealthScore: { $max: '$healthScore' },
            totalDevices: { $sum: 1 }
          }
        }
      ])
    ]);

    const statistics = {
      status: statusStats.reduce((acc: any, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {}),
      
      deviceTypes: typeStats.reduce((acc: any, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {}),
      
      categories: categoryStats.reduce((acc: any, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {}),
      
      health: healthStats[0] || {
        avgHealthScore: 0,
        minHealthScore: 0,
        maxHealthScore: 0,
        totalDevices: 0
      }
    };

    res.status(200).json({
      message: 'Device statistics retrieved successfully',
      data: { statistics }
    });
  } catch (error) {
    console.error('Statistics retrieval error:', error);
    res.status(500).json({
      error: 'Statistics retrieval failed',
      message: 'An error occurred while retrieving statistics'
    });
  }
}));

export default router;



