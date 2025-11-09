import { ITelemetryData } from '../models/TelemetryData';
import { Alert, AlertType, AlertSeverity, AlertCategory } from '../models/Alert';
import { Device, DeviceType } from '../models/Device';
import { Site } from '../models/Site';
import { notificationService } from './notificationService';
import logger from '../utils/logger';
import { businessLogger } from '../utils/logger';

// Threshold rule interface
interface ThresholdRule {
  id: string;
  name: string;
  description: string;
  deviceType?: DeviceType;
  sensorType?: string;
  category: AlertCategory;
  alertType: AlertType;
  conditions: {
    operator: 'gt' | 'lt' | 'gte' | 'lte' | 'eq' | 'ne' | 'between' | 'outside';
    value: number;
    secondValue?: number; // For 'between' and 'outside' operators
    unit: string;
  };
  severity: AlertSeverity;
  duration?: number; // Minutes - how long condition must persist
  cooldown?: number; // Minutes - minimum time between alerts
  schedule?: {
    days: number[]; // 0-6, Sunday-Saturday
    startTime: string; // HH:MM
    endTime: string; // HH:MM
  };
  isActive: boolean;
  metadata?: {
    template?: string;
    tags?: string[];
    autoResolve?: boolean;
    escalationRules?: {
      timeMinutes: number;
      severity: AlertSeverity;
    }[];
  };
}

// Threshold violation interface
interface ThresholdViolation {
  ruleId: string;
  deviceId: string;
  siteId: string;
  currentValue: number;
  threshold: number;
  unit: string;
  severity: AlertSeverity;
  duration: number;
  firstViolation: Date;
  lastViolation: Date;
}

class AlertThresholdService {
  private activeViolations: Map<string, ThresholdViolation> = new Map();
  private lastAlerts: Map<string, Date> = new Map();
  private rules: ThresholdRule[] = [];

  constructor() {
    this.initializeDefaultRules();
  }

