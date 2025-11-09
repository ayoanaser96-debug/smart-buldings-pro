import express from 'express';
import { body, query, param, validationResult } from 'express-validator';
import { EnergyReading, ReadingPeriod, TariffType } from '../../models/EnergyReading';
import { Device } from '../../models/Device';
import { requirePermissions, requireSiteAccess } from '../../middleware/auth';
import { asyncHandler } from '../../middleware/errorHandler';
import { PERMISSIONS } from '../../models/User';
import { businessLogger } from '../../utils/logger';
import mongoose from 'mongoose';

const router = express.Router();

/**
 * @swagger
 * /energy/readings:
 *   get:
 *     summary: Get energy readings with filtering and pagination
 *     tags: [Energy]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: siteId
 *         schema:
 *           type: string
 *         description: Filter by site ID
 *       - in: query
 *         name: meterId
 *         schema:
 *           type: string
 *         description: Filter by meter ID
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [minute, hour, day, month]
 *         description: Filter by reading period
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Start date for filtering
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: End date for filtering
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *           default: 100
 *     responses:
 *       200:
 *         description: List of energy readings
 *       400:
 *         description: Invalid query parameters
 *       403:
 *         description: Insufficient permissions
 */
router.get('/readings', [
  requirePermissions(PERMISSIONS.ENERGY_READ),
  query('siteId').optional().isMongoId().withMessage('Invalid site ID'),
  query('meterId').optional().isMongoId().withMessage('Invalid meter ID'),
  query('period').optional().isIn(Object.values(ReadingPeriod)).withMessage('Invalid period'),
  query('startDate').optional().isISO8601().withMessage('Invalid start date'),
  query('endDate').optional().isISO8601().withMessage('Invalid end date'),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 1000 }).toInt()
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
    meterId,
    period,
    startDate,
    endDate,
    page = 1,
    limit = 100
  } = req.query;

  try {
    // Build query
    const query: any = {};

    // Site filter with access control
    if (siteId) {
      query.siteId = siteId;
    } else if (req.user.sites && req.user.sites.length > 0) {
      query.siteId = { $in: req.user.sites };
    }

    // Meter filter
    if (meterId) {
      query.meterId = meterId;
    }

    // Period filter
    if (period) {
      query.period = period;
    }

    // Date range filter
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate as string);
      if (endDate) query.timestamp.$lte = new Date(endDate as string);
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Execute query with pagination
    const [readings, totalCount] = await Promise.all([
      EnergyReading.find(query)
        .populate('siteId', 'name address')
        .populate('meterId', 'name deviceType location')
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      EnergyReading.countDocuments(query)
    ]);

    res.status(200).json({
      message: 'Energy readings retrieved successfully',
      data: {
        readings,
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
    console.error('Get energy readings error:', error);
    res.status(500).json({
      error: 'Failed to retrieve energy readings',
      message: 'An error occurred while retrieving energy readings'
    });
  }
}));

/**
 * @swagger
 * /energy/readings:
 *   post:
 *     summary: Record new energy reading
 *     tags: [Energy]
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
 *               - meterId
 *               - timestamp
 *               - period
 *               - readings
 *               - cost
 *     responses:
 *       201:
 *         description: Energy reading recorded successfully
 *       400:
 *         description: Validation error
 *       403:
 *         description: Insufficient permissions
 */
