import { TelemetryData, ITelemetryData, DataQuality, DataSource, DataTrend } from '../models/TelemetryData';
import { Device } from '../models/Device';
import { businessLogger } from '../utils/logger';
import mongoose from 'mongoose';

export interface TelemetryDataInput {
  deviceId: string;
  timestamp: Date;
  data: { [key: string]: number | boolean | string };
  metadata?: {
    quality?: DataQuality;
    source?: DataSource;
    gatewayId?: string;
    firmwareVersion?: string;
    rssi?: number;
    batteryLevel?: number;
  };
  timestamps?: {
    device?: Date;
    gateway?: Date;
  };
}

export interface TelemetryQueryOptions {
  deviceIds?: string[];
  siteId?: string;
  startTime?: Date;
  endTime?: Date;
  limit?: number;
  offset?: number;
  quality?: DataQuality[];
  aggregated?: boolean;
}

export interface AggregationOptions {
  interval: 'minute' | 'hour' | 'day' | 'week' | 'month';
  functions: ('avg' | 'min' | 'max' | 'sum' | 'count')[];
  parameters?: string[];
}

class TelemetryService {
  /**
   * Store telemetry data with validation and processing
   */
  async storeTelemetryData(telemetryInput: TelemetryDataInput): Promise<ITelemetryData> {
    try {
      // Validate device exists
      const device = await Device.findById(telemetryInput.deviceId);
      if (!device) {
        throw new Error(`Device not found: ${telemetryInput.deviceId}`);
      }

      // Prepare telemetry data
      const telemetryData = new TelemetryData({
        deviceId: telemetryInput.deviceId,
        siteId: device.siteId,
        timestamp: telemetryInput.timestamp,
        data: telemetryInput.data,
        metadata: {
          quality: telemetryInput.metadata?.quality || DataQuality.GOOD,
          source: telemetryInput.metadata?.source || DataSource.SCHEDULED_POLL,
          gatewayId: telemetryInput.metadata?.gatewayId,
          firmwareVersion: telemetryInput.metadata?.firmwareVersion,
          rssi: telemetryInput.metadata?.rssi,
          batteryLevel: telemetryInput.metadata?.batteryLevel
        },
        timestamps: {
          device: telemetryInput.timestamps?.device || telemetryInput.timestamp,
          gateway: telemetryInput.timestamps?.gateway || telemetryInput.timestamp,
          cloud: new Date()
        }
      });

      // Calculate anomaly score
      const recentData = await this.getRecentTelemetryData(telemetryInput.deviceId, 100);
      telemetryData.processed.anomalyScore = telemetryData.calculateAnomalyScore(recentData);

      // Detect trend
      if (recentData.length >= 3) {
        telemetryData.processed.trend = telemetryData.detectTrend(recentData.slice(-10));
      }

      // Validate thresholds and generate alerts if needed
      const thresholdValidation = telemetryData.validateThresholds(device);
      if (thresholdValidation.criticals.length > 0 || thresholdValidation.warnings.length > 0) {
        // TODO: Generate alerts
        businessLogger.deviceEvent(
          device._id.toString(),
          'threshold_violation',
          {
            deviceName: device.name,
            warnings: thresholdValidation.warnings,
            criticals: thresholdValidation.criticals,
            data: telemetryInput.data
          }
        );
      }

      // Save telemetry data
      await telemetryData.save();

      // Update device last seen timestamp
      await device.recordHeartbeat();

      businessLogger.deviceEvent(
        device._id.toString(),
        'telemetry_received',
        {
          deviceName: device.name,
          dataPoints: Object.keys(telemetryInput.data).length,
          anomalyScore: telemetryData.processed.anomalyScore,
          trend: telemetryData.processed.trend
        }
      );

      return telemetryData;
    } catch (error) {
      console.error('Error storing telemetry data:', error);
      throw error;
    }
  }