  /**
   * Initialize default threshold rules
   */
  private initializeDefaultRules(): void {
    this.rules = [
      // Temperature thresholds
      {
        id: 'temp_high_critical',
        name: 'Temperature Critical High',
        description: 'Temperature exceeds critical high threshold',
        deviceType: DeviceType.TEMPERATURE_SENSOR,
        sensorType: 'temperature',
        category: AlertCategory.ENVIRONMENTAL,
        alertType: AlertType.THRESHOLD_EXCEEDED,
        conditions: {
          operator: 'gt',
          value: 35, // 35°C
          unit: '°C'
        },
        severity: AlertSeverity.CRITICAL,
        duration: 5, // 5 minutes
        cooldown: 30, // 30 minutes between alerts
        isActive: true,
        metadata: {
          template: 'Temperature in {{location}} has exceeded critical threshold ({{currentValue}}{{unit}} > {{threshold}}{{unit}})',
          tags: ['temperature', 'environmental', 'hvac'],
          autoResolve: true
        }
      },
      {
        id: 'temp_low_critical',
        name: 'Temperature Critical Low',
        description: 'Temperature below critical low threshold',
        deviceType: DeviceType.TEMPERATURE_SENSOR,
        sensorType: 'temperature',
        category: AlertCategory.ENVIRONMENTAL,
        alertType: AlertType.THRESHOLD_EXCEEDED,
        conditions: {
          operator: 'lt',
          value: 10, // 10°C
          unit: '°C'
        },
        severity: AlertSeverity.CRITICAL,
        duration: 5,
        cooldown: 30,
        isActive: true,
        metadata: {
          template: 'Temperature in {{location}} has dropped below critical threshold ({{currentValue}}{{unit}} < {{threshold}}{{unit}})',
          tags: ['temperature', 'environmental', 'hvac'],
          autoResolve: true
        }
      },

      // Humidity thresholds
      {
        id: 'humidity_high_warning',
        name: 'Humidity High Warning',
        description: 'Humidity exceeds warning threshold',
        deviceType: DeviceType.HUMIDITY_SENSOR,
        sensorType: 'humidity',
        category: AlertCategory.ENVIRONMENTAL,
        alertType: AlertType.THRESHOLD_EXCEEDED,
        conditions: {
          operator: 'gt',
          value: 70, // 70%
          unit: '%'
        },
        severity: AlertSeverity.WARNING,
        duration: 15,
        cooldown: 60,
        isActive: true,
        metadata: {
          template: 'Humidity in {{location}} is high ({{currentValue}}{{unit}} > {{threshold}}{{unit}})',
          tags: ['humidity', 'environmental'],
          autoResolve: true
        }
      },
      {
        id: 'humidity_low_warning',
        name: 'Humidity Low Warning',
        description: 'Humidity below warning threshold',
        deviceType: DeviceType.HUMIDITY_SENSOR,
        sensorType: 'humidity',
        category: AlertCategory.ENVIRONMENTAL,
        alertType: AlertType.THRESHOLD_EXCEEDED,
        conditions: {
          operator: 'lt',
          value: 30, // 30%
          unit: '%'
        },
        severity: AlertSeverity.WARNING,
        duration: 15,
        cooldown: 60,
        isActive: true,
        metadata: {
          template: 'Humidity in {{location}} is low ({{currentValue}}{{unit}} < {{threshold}}{{unit}})',
          tags: ['humidity', 'environmental'],
          autoResolve: true
        }
      },

      // Power consumption thresholds
      {
        id: 'power_spike_critical',
        name: 'Power Consumption Spike',
        description: 'Power consumption spike detected',
        deviceType: DeviceType.POWER_METER,
        sensorType: 'power',
        category: AlertCategory.ENERGY,
        alertType: AlertType.ENERGY_SPIKE,
        conditions: {
          operator: 'gt',
          value: 1000, // 1000W above baseline
          unit: 'W'
        },
        severity: AlertSeverity.WARNING,
        duration: 2,
        cooldown: 15,
        isActive: true,
        metadata: {
          template: 'Power consumption spike detected in {{location}} ({{currentValue}}{{unit}})',
          tags: ['power', 'energy', 'consumption'],
          autoResolve: false
        }
      },

      // CO2 thresholds
      {
        id: 'co2_high_warning',
        name: 'CO2 Level High',
        description: 'CO2 levels exceed recommended threshold',
        deviceType: DeviceType.AIR_QUALITY_SENSOR,
        sensorType: 'co2',
        category: AlertCategory.ENVIRONMENTAL,
        alertType: AlertType.THRESHOLD_EXCEEDED,
        conditions: {
          operator: 'gt',
          value: 1000, // 1000 ppm
          unit: 'ppm'
        },
        severity: AlertSeverity.WARNING,
        duration: 10,
        cooldown: 30,
        schedule: {
          days: [1, 2, 3, 4, 5], // Weekdays only
          startTime: '07:00',
          endTime: '19:00'
        },
        isActive: true,
        metadata: {
          template: 'CO2 levels in {{location}} are elevated ({{currentValue}}{{unit}} > {{threshold}}{{unit}})',
          tags: ['co2', 'air-quality', 'ventilation'],
          autoResolve: true
        }
      },

      // Motion detection thresholds
      {
        id: 'motion_after_hours',
        name: 'Motion After Hours',
        description: 'Motion detected outside business hours',
        deviceType: DeviceType.MOTION_SENSOR,
        sensorType: 'motion',
        category: AlertCategory.SECURITY,
        alertType: AlertType.UNAUTHORIZED_ACCESS,
        conditions: {
          operator: 'eq',
          value: 1, // Motion detected
          unit: ''
        },
        severity: AlertSeverity.WARNING,
        duration: 0, // Immediate
        cooldown: 5,
        schedule: {
          days: [0, 1, 2, 3, 4, 5, 6], // All days
          startTime: '22:00',
          endTime: '06:00'
        },
        isActive: true,
        metadata: {
          template: 'Motion detected after hours in {{location}}',
          tags: ['motion', 'security', 'after-hours'],
          autoResolve: false
        }
      },

      // Door sensor thresholds
      {
        id: 'door_open_extended',
        name: 'Door Open Extended',
        description: 'Door has been open for extended period',
        deviceType: DeviceType.DOOR_SENSOR,
        sensorType: 'door_status',
        category: AlertCategory.SECURITY,
        alertType: AlertType.SECURITY_BREACH,
        conditions: {
          operator: 'eq',
          value: 1, // Door open
          unit: ''
        },
        severity: AlertSeverity.WARNING,
        duration: 30, // 30 minutes
        cooldown: 60,
        isActive: true,
        metadata: {
          template: 'Door in {{location}} has been open for {{duration}} minutes',
          tags: ['door', 'security', 'access'],
          autoResolve: true
        }
      }
    ];

    logger.info(`Initialized ${this.rules.length} default threshold rules`);
  }

  /**
   * Process telemetry data and check for threshold violations
   */
  public async processTelemetryData(telemetryData: ITelemetryData): Promise<void> {
    try {
      const device = await Device.findById(telemetryData.deviceId);
      if (!device) {
        logger.warn(`Device not found for telemetry data: ${telemetryData.deviceId}`);
        return;
      }

      const site = await Site.findById(device.siteId);
      if (!site) {
        logger.warn(`Site not found for device: ${device._id}`);
        return;
      }

      // Get applicable rules for this device/sensor type
      const applicableRules = this.getApplicableRules(device, telemetryData);

      // Check each rule
      for (const rule of applicableRules) {
        await this.checkRule(rule, device, site, telemetryData);
      }
    } catch (error) {
      logger.error('Error processing telemetry data for thresholds:', error);
    }
  }

