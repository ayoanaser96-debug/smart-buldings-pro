import mongoose, { Document, Schema } from 'mongoose';

/**
 * @swagger
 * components:
 *   schemas:
 *     EnergyReading:
 *       type: object
 *       required:
 *         - siteId
 *         - meterId
 *         - timestamp
 *         - period
 *         - readings
 *       properties:
 *         _id:
 *           type: string
 *           description: Energy reading unique identifier
 *         siteId:
 *           type: string
 *           description: Site where the meter is located
 *         meterId:
 *           type: string
 *           description: Energy meter device ID
 *         timestamp:
 *           type: string
 *           format: date-time
 *           description: When the reading was taken
 *         period:
 *           type: string
 *           enum: [minute, hour, day, month]
 *           description: Reading aggregation period
 *         readings:
 *           type: object
 *           properties:
 *             totalConsumption:
 *               type: number
 *               description: Total energy consumption in kWh
 *             demand:
 *               type: number
 *               description: Peak demand in kW
 *             powerFactor:
 *               type: number
 *               minimum: 0
 *               maximum: 1
 *             voltage:
 *               type: object
 *               properties:
 *                 L1:
 *                   type: number
 *                 L2:
 *                   type: number
 *                 L3:
 *                   type: number
 *                 average:
 *                   type: number
 *             current:
 *               type: object
 *               properties:
 *                 L1:
 *                   type: number
 *                 L2:
 *                   type: number
 *                 L3:
 *                   type: number
 *                 total:
 *                   type: number
 *             frequency:
 *               type: number
 *               description: AC frequency in Hz
 *         cost:
 *           type: object
 *           properties:
 *             rate:
 *               type: number
 *               description: Energy rate in $/kWh
 *             demandCharge:
 *               type: number
 *               description: Demand charge in $/kW
 *             totalCost:
 *               type: number
 *               description: Total cost for this period
 *             currency:
 *               type: string
 *               default: USD
 *         quality:
 *           type: object
 *           properties:
 *             dataCompleteness:
 *               type: number
 *               minimum: 0
 *               maximum: 100
 *             estimatedValues:
 *               type: boolean
 *             flags:
 *               type: array
 *               items:
 *                 type: string
 *         weather:
 *           type: object
 *           properties:
 *             temperature:
 *               type: number
 *             humidity:
 *               type: number
 *             conditions:
 *               type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 */

// Reading period enum
export enum ReadingPeriod {
  MINUTE = 'minute',
  HOUR = 'hour',
  DAY = 'day',
  MONTH = 'month'
}

// Energy tariff types
export enum TariffType {
  FLAT_RATE = 'flat_rate',
  TIME_OF_USE = 'time_of_use',
  TIERED = 'tiered',
  DEMAND = 'demand',
  SEASONAL = 'seasonal'
}

// Data quality flags
export enum QualityFlag {
  POWER_OUTAGE = 'power_outage',
  METER_ERROR = 'meter_error',
  ESTIMATED = 'estimated',
  MANUAL_OVERRIDE = 'manual_override',
  COMMUNICATION_ERROR = 'communication_error'
}

// Voltage readings interface
interface VoltageReadings {
  L1?: number;
  L2?: number;
  L3?: number;
  average: number;
}

// Current readings interface
interface CurrentReadings {
  L1?: number;
  L2?: number;
  L3?: number;
  total: number;
}

// Main readings interface
interface EnergyReadings {
  totalConsumption: number; // kWh
  demand: number; // kW (peak demand during period)
  powerFactor: number; // 0-1
  voltage: VoltageReadings;
  current: CurrentReadings;
  frequency: number; // Hz
  reactiveEnergy?: number; // kVArh
  apparentEnergy?: number; // kVAh
}

// Cost calculation interface
interface EnergyCost {
  rate: number; // $/kWh
  demandCharge?: number; // $/kW
  totalCost: number;
  currency: string;
  tariffType?: TariffType;
  taxes?: number;
  fees?: number;
}

// Data quality interface
interface DataQuality {
  dataCompleteness: number; // percentage (0-100)
  estimatedValues: boolean;
  flags: QualityFlag[];
  confidence?: number; // 0-1 scale
}

// Weather correlation interface
interface WeatherData {
  temperature?: number; // outdoor temperature
  humidity?: number;
  conditions?: string; // clear, cloudy, rainy, etc.
  windSpeed?: number;
  solarIrradiance?: number; // for solar correlation
}

// Interface for Energy Reading document
export interface IEnergyReading extends Document {
  _id: mongoose.Types.ObjectId;
  siteId: mongoose.Types.ObjectId;
  meterId: mongoose.Types.ObjectId;
  timestamp: Date;
  period: ReadingPeriod;
  readings: EnergyReadings;
  cost: EnergyCost;
  quality: DataQuality;
  weather?: WeatherData;
  baselineId?: mongoose.Types.ObjectId; // Reference to baseline for comparison
  createdAt: Date;
  updatedAt: Date;