router.post('/readings', [
  requirePermissions(PERMISSIONS.ENERGY_WRITE),
  requireSiteAccess,
  body('siteId').isMongoId().withMessage('Invalid site ID'),
  body('meterId').isMongoId().withMessage('Invalid meter ID'),
  body('timestamp').isISO8601().withMessage('Invalid timestamp'),
  body('period').isIn(Object.values(ReadingPeriod)).withMessage('Invalid period'),
  body('readings.totalConsumption').isFloat({ min: 0 }).withMessage('Total consumption must be a positive number'),
  body('readings.demand').isFloat({ min: 0 }).withMessage('Demand must be a positive number'),
  body('readings.powerFactor').isFloat({ min: 0, max: 1 }).withMessage('Power factor must be between 0 and 1'),
  body('cost.rate').isFloat({ min: 0 }).withMessage('Rate must be a positive number'),
  body('cost.totalCost').isFloat({ min: 0 }).withMessage('Total cost must be a positive number')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  try {
    // Verify meter exists and belongs to the site
    const meter = await Device.findById(req.body.meterId);
    if (!meter) {
      return res.status(404).json({
        error: 'Meter not found',
        message: 'The specified meter does not exist'
      });
    }

    if (meter.siteId.toString() !== req.body.siteId) {
      return res.status(400).json({
        error: 'Invalid meter',
        message: 'Meter does not belong to the specified site'
      });
    }

    // Create new energy reading
    const energyReading = new EnergyReading(req.body);
    await energyReading.save();

    // Populate references for response
    await energyReading.populate('siteId', 'name address');
    await energyReading.populate('meterId', 'name deviceType');

    businessLogger.energyAlert(
      energyReading.siteId.toString(),
      'reading_recorded',
      energyReading.readings.totalConsumption,
      0
    );

    res.status(201).json({
      message: 'Energy reading recorded successfully',
      data: { reading: energyReading }
    });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({
        error: 'Validation failed',
        message: error.message
      });
    }

    if ((error as any).code === 11000) {
      return res.status(409).json({
        error: 'Duplicate reading',
        message: 'A reading for this meter, timestamp, and period already exists'
      });
    }

    console.error('Energy reading creation error:', error);
    res.status(500).json({
      error: 'Failed to record energy reading',
      message: 'An error occurred while recording the energy reading'
    });
  }
}));

/**
 * @swagger
 * /energy/readings/bulk:
 *   post:
 *     summary: Record multiple energy readings
 *     tags: [Energy]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - readings
 *             properties:
 *               readings:
 *                 type: array
 *                 items:
 *                   $ref: '#/components/schemas/EnergyReading'
 *     responses:
 *       201:
 *         description: Energy readings recorded successfully
 *       400:
 *         description: Validation error
 *       403:
 *         description: Insufficient permissions
 */
router.post('/readings/bulk', [
  requirePermissions(PERMISSIONS.ENERGY_WRITE),
  body('readings').isArray({ min: 1, max: 100 }).withMessage('Readings must be an array with 1-100 items')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  try {
    const { readings } = req.body;
    const results = [];
    const errors = [];

    // Process readings in batches
    for (let i = 0; i < readings.length; i++) {
      try {
        const reading = readings[i];
        
        // Check site access
        if (!req.user.hasSiteAccess(reading.siteId)) {
          errors.push({
            index: i,
            error: 'Access denied to site',
            siteId: reading.siteId
          });
          continue;
        }

        const energyReading = new EnergyReading(reading);
        await energyReading.save();
        results.push({
          index: i,
          id: energyReading._id,
          timestamp: energyReading.timestamp
        });
      } catch (error) {
        errors.push({
          index: i,
          error: error instanceof Error ? error.message : 'Unknown error',
          reading: readings[i]
        });
      }
    }

    res.status(201).json({
      message: `Bulk import completed: ${results.length} successful, ${errors.length} failed`,
      data: {
        successful: results,
        failed: errors,
        summary: {
          total: readings.length,
          successful: results.length,
          failed: errors.length
        }
      }
    });
  } catch (error) {
    console.error('Bulk energy readings error:', error);
    res.status(500).json({
      error: 'Bulk import failed',
      message: 'An error occurred during bulk import'
    });
  }
}));

/**
 * @swagger
 * /energy/consumption/{siteId}:
 *   get:
 *     summary: Get consumption summary for a site
 *     tags: [Energy]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: siteId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [hour, day, month]
 *           default: day
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *     responses:
 *       200:
 *         description: Consumption summary
 *       404:
 *         description: Site not found
 *       403:
 *         description: Insufficient permissions
 */