  /**
   * Get rules applicable to a device and telemetry data
   */
  private getApplicableRules(device: any, telemetryData: ITelemetryData): ThresholdRule[] {
    return this.rules.filter(rule => {
      if (!rule.isActive) return false;

      // Check device type
      if (rule.deviceType && rule.deviceType !== device.type) return false;

      // Check if telemetry contains the sensor type this rule monitors
      if (rule.sensorType && !telemetryData.data.hasOwnProperty(rule.sensorType)) return false;

      // Check schedule
      if (rule.schedule && !this.isWithinSchedule(rule.schedule)) return false;

      return true;
    });
  }

  /**
   * Check if current time is within rule schedule
   */
  private isWithinSchedule(schedule: ThresholdRule['schedule']): boolean {
    if (!schedule) return true;

    const now = new Date();
    const currentDay = now.getDay();
    const currentTime = now.toTimeString().substring(0, 5); // HH:MM

    // Check if current day is in allowed days
    if (!schedule.days.includes(currentDay)) return false;

    // Handle time range that crosses midnight
    if (schedule.startTime > schedule.endTime) {
      return currentTime >= schedule.startTime || currentTime <= schedule.endTime;
    } else {
      return currentTime >= schedule.startTime && currentTime <= schedule.endTime;
    }
  }

  /**
   * Check a specific rule against telemetry data
   */
  private async checkRule(
    rule: ThresholdRule,
    device: any,
    site: any,
    telemetryData: ITelemetryData
  ): Promise<void> {
    const sensorValue = rule.sensorType ? telemetryData.data[rule.sensorType] : null;
    if (sensorValue === null || sensorValue === undefined) return;

    const violationKey = `${rule.id}-${device._id}`;
    const isViolation = this.evaluateCondition(rule.conditions, sensorValue);
    const now = new Date();

    if (isViolation) {
      // Track violation
      let violation = this.activeViolations.get(violationKey);
      
      if (!violation) {
        // New violation
        violation = {
          ruleId: rule.id,
          deviceId: device._id.toString(),
          siteId: site._id.toString(),
          currentValue: sensorValue,
          threshold: rule.conditions.value,
          unit: rule.conditions.unit,
          severity: rule.severity,
          duration: 0,
          firstViolation: now,
          lastViolation: now
        };
        this.activeViolations.set(violationKey, violation);
      } else {
        // Update existing violation
        violation.currentValue = sensorValue;
        violation.lastViolation = now;
        violation.duration = Math.floor((now.getTime() - violation.firstViolation.getTime()) / (1000 * 60));
      }

      // Check if violation duration meets rule requirement
      if (violation.duration >= (rule.duration || 0)) {
        await this.createAlert(rule, device, site, violation);
      }
    } else {
      // No violation - check for auto-resolve
      const violation = this.activeViolations.get(violationKey);
      if (violation && rule.metadata?.autoResolve) {
        await this.resolveAlerts(rule, device, 'Threshold condition no longer violated');
      }
      
      // Remove from active violations
      this.activeViolations.delete(violationKey);
    }
  }

  /**
   * Evaluate threshold condition
   */
  private evaluateCondition(conditions: ThresholdRule['conditions'], value: number): boolean {
    switch (conditions.operator) {
      case 'gt':
        return value > conditions.value;
      case 'gte':
        return value >= conditions.value;
      case 'lt':
        return value < conditions.value;
      case 'lte':
        return value <= conditions.value;
      case 'eq':
        return value === conditions.value;
      case 'ne':
        return value !== conditions.value;
      case 'between':
        return conditions.secondValue ? 
          (value >= conditions.value && value <= conditions.secondValue) : false;
      case 'outside':
        return conditions.secondValue ? 
          (value < conditions.value || value > conditions.secondValue) : false;
      default:
        return false;
    }
  }

