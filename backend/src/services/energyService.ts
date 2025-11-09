import { EnergyReading, IEnergyReading, ReadingPeriod, TariffType } from '../models/EnergyReading';
import { Device } from '../models/Device';
import { businessLogger } from '../utils/logger';
import mongoose from 'mongoose';

export interface EnergyBaseline {
  siteId: string;
  period: ReadingPeriod;
  timeframe: {
    startDate: Date;
    endDate: Date;
  };
  baseline: {
    avgConsumption: number;
    avgDemand: number;
    avgCost: number;
    totalReadings: number;
  };
  patterns: {
    hourlyProfile: Array<{
      hour: number;
      avgConsumption: number;
      avgDemand: number;
    }>;
    weeklyProfile: Array<{
      dayOfWeek: number;
      avgConsumption: number;
      avgDemand: number;
    }>;
  };
  createdAt: Date;
}

export interface EnergySchedule {
  siteId: string;
  deviceId?: string;
  name: string;
  description?: string;
  schedules: Array<{
    dayOfWeek: number; // 0 = Sunday, 6 = Saturday
    startTime: string; // HH:MM format
    endTime: string;
    action: 'on' | 'off' | 'setpoint' | 'optimize';
    parameters?: {
      temperature?: number;
      dimLevel?: number;
      mode?: string;
    };
  }>;
  exceptions: Array<{
    date: Date;
    action: 'skip' | 'override';
    parameters?: any;
  }>;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface EnergyOptimizationResult {
  siteId: string;
  analysisDate: Date;
  currentConsumption: number;
  potentialSavings: {
    percentage: number;
    kwh: number;
    cost: number;
  };
  recommendations: Array<{
    type: 'scheduling' | 'equipment' | 'demand_response' | 'load_shifting';
    priority: 'high' | 'medium' | 'low';
    description: string;
    estimatedSavings: {
      percentage: number;
      kwh: number;
      cost: number;
    };
    implementationCost?: number;
    paybackPeriod?: number; // months
  }>;
}

class EnergyService {
  /**
   * Calculate baseline energy consumption for a site
   */
  async calculateBaseline(
    siteId: string,
    period: ReadingPeriod,
    lookbackDays: number = 90
  ): Promise<EnergyBaseline> {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - lookbackDays);

      // Get all readings for the period
      const readings = await EnergyReading.find({
        siteId: new mongoose.Types.ObjectId(siteId),
        timestamp: { $gte: startDate, $lte: endDate },
        period,
        'quality.dataCompleteness': { $gte: 80 }
      }).sort({ timestamp: 1 });

      if (readings.length === 0) {
        throw new Error('Insufficient data for baseline calculation');
      }

      // Calculate baseline metrics
      const totalConsumption = readings.reduce((sum, r) => sum + r.readings.totalConsumption, 0);
      const totalDemand = readings.reduce((sum, r) => sum + r.readings.demand, 0);
      const totalCost = readings.reduce((sum, r) => sum + r.cost.totalCost, 0);

      const baseline = {
        avgConsumption: totalConsumption / readings.length,
        avgDemand: totalDemand / readings.length,
        avgCost: totalCost / readings.length,
        totalReadings: readings.length
      };

      // Calculate hourly profile
      const hourlyGroups = new Map<number, IEnergyReading[]>();
      readings.forEach(reading => {
        const hour = reading.timestamp.getHours();
        if (!hourlyGroups.has(hour)) {
          hourlyGroups.set(hour, []);
        }
        hourlyGroups.get(hour)!.push(reading);
      });

      const hourlyProfile = Array.from(hourlyGroups.entries()).map(([hour, hourReadings]) => ({
        hour,
        avgConsumption: hourReadings.reduce((sum, r) => sum + r.readings.totalConsumption, 0) / hourReadings.length,
        avgDemand: hourReadings.reduce((sum, r) => sum + r.readings.demand, 0) / hourReadings.length
      })).sort((a, b) => a.hour - b.hour);

      // Calculate weekly profile
      const weeklyGroups = new Map<number, IEnergyReading[]>();
      readings.forEach(reading => {
        const dayOfWeek = reading.timestamp.getDay();
        if (!weeklyGroups.has(dayOfWeek)) {
          weeklyGroups.set(dayOfWeek, []);
        }
        weeklyGroups.get(dayOfWeek)!.push(reading);
      });