router.get('/consumption/:siteId', [
  requirePermissions(PERMISSIONS.ENERGY_READ),
  param('siteId').isMongoId().withMessage('Invalid site ID'),
  query('period').optional().isIn(['hour', 'day', 'month']).withMessage('Invalid period'),
  query('startDate').optional().isISO8601().withMessage('Invalid start date'),
  query('endDate').optional().isISO8601().withMessage('Invalid end date')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  const { siteId } = req.params;
  const { period = 'day', startDate, endDate } = req.query;

  try {
    // Check site access
    if (!req.user.hasSiteAccess(siteId)) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You do not have access to this site'
      });
    }

    // Set default date range if not provided
    const end = endDate ? new Date(endDate as string) : new Date();
    const start = startDate ? new Date(startDate as string) : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000); // 30 days ago

    // Get consumption summary
    const summaryResults = await EnergyReading.getConsumptionSummary(
      siteId,
      start,
      end,
      period as ReadingPeriod
    );

    const summary = summaryResults[0] || {
      totalConsumption: 0,
      avgConsumption: 0,
      maxDemand: 0,
      totalCost: 0,
      avgPowerFactor: 0,
      readingCount: 0
    };

    // Get time-series data for chart
    const timeSeriesData = await EnergyReading.find({
      siteId: new mongoose.Types.ObjectId(siteId),
      timestamp: { $gte: start, $lte: end },
      period: period as ReadingPeriod,
      'quality.dataCompleteness': { $gte: 80 }
    })
      .select('timestamp readings.totalConsumption readings.demand cost.totalCost')
      .sort({ timestamp: 1 })
      .lean();

    res.status(200).json({
      message: 'Consumption summary retrieved successfully',
      data: {
        summary,
        timeSeries: timeSeriesData,
        dateRange: {
          startDate: start,
          endDate: end,
          period
        }
      }
    });
  } catch (error) {
    console.error('Consumption summary error:', error);
    res.status(500).json({
      error: 'Failed to retrieve consumption summary',
      message: 'An error occurred while retrieving consumption data'
    });
  }
}));

/**
 * @swagger
 * /energy/peak-demand/{siteId}:
 *   get:
 *     summary: Get peak demand analysis for a site
 *     tags: [Energy]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: siteId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *     responses:
 *       200:
 *         description: Peak demand analysis
 *       403:
 *         description: Insufficient permissions
 */
router.get('/peak-demand/:siteId', [
  requirePermissions(PERMISSIONS.ENERGY_ANALYTICS),
  param('siteId').isMongoId().withMessage('Invalid site ID'),
  query('startDate').optional().isISO8601().withMessage('Invalid start date'),
  query('endDate').optional().isISO8601().withMessage('Invalid end date')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  const { siteId } = req.params;
  const { startDate, endDate } = req.query;

  try {
    // Check site access
    if (!req.user.hasSiteAccess(siteId)) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You do not have access to this site'
      });
    }

    // Set default date range
    const end = endDate ? new Date(endDate as string) : new Date();
    const start = startDate ? new Date(startDate as string) : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Get peak demand analysis
    const peakAnalysis = await EnergyReading.getPeakDemandAnalysis(siteId, start, end);

    // Find overall peak demand
    const overallPeak = await EnergyReading.findOne({
      siteId: new mongoose.Types.ObjectId(siteId),
      timestamp: { $gte: start, $lte: end },
      period: ReadingPeriod.HOUR
    })
      .sort({ 'readings.demand': -1 })
      .populate('meterId', 'name location')
      .lean();

    // Calculate demand patterns
    const patterns = {
      weekdayPeak: peakAnalysis.filter(p => p._id.dayOfWeek >= 2 && p._id.dayOfWeek <= 6),
      weekendPeak: peakAnalysis.filter(p => p._id.dayOfWeek === 1 || p._id.dayOfWeek === 7),
      peakHours: peakAnalysis
        .sort((a, b) => b.avgDemand - a.avgDemand)
        .slice(0, 5)
        .map(p => ({
          hour: p._id.hour,
          dayOfWeek: p._id.dayOfWeek,
          avgDemand: p.avgDemand,
          maxDemand: p.maxDemand
        }))
    };

    res.status(200).json({
      message: 'Peak demand analysis retrieved successfully',
      data: {
        overallPeak,
        hourlyPatterns: peakAnalysis,
        patterns,
        dateRange: {
          startDate: start,
          endDate: end
        }
      }
    });
  } catch (error) {
    console.error('Peak demand analysis error:', error);
    res.status(500).json({
      error: 'Failed to retrieve peak demand analysis',
      message: 'An error occurred while analyzing peak demand'
    });
  }
}));