  /**
   * Create alert for threshold violation
   */
  private async createAlert(
    rule: ThresholdRule,
    device: any,
    site: any,
    violation: ThresholdViolation
  ): Promise<void> {
    const alertKey = `${rule.id}-${device._id}`;
    const lastAlert = this.lastAlerts.get(alertKey);
    const now = new Date();

    // Check cooldown period
    if (lastAlert && rule.cooldown) {
      const minutesSinceLastAlert = (now.getTime() - lastAlert.getTime()) / (1000 * 60);
      if (minutesSinceLastAlert < rule.cooldown) {
        return; // Still in cooldown period
      }
    }

    try {
      // Generate alert title and description
      const title = this.generateAlertTitle(rule, violation);
      const description = this.generateAlertDescription(rule, device, violation);

      // Create alert
      const alert = new Alert({
        siteId: site._id,
        deviceId: device._id,
        type: rule.alertType,
        severity: rule.severity,
        category: rule.category,
        title,
        description,
        details: {
          currentValue: violation.currentValue,
          threshold: violation.threshold,
          unit: violation.unit,
          duration: violation.duration,
          trend: this.calculateTrend(device._id, rule.sensorType || 'value')
        },
        location: {
          building: device.location?.building || site.name,
          floor: device.location?.floor,
          room: device.location?.room,
          zone: device.location?.zone
        },
        tags: rule.metadata?.tags || []
      });

      await alert.save();
      await alert.populate([
        { path: 'siteId', select: 'name address' },
        { path: 'deviceId', select: 'name type location' }
      ]);

      // Update last alert time
      this.lastAlerts.set(alertKey, now);

      // Send notifications
      notificationService.sendAlertNotifications(alert, site)
        .catch(error => {
          logger.error('Failed to send threshold alert notifications:', error);
        });

      businessLogger.businessEvent(
        site.organizationId,
        site._id,
        'threshold_alert_created',
        'success',
        { alertId: alert._id, ruleId: rule.id, deviceId: device._id }
      );

      logger.info(`Threshold alert created: ${alert._id} for rule: ${rule.id}, device: ${device._id}`);
    } catch (error) {
      logger.error('Failed to create threshold alert:', error);
    }
  }

  /**
   * Generate alert title
   */
  private generateAlertTitle(rule: ThresholdRule, violation: ThresholdViolation): string {
    if (rule.metadata?.template) {
      return rule.metadata.template
        .replace('{{currentValue}}', violation.currentValue.toString())
        .replace('{{threshold}}', violation.threshold.toString())
        .replace('{{unit}}', violation.unit);
    }
    
    return `${rule.name}: ${violation.currentValue}${violation.unit}`;
  }

  /**
   * Generate alert description
   */
  private generateAlertDescription(rule: ThresholdRule, device: any, violation: ThresholdViolation): string {
    const location = device.location ? 
      `${device.location.building}${device.location.room ? `, Room ${device.location.room}` : ''}` :
      'Unknown location';

    return `${rule.description}
    
Device: ${device.name} (${device.type})
Location: ${location}
Current Value: ${violation.currentValue}${violation.unit}
Threshold: ${violation.threshold}${violation.unit}
Duration: ${violation.duration} minutes
Severity: ${rule.severity.toUpperCase()}

Automatic alert generated by threshold monitoring system.`;
  }

  /**
   * Calculate trend for a device's sensor values
   */
  private calculateTrend(deviceId: string, sensorType: string): string {
    // This would ideally look at historical data
    // For now, return a placeholder
    return 'stable';
  }

  /**
   * Resolve alerts for a specific rule and device
   */
  private async resolveAlerts(rule: ThresholdRule, device: any, resolutionNotes: string): Promise<void> {
    try {
      const activeAlerts = await Alert.find({
        deviceId: device._id,
        type: rule.alertType,
        status: { $in: ['active', 'acknowledged'] }
      });

      for (const alert of activeAlerts) {
        await alert.resolve('system', resolutionNotes);
        logger.info(`Auto-resolved alert: ${alert._id} for rule: ${rule.id}`);
      }
    } catch (error) {
      logger.error('Failed to resolve alerts:', error);
    }
  }

  /**
   * Add custom threshold rule
   */
  public addRule(rule: ThresholdRule): void {
    this.rules.push(rule);
    logger.info(`Added custom threshold rule: ${rule.id}`);
  }

  /**
   * Remove threshold rule
   */
  public removeRule(ruleId: string): void {
    this.rules = this.rules.filter(rule => rule.id !== ruleId);
    logger.info(`Removed threshold rule: ${ruleId}`);
  }

  /**
   * Update threshold rule
   */
  public updateRule(ruleId: string, updates: Partial<ThresholdRule>): void {
    const ruleIndex = this.rules.findIndex(rule => rule.id === ruleId);
    if (ruleIndex !== -1) {
      this.rules[ruleIndex] = { ...this.rules[ruleIndex], ...updates };
      logger.info(`Updated threshold rule: ${ruleId}`);
    }
  }

  /**
   * Get all threshold rules
   */
  public getRules(): ThresholdRule[] {
    return [...this.rules];
  }

  /**
   * Get rules for a specific device type
   */
  public getRulesForDevice(deviceType: DeviceType): ThresholdRule[] {
    return this.rules.filter(rule => !rule.deviceType || rule.deviceType === deviceType);
  }

  /**
   * Get current violations
   */
  public getActiveViolations(): ThresholdViolation[] {
    return Array.from(this.activeViolations.values());
  }

  /**
   * Clear violation history (for testing or maintenance)
   */
  public clearViolations(): void {
    this.activeViolations.clear();
    this.lastAlerts.clear();
    logger.info('Cleared all threshold violations');
  }
}

export const alertThresholdService = new AlertThresholdService();
export default alertThresholdService;



