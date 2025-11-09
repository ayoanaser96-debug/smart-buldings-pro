import mongoose, { Document, Schema } from 'mongoose';

/**
 * @swagger
 * components:
 *   schemas:
 *     TelemetryData:
 *       type: object
 *       required:
 *         - deviceId
 *         - siteId
 *         - timestamp
 *         - data
 *       properties:
 *         _id:
 *           type: string
 *           description: Telemetry record unique identifier
 *         deviceId:
 *           type: string
 *           description: Device that generated the data
 *         siteId:
 *           type: string
 *           description: Site where the device is located
 *         timestamp:
 *           type: string
 *           format: date-time
 *           description: When the data was recorded
 *         data:
 *           type: object
 *           description: Sensor readings (e.g., temperature, humidity, power)
 *         metadata:
 *           type: object
 *           properties:
 *             quality:
 *               type: string
 *               enum: [good, suspect, bad, maintenance]
 *               default: good
 *             source:
 *               type: string
 *               enum: [scheduled_poll, alarm, manual, gateway_cache]
 *               default: scheduled_poll
 *             gatewayId:
 *               type: string
 *             firmwareVersion:
 *               type: string
 *         timestamps:
 *           type: object
 *           properties:
 *             device:
 *               type: string
 *               format: date-time
 *             gateway:
 *               type: string
 *               format: date-time
 *             cloud:
 *               type: string
 *               format: date-time
 *         processed:
 *           type: object
 *           properties:
 *             anomalyScore:
 *               type: number
 *               minimum: 0
 *               maximum: 1
 *             trend:
 *               type: string
 *               enum: [increasing, decreasing, stable, volatile]
 *             aggregated:
 *               type: boolean
 *               default: false
 *         createdAt:
 *           type: string
 *           format: date-time
 */

// Data quality enum
export enum DataQuality {
  GOOD = 'good',
  SUSPECT = 'suspect',
  BAD = 'bad',
  MAINTENANCE = 'maintenance'
}

// Data source enum
export enum DataSource {
  SCHEDULED_POLL = 'scheduled_poll',
  ALARM = 'alarm',
  MANUAL = 'manual',
  GATEWAY_CACHE = 'gateway_cache'
}

// Trend enum
export enum DataTrend {
  INCREASING = 'increasing',
  DECREASING = 'decreasing',
  STABLE = 'stable',
  VOLATILE = 'volatile'
}

// Interface for telemetry data document
export interface ITelemetryData extends Document {
  _id: mongoose.Types.ObjectId;
  deviceId: mongoose.Types.ObjectId;
  siteId: mongoose.Types.ObjectId;
  timestamp: Date;
  data: { [key: string]: number | boolean | string };
  metadata: {
    quality: DataQuality;
    source: DataSource;
    gatewayId?: mongoose.Types.ObjectId;
    firmwareVersion?: string;
    rssi?: number; // Signal strength for wireless devices
    batteryLevel?: number; // Battery level for battery-powered devices
  };
  timestamps: {
    device: Date; // When device recorded the reading
    gateway: Date; // When gateway received the reading
    cloud: Date; // When cloud received the reading
  };
  processed: {
    anomalyScore: number; // 0-1 scale from AI analysis
    trend: DataTrend;
    aggregated: boolean; // Whether this record is part of aggregations
    alerts?: string[]; // Alert IDs generated from this data
  };
  createdAt: Date;

  // Instance methods
  calculateAnomalyScore(historicalData: ITelemetryData[]): number;
  detectTrend(recentData: ITelemetryData[]): DataTrend;
  validateThresholds(device: any): { warnings: string[]; criticals: string[] };
}