/**
 * @swagger
 * /energy/patterns/{siteId}:
 *   get:
 *     summary: Detect energy usage patterns and inefficiencies
 *     tags: [Energy]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: siteId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: lookbackDays
 *         schema:
 *           type: integer
 *           minimum: 7
 *           maximum: 365
 *           default: 30
 *     responses:
 *       200:
 *         description: Energy usage patterns
 *       403:
 *         description: Insufficient permissions
 */
router.get('/patterns/:siteId', [
  requirePermissions(PERMISSIONS.ENERGY_ANALYTICS),
  param('siteId').isMongoId().withMessage('Invalid site ID'),
  query('lookbackDays').optional().isInt({ min: 7, max: 365 }).toInt()
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  const { siteId } = req.params;
  const { lookbackDays = 30 } = req.query;

  try {
    // Check site access
    if (!req.user.hasSiteAccess(siteId)) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You do not have access to this site'
      });
    }

    // Get usage patterns
    const patterns = await EnergyReading.detectPatterns(siteId, lookbackDays);

    // Separate weekday and weekend patterns
    const weekdayPatterns = patterns.filter(p => !p._id.isWeekend);
    const weekendPatterns = patterns.filter(p => p._id.isWeekend);

    // Detect potential inefficiencies
    const inefficiencies = [];

    // Check for high off-hours consumption
    const offHoursConsumption = weekdayPatterns.filter(p => 
      (p._id.hour >= 0 && p._id.hour <= 6) || (p._id.hour >= 22 && p._id.hour <= 23)
    );
    
    const avgOffHours = offHoursConsumption.reduce((sum, p) => sum + p.avgConsumption, 0) / offHoursConsumption.length;
    const avgBusinessHours = weekdayPatterns
      .filter(p => p._id.hour >= 8 && p._id.hour <= 18)
      .reduce((sum, p) => sum + p.avgConsumption, 0) / 10; // 8 AM to 6 PM

    if (avgOffHours > avgBusinessHours * 0.3) { // Off-hours > 30% of business hours
      inefficiencies.push({
        type: 'high_off_hours_consumption',
        severity: 'medium',
        description: 'High energy consumption during off-hours',
        impact: `Off-hours consumption is ${Math.round((avgOffHours / avgBusinessHours) * 100)}% of business hours average`,
        recommendation: 'Review equipment scheduling and automatic shutdowns'
      });
    }

    // Check for high weekend consumption
    const avgWeekend = weekendPatterns.reduce((sum, p) => sum + p.avgConsumption, 0) / weekendPatterns.length;
    if (avgWeekend > avgBusinessHours * 0.4) { // Weekend > 40% of business hours
      inefficiencies.push({
        type: 'high_weekend_consumption',
        severity: 'low',
        description: 'High energy consumption during weekends',
        impact: `Weekend consumption is ${Math.round((avgWeekend / avgBusinessHours) * 100)}% of weekday business hours`,
        recommendation: 'Consider implementing weekend energy savings mode'
      });
    }

    // Check for demand spikes
    const peakDemand = Math.max(...patterns.map(p => p.avgDemand));
    const avgDemand = patterns.reduce((sum, p) => sum + p.avgDemand, 0) / patterns.length;
    
    if (peakDemand > avgDemand * 1.5) {
      inefficiencies.push({
        type: 'demand_spikes',
        severity: 'high',
        description: 'Significant demand spikes detected',
        impact: `Peak demand is ${Math.round((peakDemand / avgDemand) * 100)}% higher than average`,
        recommendation: 'Implement load management and demand response strategies'
      });
    }

    res.status(200).json({
      message: 'Energy patterns analyzed successfully',
      data: {
        weekdayPatterns,
        weekendPatterns,
        inefficiencies,
        summary: {
          avgOffHoursConsumption: avgOffHours,
          avgBusinessHoursConsumption: avgBusinessHours,
          avgWeekendConsumption: avgWeekend,
          peakDemand,
          avgDemand,
          analysisPeriod: `${lookbackDays} days`
        }
      }
    });
  } catch (error) {
    console.error('Pattern analysis error:', error);
    res.status(500).json({
      error: 'Failed to analyze energy patterns',
      message: 'An error occurred while analyzing energy patterns'
    });
  }
}));