      const weeklyProfile = Array.from(weeklyGroups.entries()).map(([dayOfWeek, dayReadings]) => ({
        dayOfWeek,
        avgConsumption: dayReadings.reduce((sum, r) => sum + r.readings.totalConsumption, 0) / dayReadings.length,
        avgDemand: dayReadings.reduce((sum, r) => sum + r.readings.demand, 0) / dayReadings.length
      })).sort((a, b) => a.dayOfWeek - b.dayOfWeek);

      const energyBaseline: EnergyBaseline = {
        siteId,
        period,
        timeframe: { startDate, endDate },
        baseline,
        patterns: {
          hourlyProfile,
          weeklyProfile
        },
        createdAt: new Date()
      };

      businessLogger.energyAlert(
        siteId,
        'baseline_calculated',
        baseline.avgConsumption,
        0
      );

      return energyBaseline;
    } catch (error) {
      console.error('Error calculating energy baseline:', error);
      throw error;
    }
  }

  /**
   * Compare current consumption against baseline
   */
  async compareToBaseline(
    siteId: string,
    currentPeriodStart: Date,
    currentPeriodEnd: Date,
    baseline: EnergyBaseline
  ): Promise<{
    variance: number;
    efficiency: number;
    trend: 'improving' | 'declining' | 'stable';
    insights: string[];
  }> {
    try {
      // Get current period data
      const currentReadings = await EnergyReading.find({
        siteId: new mongoose.Types.ObjectId(siteId),
        timestamp: { $gte: currentPeriodStart, $lte: currentPeriodEnd },
        period: baseline.period,
        'quality.dataCompleteness': { $gte: 80 }
      });

      if (currentReadings.length === 0) {
        throw new Error('No current period data available');
      }

      const currentAvgConsumption = currentReadings.reduce((sum, r) => sum + r.readings.totalConsumption, 0) / currentReadings.length;
      const baselineConsumption = baseline.baseline.avgConsumption;

      // Calculate variance and efficiency
      const variance = ((currentAvgConsumption - baselineConsumption) / baselineConsumption) * 100;
      const efficiency = baselineConsumption / currentAvgConsumption;

      // Determine trend based on recent data
      const midPoint = new Date((currentPeriodStart.getTime() + currentPeriodEnd.getTime()) / 2);
      const firstHalf = currentReadings.filter(r => r.timestamp <= midPoint);
      const secondHalf = currentReadings.filter(r => r.timestamp > midPoint);

      let trend: 'improving' | 'declining' | 'stable' = 'stable';
      if (firstHalf.length > 0 && secondHalf.length > 0) {
        const firstHalfAvg = firstHalf.reduce((sum, r) => sum + r.readings.totalConsumption, 0) / firstHalf.length;
        const secondHalfAvg = secondHalf.reduce((sum, r) => sum + r.readings.totalConsumption, 0) / secondHalf.length;
        
        if (secondHalfAvg < firstHalfAvg * 0.95) trend = 'improving';
        else if (secondHalfAvg > firstHalfAvg * 1.05) trend = 'declining';
      }

      // Generate insights
      const insights: string[] = [];
      
      if (variance > 10) {
        insights.push(`Energy consumption is ${Math.round(variance)}% higher than baseline`);
      } else if (variance < -10) {
        insights.push(`Energy consumption is ${Math.round(Math.abs(variance))}% lower than baseline`);
      }

      if (efficiency < 0.9) {
        insights.push('Energy efficiency has declined compared to baseline period');
      } else if (efficiency > 1.1) {
        insights.push('Energy efficiency has improved compared to baseline period');
      }

      if (trend === 'declining') {
        insights.push('Energy consumption trend is increasing within the current period');
      } else if (trend === 'improving') {
        insights.push('Energy consumption trend is decreasing within the current period');
      }

      return {
        variance: Math.round(variance * 100) / 100,
        efficiency: Math.round(efficiency * 100) / 100,
        trend,
        insights
      };
    } catch (error) {
      console.error('Error comparing to baseline:', error);
      throw error;
    }
  }

  /**
   * Analyze energy optimization opportunities
   */
  async analyzeOptimizationOpportunities(siteId: string): Promise<EnergyOptimizationResult> {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - 30); // Last 30 days

      // Get recent energy data
      const recentReadings = await EnergyReading.find({
        siteId: new mongoose.Types.ObjectId(siteId),
        timestamp: { $gte: startDate, $lte: endDate },
        period: ReadingPeriod.HOUR
      }).sort({ timestamp: 1 });

      if (recentReadings.length === 0) {
        throw new Error('Insufficient data for optimization analysis');
      }

      const currentConsumption = recentReadings.reduce((sum, r) => sum + r.readings.totalConsumption, 0);
      const recommendations: EnergyOptimizationResult['recommendations'] = [];

      // Analyze off-hours consumption
      const offHoursReadings = recentReadings.filter(r => {
        const hour = r.timestamp.getHours();
        const dayOfWeek = r.timestamp.getDay();
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        const isOffHours = hour < 6 || hour > 22;
        return isWeekend || isOffHours;
      });

      const offHoursConsumption = offHoursReadings.reduce((sum, r) => sum + r.readings.totalConsumption, 0);
      const offHoursPercentage = (offHoursConsumption / currentConsumption) * 100;

      if (offHoursPercentage > 25) { // Off-hours consumption > 25%
        const potentialSavings = offHoursConsumption * 0.3; // Assume 30% reduction possible
        recommendations.push({
          type: 'scheduling',
          priority: 'high',
          description: 'Implement automated scheduling to reduce off-hours energy consumption',
          estimatedSavings: {
            percentage: (potentialSavings / currentConsumption) * 100,
            kwh: potentialSavings,
            cost: potentialSavings * 0.12 // Assume $0.12/kWh
          },
          implementationCost: 5000,
          paybackPeriod: 8
        });
      }

      // Analyze demand spikes
      const peakDemand = Math.max(...recentReadings.map(r => r.readings.demand));
      const avgDemand = recentReadings.reduce((sum, r) => sum + r.readings.demand, 0) / recentReadings.length;

      if (peakDemand > avgDemand * 1.5) {
        const demandReduction = (peakDemand - avgDemand * 1.2) * recentReadings.length;
        recommendations.push({
          type: 'demand_response',
          priority: 'high',
          description: 'Implement demand response system to reduce peak demand charges',
          estimatedSavings: {
            percentage: 5,
            kwh: 0,
            cost: demandReduction * 15 // Assume $15/kW demand charge
          },
          implementationCost: 15000,
          paybackPeriod: 12
        });
      }

      // Analyze load shifting opportunities
      const businessHours = recentReadings.filter(r => {
        const hour = r.timestamp.getHours();
        const dayOfWeek = r.timestamp.getDay();
        return dayOfWeek >= 1 && dayOfWeek <= 5 && hour >= 8 && hour <= 18;
      });

      const peakHours = businessHours.filter(r => {
        const hour = r.timestamp.getHours();
        return hour >= 12 && hour <= 18; // Peak pricing hours
      });

      if (peakHours.length > 0) {
        const peakConsumption = peakHours.reduce((sum, r) => sum + r.readings.totalConsumption, 0);
        const shiftablePortion = peakConsumption * 0.2; // Assume 20% is shiftable
        
        recommendations.push({
          type: 'load_shifting',
          priority: 'medium',
          description: 'Shift non-critical loads to off-peak hours to reduce energy costs',
          estimatedSavings: {
            percentage: 3,
            kwh: 0,
            cost: shiftablePortion * 0.08 // Assume $0.08/kWh savings
          },
          implementationCost: 8000,
          paybackPeriod: 18
        });
      }

      // Analyze equipment efficiency
      const devices = await Device.find({
        siteId: new mongoose.Types.ObjectId(siteId),
        category: 'energy',
        status: 'online'
      });

      const oldDevices = devices.filter(d => {
        const installDate = d.specifications.installationDate;
        if (!installDate) return false;
        const yearsOld = (Date.now() - installDate.getTime()) / (1000 * 60 * 60 * 24 * 365);
        return yearsOld > 10;
      });

      if (oldDevices.length > 0) {
        const equipmentSavings = currentConsumption * 0.15; // Assume 15% savings from equipment upgrade
        recommendations.push({
          type: 'equipment',
          priority: 'low',
          description: `Upgrade ${oldDevices.length} aging equipment units to improve energy efficiency`,
          estimatedSavings: {
            percentage: 15,
            kwh: equipmentSavings,
            cost: equipmentSavings * 0.12
          },
          implementationCost: oldDevices.length * 5000,
          paybackPeriod: 36
        });
      }

      // Calculate total potential savings
      const totalKwhSavings = recommendations.reduce((sum, r) => sum + r.estimatedSavings.kwh, 0);
      const totalCostSavings = recommendations.reduce((sum, r) => sum + r.estimatedSavings.cost, 0);

      return {
        siteId,
        analysisDate: new Date(),
        currentConsumption,
        potentialSavings: {
          percentage: (totalKwhSavings / currentConsumption) * 100,
          kwh: totalKwhSavings,
          cost: totalCostSavings
        },
        recommendations: recommendations.sort((a, b) => {
          const priorityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        })
      };
    } catch (error) {
      console.error('Error analyzing optimization opportunities:', error);
      throw error;
    }
  }

  /**
   * Generate energy consumption forecast
   */
  async generateForecast(
    siteId: string,
    forecastDays: number = 30
  ): Promise<{
    forecast: Array<{
      date: Date;
      predictedConsumption: number;
      predictedCost: number;
      confidence: number;
    }>;
    method: string;
    accuracy: number;
  }> {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - 90); // Use 90 days of history

      // Get historical data
      const historicalReadings = await EnergyReading.find({
        siteId: new mongoose.Types.ObjectId(siteId),
        timestamp: { $gte: startDate, $lte: endDate },
        period: ReadingPeriod.DAY,
        'quality.dataCompleteness': { $gte: 80 }
      }).sort({ timestamp: 1 });

      if (historicalReadings.length < 30) {
        throw new Error('Insufficient historical data for forecasting');
      }

      // Simple moving average forecast (can be enhanced with ML models)
      const movingAverageWindow = 7;
      const forecast = [];

      for (let i = 0; i < forecastDays; i++) {
        const forecastDate = new Date(endDate);
        forecastDate.setDate(endDate.getDate() + i + 1);

        // Get the last N readings for moving average
        const recentReadings = historicalReadings.slice(-movingAverageWindow);
        const avgConsumption = recentReadings.reduce((sum, r) => sum + r.readings.totalConsumption, 0) / recentReadings.length;
        const avgCost = recentReadings.reduce((sum, r) => sum + r.cost.totalCost, 0) / recentReadings.length;

        // Apply seasonal adjustments (simplified)
        const dayOfWeek = forecastDate.getDay();
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        const seasonalFactor = isWeekend ? 0.7 : 1.0;

        // Calculate confidence based on data consistency
        const variance = recentReadings.reduce((sum, r) => 
          sum + Math.pow(r.readings.totalConsumption - avgConsumption, 2), 0) / recentReadings.length;
        const standardDeviation = Math.sqrt(variance);
        const confidence = Math.max(0.5, 1 - (standardDeviation / avgConsumption));

        forecast.push({
          date: forecastDate,
          predictedConsumption: avgConsumption * seasonalFactor,
          predictedCost: avgCost * seasonalFactor,
          confidence: Math.round(confidence * 100) / 100
        });
      }

      // Calculate forecast accuracy based on historical performance
      // This is a simplified accuracy calculation
      const accuracy = 0.85; // Placeholder - would be calculated from actual vs predicted

      return {
        forecast,
        method: 'Moving Average with Seasonal Adjustment',
        accuracy
      };
    } catch (error) {
      console.error('Error generating energy forecast:', error);
      throw error;
    }
  }

  /**
   * Detect energy anomalies and inefficiencies
   */
  async detectAnomalies(
    siteId: string,
    startDate: Date,
    endDate: Date,
    thresholdScore: number = 0.7
  ): Promise<Array<{
    reading: IEnergyReading;
    anomalyScore: number;
    reasons: string[];
    severity: 'low' | 'medium' | 'high';
  }>> {
    try {
      // Get readings for the period
      const readings = await EnergyReading.find({
        siteId: new mongoose.Types.ObjectId(siteId),
        timestamp: { $gte: startDate, $lte: endDate },
        'quality.dataCompleteness': { $gte: 80 }
      }).sort({ timestamp: 1 });

      if (readings.length < 10) {
        return []; // Need sufficient data for anomaly detection
      }

      const anomalies = [];

      for (let i = 10; i < readings.length; i++) {
        const currentReading = readings[i];
        const historicalData = readings.slice(Math.max(0, i - 50), i); // Previous 50 readings

        const anomalyResult = currentReading.detectAnomalies(historicalData);

        if (anomalyResult.anomalyScore >= thresholdScore) {
          let severity: 'low' | 'medium' | 'high' = 'low';
          if (anomalyResult.anomalyScore >= 0.9) severity = 'high';
          else if (anomalyResult.anomalyScore >= 0.8) severity = 'medium';

          anomalies.push({
            reading: currentReading,
            anomalyScore: anomalyResult.anomalyScore,
            reasons: anomalyResult.reasons,
            severity
          });
        }
      }

      businessLogger.energyAlert(
        siteId,
        'anomalies_detected',
        anomalies.length,
        thresholdScore
      );

      return anomalies;
    } catch (error) {
      console.error('Error detecting energy anomalies:', error);
      throw error;
    }
  }

  /**
   * Generate energy efficiency report
   */
  async generateEfficiencyReport(
    siteId: string,
    reportPeriod: 'weekly' | 'monthly' | 'quarterly' = 'monthly'
  ): Promise<{
    summary: {
      totalConsumption: number;
      totalCost: number;
      avgEfficiency: number;
      carbonFootprint: number;
    };
    trends: {
      consumptionTrend: 'increasing' | 'decreasing' | 'stable';
      efficiencyTrend: 'improving' | 'declining' | 'stable';
    };
    benchmarks: {
      industryAverage?: number;
      targetEfficiency?: number;
      performanceRating: 'excellent' | 'good' | 'average' | 'poor';
    };
    recommendations: string[];
  }> {
    try {
      const endDate = new Date();
      const startDate = new Date();
      
      // Set date range based on report period
      switch (reportPeriod) {
        case 'weekly':
          startDate.setDate(endDate.getDate() - 7);
          break;
        case 'monthly':
          startDate.setMonth(endDate.getMonth() - 1);
          break;
        case 'quarterly':
          startDate.setMonth(endDate.getMonth() - 3);
          break;
      }

      // Get energy data for the period
      const readings = await EnergyReading.find({
        siteId: new mongoose.Types.ObjectId(siteId),
        timestamp: { $gte: startDate, $lte: endDate },
        'quality.dataCompleteness': { $gte: 80 }
      });

      const totalConsumption = readings.reduce((sum, r) => sum + r.readings.totalConsumption, 0);
      const totalCost = readings.reduce((sum, r) => sum + r.cost.totalCost, 0);
      const avgPowerFactor = readings.reduce((sum, r) => sum + r.readings.powerFactor, 0) / readings.length;

      // Calculate carbon footprint (simplified - 0.4 kg CO2 per kWh)
      const carbonFootprint = totalConsumption * 0.4;

      // Analyze trends (simplified)
      const midPoint = new Date((startDate.getTime() + endDate.getTime()) / 2);
      const firstHalf = readings.filter(r => r.timestamp <= midPoint);
      const secondHalf = readings.filter(r => r.timestamp > midPoint);

      let consumptionTrend: 'increasing' | 'decreasing' | 'stable' = 'stable';
      let efficiencyTrend: 'improving' | 'declining' | 'stable' = 'stable';

      if (firstHalf.length > 0 && secondHalf.length > 0) {
        const firstHalfConsumption = firstHalf.reduce((sum, r) => sum + r.readings.totalConsumption, 0) / firstHalf.length;
        const secondHalfConsumption = secondHalf.reduce((sum, r) => sum + r.readings.totalConsumption, 0) / secondHalf.length;

        if (secondHalfConsumption > firstHalfConsumption * 1.05) consumptionTrend = 'increasing';
        else if (secondHalfConsumption < firstHalfConsumption * 0.95) consumptionTrend = 'decreasing';

        const firstHalfPF = firstHalf.reduce((sum, r) => sum + r.readings.powerFactor, 0) / firstHalf.length;
        const secondHalfPF = secondHalf.reduce((sum, r) => sum + r.readings.powerFactor, 0) / secondHalf.length;

        if (secondHalfPF > firstHalfPF * 1.02) efficiencyTrend = 'improving';
        else if (secondHalfPF < firstHalfPF * 0.98) efficiencyTrend = 'declining';
      }

      // Performance rating based on power factor
      let performanceRating: 'excellent' | 'good' | 'average' | 'poor' = 'average';
      if (avgPowerFactor >= 0.95) performanceRating = 'excellent';
      else if (avgPowerFactor >= 0.90) performanceRating = 'good';
      else if (avgPowerFactor < 0.80) performanceRating = 'poor';

      // Generate recommendations
      const recommendations: string[] = [];
      
      if (avgPowerFactor < 0.90) {
        recommendations.push('Install power factor correction equipment to improve efficiency');
      }
      
      if (consumptionTrend === 'increasing') {
        recommendations.push('Review recent changes in operations that may be driving increased consumption');
      }
      
      if (performanceRating === 'poor') {
        recommendations.push('Conduct comprehensive energy audit to identify inefficiencies');
      }

      return {
        summary: {
          totalConsumption,
          totalCost,
          avgEfficiency: avgPowerFactor,
          carbonFootprint
        },
        trends: {
          consumptionTrend,
          efficiencyTrend
        },
        benchmarks: {
          industryAverage: 0.92, // Typical commercial building power factor
          targetEfficiency: 0.95,
          performanceRating
        },
        recommendations
      };
    } catch (error) {
      console.error('Error generating efficiency report:', error);
      throw error;
    }
  }
}

export const energyService = new EnergyService();
export default energyService;