// Telemetry data schema
const telemetryDataSchema = new Schema<ITelemetryData>({
  deviceId: {
    type: Schema.Types.ObjectId,
    ref: 'Device',
    required: true,
    index: true
  },
  siteId: {
    type: Schema.Types.ObjectId,
    ref: 'Site',
    required: true,
    index: true
  },
  timestamp: {
    type: Date,
    required: true,
    index: true
  },
  data: {
    type: Schema.Types.Mixed,
    required: true
  },
  metadata: {
    quality: {
      type: String,
      enum: Object.values(DataQuality),
      default: DataQuality.GOOD,
      index: true
    },
    source: {
      type: String,
      enum: Object.values(DataSource),
      default: DataSource.SCHEDULED_POLL,
      index: true
    },
    gatewayId: {
      type: Schema.Types.ObjectId,
      ref: 'Gateway'
    },
    firmwareVersion: {
      type: String,
      trim: true
    },
    rssi: {
      type: Number,
      min: -120,
      max: 0
    },
    batteryLevel: {
      type: Number,
      min: 0,
      max: 100
    }
  },
  timestamps: {
    device: {
      type: Date,
      required: true
    },
    gateway: {
      type: Date,
      required: true
    },
    cloud: {
      type: Date,
      default: Date.now
    }
  },
  processed: {
    anomalyScore: {
      type: Number,
      min: 0,
      max: 1,
      default: 0,
      index: true
    },
    trend: {
      type: String,
      enum: Object.values(DataTrend),
      default: DataTrend.STABLE,
      index: true
    },
    aggregated: {
      type: Boolean,
      default: false,
      index: true
    },
    alerts: [{
      type: Schema.Types.ObjectId,
      ref: 'Alert'
    }]
  }
}, {
  timestamps: { createdAt: true, updatedAt: false }, // Only track creation time
  collection: 'telemetry_data' // Explicit collection name
});

// Compound indexes for efficient time-series queries
telemetryDataSchema.index({ deviceId: 1, timestamp: -1 });
telemetryDataSchema.index({ siteId: 1, timestamp: -1 });
telemetryDataSchema.index({ deviceId: 1, 'metadata.quality': 1, timestamp: -1 });
telemetryDataSchema.index({ timestamp: -1, 'metadata.source': 1 });

// Sparse index for aggregated data queries
telemetryDataSchema.index({ 'processed.aggregated': 1, timestamp: -1 }, { sparse: true });

// TTL index for automatic data expiration (90 days)
telemetryDataSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 }); // 90 days

// Instance method to calculate anomaly score
telemetryDataSchema.methods.calculateAnomalyScore = function(historicalData: ITelemetryData[]): number {
  if (historicalData.length === 0) return 0;

  let anomalyScore = 0;
  const currentData = this.data;

  // Calculate anomaly score for each parameter
  for (const [parameter, currentValue] of Object.entries(currentData)) {
    if (typeof currentValue !== 'number') continue;

    // Get historical values for this parameter
    const historicalValues = historicalData
      .map(record => record.data[parameter])
      .filter(value => typeof value === 'number') as number[];

    if (historicalValues.length === 0) continue;

    // Calculate mean and standard deviation
    const mean = historicalValues.reduce((sum, val) => sum + val, 0) / historicalValues.length;
    const variance = historicalValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / historicalValues.length;
    const stdDev = Math.sqrt(variance);

    if (stdDev === 0) continue; // No variation in historical data

    // Calculate z-score (how many standard deviations from mean)
    const zScore = Math.abs((currentValue - mean) / stdDev);

    // Convert z-score to anomaly score (0-1 scale)
    // Values beyond 2 standard deviations are considered anomalous
    const parameterAnomalyScore = Math.min(zScore / 3, 1); // Cap at 1.0

    anomalyScore = Math.max(anomalyScore, parameterAnomalyScore);
  }

  return Math.round(anomalyScore * 100) / 100; // Round to 2 decimal places
};

// Instance method to detect trend
telemetryDataSchema.methods.detectTrend = function(recentData: ITelemetryData[]): DataTrend {
  if (recentData.length < 3) return DataTrend.STABLE;

  // Sort by timestamp
  const sortedData = recentData.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

  let increasingCount = 0;
  let decreasingCount = 0;
  let stableCount = 0;
  let volatileCount = 0;

  // Analyze each parameter
  for (const parameter in this.data) {
    if (typeof this.data[parameter] !== 'number') continue;

    const values = sortedData
      .map(record => record.data[parameter])
      .filter(value => typeof value === 'number') as number[];

    if (values.length < 3) continue;

    // Calculate trend direction
    let increases = 0;
    let decreases = 0;
    let changes = 0;

    for (let i = 1; i < values.length; i++) {
      const diff = values[i] - values[i - 1];
      const percentChange = Math.abs(diff) / values[i - 1];

      if (percentChange > 0.05) { // 5% threshold for significant change
        changes++;
        if (diff > 0) increases++;
        if (diff < 0) decreases++;
      }
    }

    // Determine trend for this parameter
    if (changes === 0) {
      stableCount++;
    } else if (changes > values.length * 0.6) { // More than 60% of readings show changes
      volatileCount++;
    } else if (increases > decreases * 2) {
      increasingCount++;
    } else if (decreases > increases * 2) {
      decreasingCount++;
    } else {
      stableCount++;
    }
  }

  // Determine overall trend
  const totalParameters = increasingCount + decreasingCount + stableCount + volatileCount;
  if (totalParameters === 0) return DataTrend.STABLE;

  const volatileRatio = volatileCount / totalParameters;
  const increasingRatio = increasingCount / totalParameters;
  const decreasingRatio = decreasingCount / totalParameters;

  if (volatileRatio > 0.4) return DataTrend.VOLATILE;
  if (increasingRatio > 0.5) return DataTrend.INCREASING;
  if (decreasingRatio > 0.5) return DataTrend.DECREASING;
  
  return DataTrend.STABLE;
};