  // Instance methods
  calculateCost(tariff: any): EnergyCost;
  compareToBaseline(baseline: any): { variance: number; efficiency: number };
  detectAnomalies(historicalData: IEnergyReading[]): { anomalyScore: number; reasons: string[] };
  estimateMissingValues(previousReading?: IEnergyReading): void;
}

// Energy reading schema
const energyReadingSchema = new Schema<IEnergyReading>({
  siteId: {
    type: Schema.Types.ObjectId,
    ref: 'Site',
    required: true,
    index: true
  },
  meterId: {
    type: Schema.Types.ObjectId,
    ref: 'Device',
    required: true,
    index: true
  },
  timestamp: {
    type: Date,
    required: true,
    index: true
  },
  period: {
    type: String,
    enum: Object.values(ReadingPeriod),
    required: true,
    index: true
  },
  readings: {
    totalConsumption: {
      type: Number,
      required: true,
      min: 0
    },
    demand: {
      type: Number,
      required: true,
      min: 0
    },
    powerFactor: {
      type: Number,
      required: true,
      min: 0,
      max: 1
    },
    voltage: {
      L1: {
        type: Number,
        min: 0,
        max: 1000
      },
      L2: {
        type: Number,
        min: 0,
        max: 1000
      },
      L3: {
        type: Number,
        min: 0,
        max: 1000
      },
      average: {
        type: Number,
        required: true,
        min: 0,
        max: 1000
      }
    },
    current: {
      L1: {
        type: Number,
        min: 0
      },
      L2: {
        type: Number,
        min: 0
      },
      L3: {
        type: Number,
        min: 0
      },
      total: {
        type: Number,
        required: true,
        min: 0
      }
    },
    frequency: {
      type: Number,
      required: true,
      min: 40,
      max: 70,
      default: 60
    },
    reactiveEnergy: {
      type: Number,
      min: 0
    },
    apparentEnergy: {
      type: Number,
      min: 0
    }
  },
  cost: {
    rate: {
      type: Number,
      required: true,
      min: 0
    },
    demandCharge: {
      type: Number,
      min: 0
    },
    totalCost: {
      type: Number,
      required: true,
      min: 0
    },
    currency: {
      type: String,
      required: true,
      default: 'USD',
      uppercase: true,
      match: /^[A-Z]{3}$/
    },
    tariffType: {
      type: String,
      enum: Object.values(TariffType)
    },
    taxes: {
      type: Number,
      min: 0
    },
    fees: {
      type: Number,
      min: 0
    }
  },
  quality: {
    dataCompleteness: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 100
    },
    estimatedValues: {
      type: Boolean,
      required: true,
      default: false
    },
    flags: [{
      type: String,
      enum: Object.values(QualityFlag)
    }],
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 1
    }
  },
  weather: {
    temperature: {
      type: Number,
      min: -50,
      max: 60
    },
    humidity: {
      type: Number,
      min: 0,
      max: 100
    },
    conditions: {
      type: String,
      trim: true,
      lowercase: true
    },
    windSpeed: {
      type: Number,
      min: 0
    },
    solarIrradiance: {
      type: Number,
      min: 0
    }
  },
  baselineId: {
    type: Schema.Types.ObjectId,
    ref: 'EnergyBaseline'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes for efficient time-series queries
energyReadingSchema.index({ siteId: 1, timestamp: -1 });
energyReadingSchema.index({ meterId: 1, period: 1, timestamp: -1 });
energyReadingSchema.index({ siteId: 1, period: 1, timestamp: -1 });
energyReadingSchema.index({ timestamp: -1, period: 1 });

// Index for cost analysis
energyReadingSchema.index({ siteId: 1, 'cost.totalCost': -1, timestamp: -1 });

// Index for quality filtering
energyReadingSchema.index({ 'quality.dataCompleteness': -1, 'quality.estimatedValues': 1 });

// Unique constraint to prevent duplicate readings
energyReadingSchema.index({ meterId: 1, timestamp: 1, period: 1 }, { unique: true });

// Virtual for energy intensity (kWh per unit area)
energyReadingSchema.virtual('intensity').get(function(this: IEnergyReading) {
  // This would need site area from populated site data
  return this.readings.totalConsumption; // Placeholder
});

// Virtual for cost per kWh
energyReadingSchema.virtual('costPerKWh').get(function(this: IEnergyReading) {
  return this.readings.totalConsumption > 0 
    ? this.cost.totalCost / this.readings.totalConsumption 
    : 0;
});

// Virtual for load factor (average demand / peak demand)
energyReadingSchema.virtual('loadFactor').get(function(this: IEnergyReading) {
  // This would need average demand calculation from time period
  return 0.75; // Placeholder
});

// Pre-save middleware to calculate derived values
energyReadingSchema.pre('save', function(next) {
  // Calculate average voltage if individual phases provided
  if (this.readings.voltage.L1 || this.readings.voltage.L2 || this.readings.voltage.L3) {
    const voltages = [
      this.readings.voltage.L1,
      this.readings.voltage.L2,
      this.readings.voltage.L3
    ].filter(v => v !== undefined) as number[];
    
    if (voltages.length > 0) {
      this.readings.voltage.average = voltages.reduce((sum, v) => sum + v, 0) / voltages.length;
    }
  }

  // Calculate total current if individual phases provided
  if (this.readings.current.L1 || this.readings.current.L2 || this.readings.current.L3) {
    this.readings.current.total = (this.readings.current.L1 || 0) + 
                                  (this.readings.current.L2 || 0) + 
                                  (this.readings.current.L3 || 0);
  }

  // Set data quality flags based on conditions
  if (this.readings.totalConsumption === 0 && this.period !== ReadingPeriod.MINUTE) {
    this.quality.flags.push(QualityFlag.POWER_OUTAGE);
  }

  if (this.quality.estimatedValues) {
    this.quality.flags.push(QualityFlag.ESTIMATED);
    this.quality.confidence = Math.min(this.quality.confidence || 1, 0.8);
  }

  next();
});

// Instance method to calculate cost with custom tariff
energyReadingSchema.methods.calculateCost = function(tariff: any): EnergyCost {
  const { totalConsumption, demand } = this.readings;
  
  let energyRate = tariff.baseRate || this.cost.rate;
  let demandCharge = tariff.demandRate || this.cost.demandCharge || 0;
  
  // Apply time-of-use rates if applicable
  if (tariff.type === TariffType.TIME_OF_USE) {
    const hour = this.timestamp.getHours();
    const isPeakHour = hour >= tariff.peakStart && hour < tariff.peakEnd;
    energyRate = isPeakHour ? tariff.peakRate : tariff.offPeakRate;
  }
  
  // Apply tiered rates if applicable
  if (tariff.type === TariffType.TIERED) {
    // Simplified tiered calculation
    if (totalConsumption > tariff.tier2Threshold) {
      energyRate = tariff.tier2Rate;
    }
    if (totalConsumption > tariff.tier3Threshold) {
      energyRate = tariff.tier3Rate;
    }
  }

  const energyCost = totalConsumption * energyRate;
  const demandCost = demand * demandCharge;
  const taxes = (energyCost + demandCost) * (tariff.taxRate || 0);
  const fees = tariff.fixedFees || 0;

  return {
    rate: energyRate,
    demandCharge,
    totalCost: energyCost + demandCost + taxes + fees,
    currency: tariff.currency || 'USD',
    tariffType: tariff.type,
    taxes,
    fees
  };
};

// Instance method to compare with baseline
energyReadingSchema.methods.compareToBaseline = function(baseline: any): { variance: number; efficiency: number } {
  if (!baseline) {
    return { variance: 0, efficiency: 1 };
  }

  const actualConsumption = this.readings.totalConsumption;
  const expectedConsumption = baseline.expectedConsumption || baseline.averageConsumption;
  
  const variance = ((actualConsumption - expectedConsumption) / expectedConsumption) * 100;
  const efficiency = expectedConsumption / actualConsumption;

  return {
    variance: Math.round(variance * 100) / 100,
    efficiency: Math.round(efficiency * 100) / 100
  };
};

// Instance method to detect anomalies
energyReadingSchema.methods.detectAnomalies = function(historicalData: IEnergyReading[]): { anomalyScore: number; reasons: string[] } {
  const reasons: string[] = [];
  let anomalyScore = 0;

  if (historicalData.length === 0) {
    return { anomalyScore: 0, reasons: [] };
  }

  // Calculate historical averages
  const avgConsumption = historicalData.reduce((sum, reading) => sum + reading.readings.totalConsumption, 0) / historicalData.length;
  const avgDemand = historicalData.reduce((sum, reading) => sum + reading.readings.demand, 0) / historicalData.length;
  const avgPowerFactor = historicalData.reduce((sum, reading) => sum + reading.readings.powerFactor, 0) / historicalData.length;

  // Check consumption anomaly
  const consumptionDeviation = Math.abs(this.readings.totalConsumption - avgConsumption) / avgConsumption;
  if (consumptionDeviation > 0.5) { // 50% deviation threshold
    anomalyScore += consumptionDeviation * 0.4;
    reasons.push(`Consumption ${consumptionDeviation > 0 ? 'spike' : 'drop'}: ${Math.round(consumptionDeviation * 100)}% from average`);
  }

  // Check demand anomaly
  const demandDeviation = Math.abs(this.readings.demand - avgDemand) / avgDemand;
  if (demandDeviation > 0.3) { // 30% deviation threshold
    anomalyScore += demandDeviation * 0.3;
    reasons.push(`Demand anomaly: ${Math.round(demandDeviation * 100)}% from average`);
  }

  // Check power factor anomaly
  const pfDeviation = Math.abs(this.readings.powerFactor - avgPowerFactor);
  if (pfDeviation > 0.1) { // 10% deviation threshold
    anomalyScore += pfDeviation * 0.3;
    reasons.push(`Power factor anomaly: ${this.readings.powerFactor} vs average ${Math.round(avgPowerFactor * 100) / 100}`);
  }

  // Check for zero consumption during expected operating hours
  if (this.readings.totalConsumption === 0) {
    const hour = this.timestamp.getHours();
    if (hour >= 6 && hour <= 22) { // Business hours
      anomalyScore += 0.8;
      reasons.push('Zero consumption during business hours');
    }
  }

  return {
    anomalyScore: Math.min(anomalyScore, 1), // Cap at 1.0
    reasons
  };
};

// Instance method to estimate missing values
energyReadingSchema.methods.estimateMissingValues = function(previousReading?: IEnergyReading): void {
  if (!previousReading) return;

  const timeElapsed = (this.timestamp.getTime() - previousReading.timestamp.getTime()) / (1000 * 60 * 60); // hours

  // Estimate missing consumption based on previous rate
  if (!this.readings.totalConsumption && previousReading.readings.totalConsumption) {
    const estimatedRate = previousReading.readings.totalConsumption / 
      (previousReading.period === ReadingPeriod.HOUR ? 1 : 24);
    this.readings.totalConsumption = estimatedRate * timeElapsed;
    this.quality.estimatedValues = true;
    this.quality.confidence = 0.6;
  }

  // Estimate missing demand
  if (!this.readings.demand && previousReading.readings.demand) {
    this.readings.demand = previousReading.readings.demand * 0.9; // Assume 10% reduction
    this.quality.estimatedValues = true;
  }

  // Estimate missing power factor
  if (!this.readings.powerFactor && previousReading.readings.powerFactor) {
    this.readings.powerFactor = previousReading.readings.powerFactor;
    this.quality.estimatedValues = true;
  }
};

// Static method to get consumption summary by period
energyReadingSchema.statics.getConsumptionSummary = function(
  siteId: string, 
  startDate: Date, 
  endDate: Date, 
  period: ReadingPeriod
) {
  return this.aggregate([
    {
      $match: {
        siteId: new mongoose.Types.ObjectId(siteId),
        timestamp: { $gte: startDate, $lte: endDate },
        period,
        'quality.dataCompleteness': { $gte: 80 }
      }
    },
    {
      $group: {
        _id: null,
        totalConsumption: { $sum: '$readings.totalConsumption' },
        avgConsumption: { $avg: '$readings.totalConsumption' },
        maxDemand: { $max: '$readings.demand' },
        totalCost: { $sum: '$cost.totalCost' },
        avgPowerFactor: { $avg: '$readings.powerFactor' },
        readingCount: { $sum: 1 }
      }
    }
  ]);
};

// Static method to get peak demand analysis
energyReadingSchema.statics.getPeakDemandAnalysis = function(
  siteId: string,
  startDate: Date,
  endDate: Date
) {
  return this.aggregate([
    {
      $match: {
        siteId: new mongoose.Types.ObjectId(siteId),
        timestamp: { $gte: startDate, $lte: endDate },
        period: ReadingPeriod.HOUR
      }
    },
    {
      $group: {
        _id: {
          hour: { $hour: '$timestamp' },
          dayOfWeek: { $dayOfWeek: '$timestamp' }
        },
        avgDemand: { $avg: '$readings.demand' },
        maxDemand: { $max: '$readings.demand' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.dayOfWeek': 1, '_id.hour': 1 } }
  ]);
};

// Static method to detect patterns and inefficiencies
energyReadingSchema.statics.detectPatterns = function(
  siteId: string,
  lookbackDays: number = 30
) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - lookbackDays);

  return this.aggregate([
    {
      $match: {
        siteId: new mongoose.Types.ObjectId(siteId),
        timestamp: { $gte: startDate },
        period: ReadingPeriod.HOUR
      }
    },
    {
      $group: {
        _id: {
          hour: { $hour: '$timestamp' },
          isWeekend: {
            $in: [{ $dayOfWeek: '$timestamp' }, [1, 7]] // Sunday = 1, Saturday = 7
          }
        },
        avgConsumption: { $avg: '$readings.totalConsumption' },
        avgDemand: { $avg: '$readings.demand' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.isWeekend': 1, '_id.hour': 1 } }
  ]);
};

export const EnergyReading = mongoose.model<IEnergyReading>('EnergyReading', energyReadingSchema);
export default EnergyReading;



