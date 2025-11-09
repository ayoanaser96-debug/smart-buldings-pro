import mongoose, { Document, Schema } from 'mongoose';

/**
 * @swagger
 * components:
 *   schemas:
 *     Alert:
 *       type: object
 *       required:
 *         - siteId
 *         - type
 *         - severity
 *         - title
 *         - description
 *       properties:
 *         _id:
 *           type: string
 *           description: Alert unique identifier
 *         siteId:
 *           type: string
 *           description: Site where the alert occurred
 *         deviceId:
 *           type: string
 *           description: Device that triggered alert (optional)
 *         type:
 *           type: string
 *           enum: [threshold_exceeded, device_offline, unauthorized_access, energy_spike, maintenance_due, system_error, security_breach]
 *         severity:
 *           type: string
 *           enum: [info, warning, critical, emergency]
 *         category:
 *           type: string
 *           enum: [environmental, energy, security, maintenance, system, access]
 *         title:
 *           type: string
 *           description: Alert title
 *         description:
 *           type: string
 *           description: Detailed alert description
 *         details:
 *           type: object
 *           properties:
 *             currentValue:
 *               type: number
 *             threshold:
 *               type: number
 *             unit:
 *               type: string
 *             duration:
 *               type: number
 *             trend:
 *               type: string
 *         location:
 *           type: object
 *           properties:
 *             building:
 *               type: string
 *             floor:
 *               type: number
 *             room:
 *               type: string
 *             zone:
 *               type: string
 *         status:
 *           type: string
 *           enum: [active, acknowledged, resolved, suppressed]
 *           default: active
 *         priority:
 *           type: number
 *           minimum: 1
 *           maximum: 5
 *           description: 1=highest, 5=lowest
 *         assignedTo:
 *           type: string
 *           description: User responsible for resolution
 *         notifications:
 *           type: object
 *           properties:
 *             email:
 *               type: object
 *               properties:
 *                 sent:
 *                   type: boolean
 *                 recipients:
 *                   type: array
 *                   items:
 *                     type: string
 *                 sentAt:
 *                   type: string
 *                   format: date-time
 *             sms:
 *               type: object
 *               properties:
 *                 sent:
 *                   type: boolean
 *                 recipients:
 *                   type: array
 *                   items:
 *                     type: string
 *                 sentAt:
 *                   type: string
 *                   format: date-time
 *             push:
 *               type: object
 *               properties:
 *                 sent:
 *                   type: boolean
 *                 devices:
 *                   type: array
 *                   items:
 *                     type: string
 *                 sentAt:
 *                   type: string
 *                   format: date-time
 *         actions:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               timestamp:
 *                 type: string
 *                 format: date-time
 *               userId:
 *                 type: string
 *               action:
 *                 type: string
 *               notes:
 *                 type: string
 *         resolution:
 *           type: object
 *           properties:
 *             resolvedAt:
 *               type: string
 *               format: date-time
 *             resolvedBy:
 *               type: string
 *             resolutionNotes:
 *               type: string
 *             rootCause:
 *               type: string
 *         recurrence:
 *           type: object
 *           properties:
 *             isRecurring:
 *               type: boolean
 *             previousOccurrences:
 *               type: number
 *             pattern:
 *               type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

// Alert types enum
export enum AlertType {
  THRESHOLD_EXCEEDED = 'threshold_exceeded',
  DEVICE_OFFLINE = 'device_offline',
  UNAUTHORIZED_ACCESS = 'unauthorized_access',
  ENERGY_SPIKE = 'energy_spike',
  MAINTENANCE_DUE = 'maintenance_due',
  SYSTEM_ERROR = 'system_error',
  SECURITY_BREACH = 'security_breach',
  COMMUNICATION_FAILURE = 'communication_failure',
  SENSOR_MALFUNCTION = 'sensor_malfunction',
  POWER_OUTAGE = 'power_outage'
}

// Alert severity enum
export enum AlertSeverity {
  INFO = 'info',
  WARNING = 'warning',
  CRITICAL = 'critical',
  EMERGENCY = 'emergency'
}

// Alert category enum
export enum AlertCategory {
  ENVIRONMENTAL = 'environmental',
  ENERGY = 'energy',
  SECURITY = 'security',
  MAINTENANCE = 'maintenance',
  SYSTEM = 'system',
  ACCESS = 'access'
}

// Alert status enum
export enum AlertStatus {
  ACTIVE = 'active',
  ACKNOWLEDGED = 'acknowledged',
  RESOLVED = 'resolved',
  SUPPRESSED = 'suppressed'
}

// Alert details interface
interface AlertDetails {
  currentValue?: number;
  threshold?: number;
  unit?: string;
  duration?: number; // seconds
  trend?: 'increasing' | 'decreasing' | 'stable' | 'volatile';
  impactLevel?: 'low' | 'medium' | 'high';
  affectedSystems?: string[];
}

// Location information interface
interface AlertLocation {
  building: string;
  floor?: number;
  room?: string;
  zone?: string;
  coordinates?: {
    x: number;
    y: number;
  };
}

// Notification tracking interface
interface NotificationTracking {
  email: {
    sent: boolean;
    recipients: string[];
    sentAt?: Date;
    messageId?: string;
    failureReason?: string;
  };
  sms: {
    sent: boolean;
    recipients: string[];
    sentAt?: Date;
    messageIds?: string[];
    failureReason?: string;
  };
  push: {
    sent: boolean;
    devices: string[];
    sentAt?: Date;
    messageIds?: string[];
    failureReason?: string;
  };
  webhook?: {
    sent: boolean;
    url: string;
    sentAt?: Date;
    responseCode?: number;
    failureReason?: string;
  };
}

// Alert action interface
interface AlertAction {
  timestamp: Date;
  userId: mongoose.Types.ObjectId;
  action: 'acknowledged' | 'assigned' | 'escalated' | 'commented' | 'resolved' | 'suppressed';
  notes?: string;
  metadata?: any;
}

// Alert resolution interface
interface AlertResolution {
  resolvedAt: Date;
  resolvedBy: mongoose.Types.ObjectId;
  resolutionNotes: string;
  rootCause?: string;
  corrective Actions?: string[];
  preventiveMeasures?: string[];
  timeToResolve?: number; // minutes
}

// Recurrence information interface
interface RecurrenceInfo {
  isRecurring: boolean;
  previousOccurrences: number;
  pattern?: string; // e.g., "daily_morning", "weekly_monday"
  lastOccurrence?: Date;
  frequency?: number; // occurrences per time period
  timeWindow?: number; // minutes
}

// Interface for Alert document
export interface IAlert extends Document {
  _id: mongoose.Types.ObjectId;
  siteId: mongoose.Types.ObjectId;
  deviceId?: mongoose.Types.ObjectId;
  type: AlertType;
  severity: AlertSeverity;
  category: AlertCategory;
  title: string;
  description: string;
  details: AlertDetails;
  location: AlertLocation;
  status: AlertStatus;
  priority: number; // 1=highest, 5=lowest
  assignedTo?: mongoose.Types.ObjectId;
  notifications: NotificationTracking;
  actions: AlertAction[];
  resolution?: AlertResolution;
  recurrence: RecurrenceInfo;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;

  // Instance methods
  acknowledge(userId: string, notes?: string): Promise<void>;
  resolve(userId: string, notes: string, rootCause?: string): Promise<void>;
  escalate(toUserId: string, escalatedBy: string, reason?: string): Promise<void>;
  suppress(userId: string, reason: string, duration?: number): Promise<void>;
  addAction(userId: string, action: string, notes?: string): Promise<void>;
  updateNotificationStatus(channel: 'email' | 'sms' | 'push', success: boolean, details?: any): Promise<void>;
  getTimeToResolve(): number | null;
  isDuplicate(other: IAlert): boolean;
}

// Alert schema
const alertSchema = new Schema<IAlert>({
  siteId: {
    type: Schema.Types.ObjectId,
    ref: 'Site',
    required: true,
    index: true
  },
  deviceId: {
    type: Schema.Types.ObjectId,
    ref: 'Device',
    index: true
  },
  type: {
    type: String,
    enum: Object.values(AlertType),
    required: true,
    index: true
  },
  severity: {
    type: String,
    enum: Object.values(AlertSeverity),
    required: true,
    index: true
  },
  category: {
    type: String,
    enum: Object.values(AlertCategory),
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  details: {
    currentValue: Number,
    threshold: Number,
    unit: {
      type: String,
      trim: true
    },
    duration: {
      type: Number,
      min: 0
    },
    trend: {
      type: String,
      enum: ['increasing', 'decreasing', 'stable', 'volatile']
    },
    impactLevel: {
      type: String,
      enum: ['low', 'medium', 'high']
    },
    affectedSystems: [{
      type: String,
      trim: true
    }]
  },
  location: {
    building: {
      type: String,
      required: true,
      trim: true
    },
    floor: {
      type: Number,
      min: -10,
      max: 200
    },
    room: {
      type: String,
      trim: true
    },
    zone: {
      type: String,
      trim: true
    },
    coordinates: {
      x: Number,
      y: Number
    }
  },
  status: {
    type: String,
    enum: Object.values(AlertStatus),
    default: AlertStatus.ACTIVE,
    index: true
  },
  priority: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
    default: 3,
    index: true
  },
  assignedTo: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },
  notifications: {
    email: {
      sent: {
        type: Boolean,
        default: false
      },
      recipients: [{
        type: String,
        trim: true,
        lowercase: true
      }],
      sentAt: Date,
      messageId: String,
      failureReason: String
    },
    sms: {
      sent: {
        type: Boolean,
        default: false
      },
      recipients: [{
        type: String,
        trim: true
      }],
      sentAt: Date,
      messageIds: [String],
      failureReason: String
    },
    push: {
      sent: {
        type: Boolean,
        default: false
      },
      devices: [{
        type: String,
        trim: true
      }],
      sentAt: Date,
      messageIds: [String],
      failureReason: String
    },
    webhook: {
      sent: {
        type: Boolean,
        default: false
      },
      url: String,
      sentAt: Date,
      responseCode: Number,
      failureReason: String
    }
  },
  actions: [{
    timestamp: {
      type: Date,
      required: true,
      default: Date.now
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    action: {
      type: String,
      enum: ['acknowledged', 'assigned', 'escalated', 'commented', 'resolved', 'suppressed'],
      required: true
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500
    },
    metadata: Schema.Types.Mixed
  }],
  resolution: {
    resolvedAt: {
      type: Date,
      required: true
    },
    resolvedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    resolutionNotes: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },
    rootCause: {
      type: String,
      trim: true,
      maxlength: 500
    },
    correctiveActions: [{
      type: String,
      trim: true
    }],
    preventiveMeasures: [{
      type: String,
      trim: true
    }],
    timeToResolve: {
      type: Number,
      min: 0
    }
  },
  recurrence: {
    isRecurring: {
      type: Boolean,
      default: false,
      index: true
    },
    previousOccurrences: {
      type: Number,
      default: 0,
      min: 0
    },
    pattern: {
      type: String,
      trim: true
    },
    lastOccurrence: Date,
    frequency: {
      type: Number,
      min: 0
    },
    timeWindow: {
      type: Number,
      min: 0
    }
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true,
    maxlength: 50
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes for efficient queries
alertSchema.index({ siteId: 1, status: 1, createdAt: -1 });
alertSchema.index({ severity: 1, status: 1, createdAt: -1 });
alertSchema.index({ assignedTo: 1, status: 1, createdAt: -1 });
alertSchema.index({ deviceId: 1, type: 1, createdAt: -1 });
alertSchema.index({ category: 1, severity: 1, status: 1 });
alertSchema.index({ priority: 1, status: 1, createdAt: -1 });

// Text search index
alertSchema.index({
  title: 'text',
  description: 'text',
  'location.building': 'text',
  'location.room': 'text',
  tags: 'text'
});

// TTL index for resolved alerts (optional cleanup after 1 year)
alertSchema.index(
  { resolvedAt: 1 },
  { 
    expireAfterSeconds: 31536000, // 1 year
    partialFilterExpression: { status: AlertStatus.RESOLVED }
  }
);

// Virtual for full location string
alertSchema.virtual('fullLocation').get(function(this: IAlert) {
  const parts = [this.location.building];
  if (this.location.floor !== undefined) parts.push(`Floor ${this.location.floor}`);
  if (this.location.room) parts.push(this.location.room);
  if (this.location.zone) parts.push(`(${this.location.zone})`);
  return parts.join(', ');
});

// Virtual for age in minutes
alertSchema.virtual('ageMinutes').get(function(this: IAlert) {
  return Math.floor((Date.now() - this.createdAt.getTime()) / (1000 * 60));
});

// Virtual for is active
alertSchema.virtual('isActive').get(function(this: IAlert) {
  return this.status === AlertStatus.ACTIVE;
});

// Pre-save middleware to set priority based on severity
alertSchema.pre('save', function(next) {
  if (this.isNew || this.isModified('severity')) {
    const priorityMap = {
      [AlertSeverity.EMERGENCY]: 1,
      [AlertSeverity.CRITICAL]: 2,
      [AlertSeverity.WARNING]: 3,
      [AlertSeverity.INFO]: 4
    };
    this.priority = priorityMap[this.severity] || 3;
  }
  next();
});

// Instance method to acknowledge alert
alertSchema.methods.acknowledge = async function(userId: string, notes?: string): Promise<void> {
  if (this.status !== AlertStatus.ACTIVE) {
    throw new Error('Only active alerts can be acknowledged');
  }

  this.status = AlertStatus.ACKNOWLEDGED;
  this.assignedTo = new mongoose.Types.ObjectId(userId);
  
  this.actions.push({
    timestamp: new Date(),
    userId: new mongoose.Types.ObjectId(userId),
    action: 'acknowledged',
    notes: notes || 'Alert acknowledged'
  });

  await this.save();
};

// Instance method to resolve alert
alertSchema.methods.resolve = async function(
  userId: string, 
  notes: string, 
  rootCause?: string
): Promise<void> {
  if (this.status === AlertStatus.RESOLVED) {
    throw new Error('Alert is already resolved');
  }

  const resolvedAt = new Date();
  const timeToResolve = Math.floor((resolvedAt.getTime() - this.createdAt.getTime()) / (1000 * 60));

  this.status = AlertStatus.RESOLVED;
  this.resolution = {
    resolvedAt,
    resolvedBy: new mongoose.Types.ObjectId(userId),
    resolutionNotes: notes,
    rootCause,
    timeToResolve
  };

  this.actions.push({
    timestamp: resolvedAt,
    userId: new mongoose.Types.ObjectId(userId),
    action: 'resolved',
    notes
  });

  await this.save();
};

// Instance method to escalate alert
alertSchema.methods.escalate = async function(
  toUserId: string, 
  escalatedBy: string, 
  reason?: string
): Promise<void> {
  this.assignedTo = new mongoose.Types.ObjectId(toUserId);
  this.priority = Math.max(1, this.priority - 1); // Increase priority

  this.actions.push({
    timestamp: new Date(),
    userId: new mongoose.Types.ObjectId(escalatedBy),
    action: 'escalated',
    notes: reason || 'Alert escalated',
    metadata: { escalatedTo: toUserId }
  });

  await this.save();
};

// Instance method to suppress alert
alertSchema.methods.suppress = async function(
  userId: string, 
  reason: string, 
  duration?: number
): Promise<void> {
  this.status = AlertStatus.SUPPRESSED;
  
  this.actions.push({
    timestamp: new Date(),
    userId: new mongoose.Types.ObjectId(userId),
    action: 'suppressed',
    notes: reason,
    metadata: { suppressionDuration: duration }
  });

  await this.save();
};

// Instance method to add action
alertSchema.methods.addAction = async function(
  userId: string, 
  action: string, 
  notes?: string
): Promise<void> {
  this.actions.push({
    timestamp: new Date(),
    userId: new mongoose.Types.ObjectId(userId),
    action: action as any,
    notes
  });

  await this.save();
};

// Instance method to update notification status
alertSchema.methods.updateNotificationStatus = async function(
  channel: 'email' | 'sms' | 'push',
  success: boolean,
  details?: any
): Promise<void> {
  this.notifications[channel].sent = success;
  this.notifications[channel].sentAt = new Date();
  
  if (!success && details?.error) {
    this.notifications[channel].failureReason = details.error;
  }
  
  if (success && details?.messageId) {
    if (channel === 'email') {
      this.notifications[channel].messageId = details.messageId;
    } else {
      this.notifications[channel].messageIds = this.notifications[channel].messageIds || [];
      this.notifications[channel].messageIds.push(details.messageId);
    }
  }

  await this.save();
};

// Instance method to get time to resolve
alertSchema.methods.getTimeToResolve = function(): number | null {
  if (!this.resolution) return null;
  return this.resolution.timeToResolve || null;
};

// Instance method to check if duplicate
alertSchema.methods.isDuplicate = function(other: IAlert): boolean {
  return (
    this.siteId.toString() === other.siteId.toString() &&
    this.type === other.type &&
    this.deviceId?.toString() === other.deviceId?.toString() &&
    Math.abs(this.createdAt.getTime() - other.createdAt.getTime()) < 300000 // 5 minutes
  );
};

// Static method to find active alerts
alertSchema.statics.findActive = function(siteId?: string) {
  const query: any = { status: AlertStatus.ACTIVE };
  if (siteId) query.siteId = siteId;
  return this.find(query).sort({ priority: 1, createdAt: -1 });
};

// Static method to find alerts by severity
alertSchema.statics.findBySeverity = function(severity: AlertSeverity, siteId?: string) {
  const query: any = { severity };
  if (siteId) query.siteId = siteId;
  return this.find(query).sort({ createdAt: -1 });
};

// Static method to get alert statistics
alertSchema.statics.getStatistics = function(siteId?: string, days: number = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  const matchStage: any = { createdAt: { $gte: startDate } };
  if (siteId) matchStage.siteId = new mongoose.Types.ObjectId(siteId);

  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: {
          severity: '$severity',
          status: '$status'
        },
        count: { $sum: 1 },
        avgResolutionTime: { $avg: '$resolution.timeToResolve' }
      }
    }
  ]);
};

export const Alert = mongoose.model<IAlert>('Alert', alertSchema);
export default Alert;