  /**
   * Store bulk telemetry data for multiple devices
   */
  async storeBulkTelemetryData(telemetryInputs: TelemetryDataInput[]): Promise<ITelemetryData[]> {
    try {
      const results: ITelemetryData[] = [];
      const batchSize = 100;

      // Process in batches to avoid memory issues
      for (let i = 0; i < telemetryInputs.length; i += batchSize) {
        const batch = telemetryInputs.slice(i, i + batchSize);
        const batchPromises = batch.map(input => this.storeTelemetryData(input));
        const batchResults = await Promise.allSettled(batchPromises);

        batchResults.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            results.push(result.value);
          } else {
            console.error(`Failed to store telemetry data for batch item ${i + index}:`, result.reason);
          }
        });
      }

      return results;
    } catch (error) {
      console.error('Error storing bulk telemetry data:', error);
      throw error;
    }
  }

  /**
   * Retrieve telemetry data with filtering and pagination
   */
  async getTelemetryData(options: TelemetryQueryOptions): Promise<{
    data: ITelemetryData[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const {
        deviceIds,
        siteId,
        startTime,
        endTime,
        limit = 100,
        offset = 0,
        quality,
        aggregated
      } = options;

      // Build query
      const query: any = {};

      if (deviceIds && deviceIds.length > 0) {
        query.deviceId = { $in: deviceIds.map(id => new mongoose.Types.ObjectId(id)) };
      }

      if (siteId) {
        query.siteId = new mongoose.Types.ObjectId(siteId);
      }

      if (startTime || endTime) {
        query.timestamp = {};
        if (startTime) query.timestamp.$gte = startTime;
        if (endTime) query.timestamp.$lte = endTime;
      }

      if (quality && quality.length > 0) {
        query['metadata.quality'] = { $in: quality };
      }

      if (aggregated !== undefined) {
        query['processed.aggregated'] = aggregated;
      }

      // Execute query with pagination
      const [data, total] = await Promise.all([
        TelemetryData.find(query)
          .populate('deviceId', 'name deviceType')
          .sort({ timestamp: -1 })
          .skip(offset)
          .limit(limit)
          .lean(),
        TelemetryData.countDocuments(query)
      ]);

      return {
        data: data as ITelemetryData[],
        total,
        hasMore: offset + limit < total
      };
    } catch (error) {
      console.error('Error retrieving telemetry data:', error);
      throw error;
    }
  }

  /**
   * Get latest telemetry data for devices
   */
  async getLatestTelemetryData(deviceIds: string[]): Promise<{ [deviceId: string]: ITelemetryData }> {
    try {
      const results = await TelemetryData.getLatestReadings(deviceIds, 1);
      
      const latestData: { [deviceId: string]: ITelemetryData } = {};
      
      results.forEach((result: any) => {
        if (result.latestReadings && result.latestReadings.length > 0) {
          latestData[result._id.toString()] = result.latestReadings[0];
        }
      });

      return latestData;
    } catch (error) {
      console.error('Error retrieving latest telemetry data:', error);
      throw error;
    }
  }

  /**
   * Get recent telemetry data for trend analysis
   */
  async getRecentTelemetryData(deviceId: string, limit: number = 100): Promise<ITelemetryData[]> {
    try {
      return await TelemetryData.find({
        deviceId: new mongoose.Types.ObjectId(deviceId),
        'metadata.quality': { $in: [DataQuality.GOOD, DataQuality.SUSPECT] }
      })
        .sort({ timestamp: -1 })
        .limit(limit)
        .lean() as ITelemetryData[];
    } catch (error) {
      console.error('Error retrieving recent telemetry data:', error);
      throw error;
    }
  }

  /**
   * Get aggregated telemetry data
   */
  async getAggregatedTelemetryData(
    deviceId: string,
    startTime: Date,
    endTime: Date,
    options: AggregationOptions
  ): Promise<any[]> {
    try {
      const { interval } = options;
      
      return await TelemetryData.getAggregatedData(deviceId, startTime, endTime, interval);
    } catch (error) {
      console.error('Error retrieving aggregated telemetry data:', error);
      throw error;
    }
  }

  /**
   * Detect anomalies in telemetry data
   */
  async detectAnomalies(
    deviceId: string,
    startTime: Date,
    endTime: Date,
    threshold: number = 0.7
  ): Promise<ITelemetryData[]> {
    try {
      return await TelemetryData.find({
        deviceId: new mongoose.Types.ObjectId(deviceId),
        timestamp: { $gte: startTime, $lte: endTime },
        'processed.anomalyScore': { $gte: threshold },
        'metadata.quality': { $in: [DataQuality.GOOD, DataQuality.SUSPECT] }
      })
        .sort({ timestamp: -1 })
        .populate('deviceId', 'name deviceType')
        .lean() as ITelemetryData[];
    } catch (error) {
      console.error('Error detecting anomalies:', error);
      throw error;
    }
  }

  /**
   * Get telemetry statistics for a device
   */
  async getTelemetryStatistics(
    deviceId: string,
    startTime: Date,
    endTime: Date,
    parameters?: string[]
  ): Promise<any> {
    try {
      const matchStage: any = {
        deviceId: new mongoose.Types.ObjectId(deviceId),
        timestamp: { $gte: startTime, $lte: endTime },
        'metadata.quality': { $in: [DataQuality.GOOD, DataQuality.SUSPECT] }
      };

      const pipeline = [
        { $match: matchStage },
        {
          $group: {
            _id: null,
            totalReadings: { $sum: 1 },
            avgAnomalyScore: { $avg: '$processed.anomalyScore' },
            trendDistribution: {
              $push: '$processed.trend'
            },
            qualityDistribution: {
              $push: '$metadata.quality'
            },
            firstReading: { $min: '$timestamp' },
            lastReading: { $max: '$timestamp' }
          }
        }
      ];

      const results = await TelemetryData.aggregate(pipeline);
      
      if (results.length === 0) {
        return {
          totalReadings: 0,
          avgAnomalyScore: 0,
          trendDistribution: {},
          qualityDistribution: {},
          firstReading: null,
          lastReading: null
        };
      }

      const stats = results[0];

      // Process trend distribution
      const trendCounts = stats.trendDistribution.reduce((acc: any, trend: string) => {
        acc[trend] = (acc[trend] || 0) + 1;
        return acc;
      }, {});

      // Process quality distribution
      const qualityCounts = stats.qualityDistribution.reduce((acc: any, quality: string) => {
        acc[quality] = (acc[quality] || 0) + 1;
        return acc;
      }, {});

      return {
        totalReadings: stats.totalReadings,
        avgAnomalyScore: Math.round(stats.avgAnomalyScore * 100) / 100,
        trendDistribution: trendCounts,
        qualityDistribution: qualityCounts,
        firstReading: stats.firstReading,
        lastReading: stats.lastReading
      };
    } catch (error) {
      console.error('Error getting telemetry statistics:', error);
      throw error;
    }
  }

  /**
   * Clean up old telemetry data (manual cleanup for testing)
   */
  async cleanupOldData(olderThanDays: number = 90): Promise<number> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

      const result = await TelemetryData.deleteMany({
        createdAt: { $lt: cutoffDate },
        'processed.aggregated': false // Don't delete aggregated data
      });

      businessLogger.deviceEvent(
        'system',
        'telemetry_cleanup',
        {
          deletedRecords: result.deletedCount,
          cutoffDate,
          olderThanDays
        }
      );

      return result.deletedCount || 0;
    } catch (error) {
      console.error('Error cleaning up old telemetry data:', error);
      throw error;
    }
  }
}

export const telemetryService = new TelemetryService();
export default telemetryService;