// Instance method to validate thresholds
telemetryDataSchema.methods.validateThresholds = function(device: any): { warnings: string[]; criticals: string[] } {
  if (!device || !device.thresholds) {
    return { warnings: [], criticals: [] };
  }

  const warnings: string[] = [];
  const criticals: string[] = [];

  for (const [parameter, value] of Object.entries(this.data)) {
    if (typeof value !== 'number') continue;

    const threshold = device.thresholds[parameter];
    if (!threshold) continue;

    // Check critical thresholds first
    if (threshold.min?.critical !== undefined && value < threshold.min.critical) {
      criticals.push(`${parameter} is critically low: ${value} < ${threshold.min.critical}`);
    } else if (threshold.max?.critical !== undefined && value > threshold.max.critical) {
      criticals.push(`${parameter} is critically high: ${value} > ${threshold.max.critical}`);
    }
    // Check warning thresholds if no critical alert
    else if (threshold.min?.warning !== undefined && value < threshold.min.warning) {
      warnings.push(`${parameter} is low: ${value} < ${threshold.min.warning}`);
    } else if (threshold.max?.warning !== undefined && value > threshold.max.warning) {
      warnings.push(`${parameter} is high: ${value} > ${threshold.max.warning}`);
    }
  }

  return { warnings, criticals };
};

// Static method to get latest readings for devices
telemetryDataSchema.statics.getLatestReadings = function(deviceIds: string[], limit: number = 1) {
  return this.aggregate([
    { $match: { deviceId: { $in: deviceIds.map(id => new mongoose.Types.ObjectId(id)) } } },
    { $sort: { deviceId: 1, timestamp: -1 } },
    {
      $group: {
        _id: '$deviceId',
        latestReadings: { $push: '$$ROOT' }
      }
    },
    {
      $project: {
        _id: 1,
        latestReadings: { $slice: ['$latestReadings', limit] }
      }
    }
  ]);
};

// Static method to get aggregated data
telemetryDataSchema.statics.getAggregatedData = function(
  deviceId: string,
  startTime: Date,
  endTime: Date,
  interval: 'hour' | 'day' | 'week' | 'month'
) {
  const groupBy: any = {
    deviceId: '$deviceId',
    siteId: '$siteId'
  };

  // Define time grouping based on interval
  switch (interval) {
    case 'hour':
      groupBy.year = { $year: '$timestamp' };
      groupBy.month = { $month: '$timestamp' };
      groupBy.day = { $dayOfMonth: '$timestamp' };
      groupBy.hour = { $hour: '$timestamp' };
      break;
    case 'day':
      groupBy.year = { $year: '$timestamp' };
      groupBy.month = { $month: '$timestamp' };
      groupBy.day = { $dayOfMonth: '$timestamp' };
      break;
    case 'week':
      groupBy.year = { $year: '$timestamp' };
      groupBy.week = { $week: '$timestamp' };
      break;
    case 'month':
      groupBy.year = { $year: '$timestamp' };
      groupBy.month = { $month: '$timestamp' };
      break;
  }

  return this.aggregate([
    {
      $match: {
        deviceId: new mongoose.Types.ObjectId(deviceId),
        timestamp: { $gte: startTime, $lte: endTime },
        'metadata.quality': { $in: [DataQuality.GOOD, DataQuality.SUSPECT] }
      }
    },
    {
      $group: {
        _id: groupBy,
        count: { $sum: 1 },
        avgData: { $avg: '$data' },
        minData: { $min: '$data' },
        maxData: { $max: '$data' },
        firstTimestamp: { $min: '$timestamp' },
        lastTimestamp: { $max: '$timestamp' }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1, '_id.hour': 1 } }
  ]);
};

export const TelemetryData = mongoose.model<ITelemetryData>('TelemetryData', telemetryDataSchema);
export default TelemetryData;