/**
 * @swagger
 * /energy/cost-analysis/{siteId}:
 *   get:
 *     summary: Get cost analysis and breakdown
 *     tags: [Energy]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: siteId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [day, month]
 *           default: month
 *       - in: query
 *         name: months
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 24
 *           default: 12
 *     responses:
 *       200:
 *         description: Cost analysis data
 *       403:
 *         description: Insufficient permissions
 */
router.get('/cost-analysis/:siteId', [
  requirePermissions(PERMISSIONS.ENERGY_ANALYTICS),
  param('siteId').isMongoId().withMessage('Invalid site ID'),
  query('period').optional().isIn(['day', 'month']).withMessage('Invalid period'),
  query('months').optional().isInt({ min: 1, max: 24 }).toInt()
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }

  const { siteId } = req.params;
  const { period = 'month', months = 12 } = req.query;

  try {
    // Check site access
    if (!req.user.hasSiteAccess(siteId)) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You do not have access to this site'
      });
    }

    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(endDate.getMonth() - months);

    // Get cost breakdown by period
    const costAnalysis = await EnergyReading.aggregate([
      {
        $match: {
          siteId: new mongoose.Types.ObjectId(siteId),
          timestamp: { $gte: startDate, $lte: endDate },
          period: period === 'day' ? ReadingPeriod.DAY : ReadingPeriod.MONTH
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$timestamp' },
            month: { $month: '$timestamp' },
            ...(period === 'day' && { day: { $dayOfMonth: '$timestamp' } })
          },
          totalCost: { $sum: '$cost.totalCost' },
          totalConsumption: { $sum: '$readings.totalConsumption' },
          avgRate: { $avg: '$cost.rate' },
          demandCharges: { $sum: '$cost.demandCharge' },
          taxes: { $sum: '$cost.taxes' },
          fees: { $sum: '$cost.fees' },
          maxDemand: { $max: '$readings.demand' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Calculate trends and totals
    const totals = costAnalysis.reduce(
      (acc, item) => ({
        totalCost: acc.totalCost + item.totalCost,
        totalConsumption: acc.totalConsumption + item.totalConsumption,
        totalDemandCharges: acc.totalDemandCharges + (item.demandCharges || 0),
        totalTaxes: acc.totalTaxes + (item.taxes || 0),
        totalFees: acc.totalFees + (item.fees || 0)
      }),
      { totalCost: 0, totalConsumption: 0, totalDemandCharges: 0, totalTaxes: 0, totalFees: 0 }
    );

    // Calculate cost per kWh
    const avgCostPerKWh = totals.totalConsumption > 0 
      ? totals.totalCost / totals.totalConsumption 
      : 0;

    // Identify cost trends
    const recentPeriods = costAnalysis.slice(-3);
    const olderPeriods = costAnalysis.slice(0, 3);
    
    let trend = 'stable';
    if (recentPeriods.length >= 2 && olderPeriods.length >= 2) {
      const recentAvg = recentPeriods.reduce((sum, p) => sum + p.totalCost, 0) / recentPeriods.length;
      const olderAvg = olderPeriods.reduce((sum, p) => sum + p.totalCost, 0) / olderPeriods.length;
      
      if (recentAvg > olderAvg * 1.1) trend = 'increasing';
      else if (recentAvg < olderAvg * 0.9) trend = 'decreasing';
    }

    res.status(200).json({
      message: 'Cost analysis retrieved successfully',
      data: {
        breakdown: costAnalysis,
        totals,
        metrics: {
          avgCostPerKWh: Math.round(avgCostPerKWh * 100) / 100,
          trend
        },
        dateRange: {
          startDate,
          endDate,
          period,
          months
        }
      }
    });
  } catch (error) {
    console.error('Cost analysis error:', error);
    res.status(500).json({
      error: 'Failed to retrieve cost analysis',
      message: 'An error occurred while analyzing costs'
    });
  }
}));

export default router;



