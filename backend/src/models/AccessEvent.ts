import mongoose, { Document, Schema } from 'mongoose';

/**
 * @swagger
 * components:
 *   schemas:
 *     AccessEvent:
 *       type: object
 *       required:
 *         - siteId
 *         - deviceId
 *         - eventType
 *         - timestamp
 *       properties:
 *         _id:
 *           type: string
 *           description: Access event unique identifier
 *         siteId:
 *           type: string
 *           description: Site where the access event occurred
 *         deviceId:
 *           type: string
 *           description: Access control device (card reader, door controller)
 *         eventType:
 *           type: string
 *           enum: [access_granted, access_denied, door_opened, door_closed, door_forced, alarm_triggered, card_lost, card_expired]
 *         timestamp:
 *           type: string
 *           format: date-time
 *         user:
 *           type: object
 *           properties:
 *             userId:
 *               type: string
 *             name:
 *               type: string
 *             cardId:
 *               type: string
 *             role:
 *               type: string
 *         location:
 *           type: object
 *           properties:
 *             door:
 *               type: string
 *             building:
 *               type: string
 *             floor:
 *               type: number
 *             zone:
 *               type: string
 *         authentication:
 *           type: object
 *           properties:
 *             method:
 *               type: string
 *               enum: [card_swipe, pin, biometric, mobile_app, visitor_code]
 *             attempts:
 *               type: number
 *             successful:
 *               type: boolean
 *         metadata:
 *           type: object
 *           properties:
 *             reason:
 *               type: string
 *             duration:
 *               type: number
 *               description: Door held open time in milliseconds
 *             temperature:
 *               type: number
 *             companion:
 *               type: boolean
 *               description: Tailgating detection
 *         response:
 *           type: object
 *           properties:
 *             alertGenerated:
 *               type: boolean
 *             notificationSent:
 *               type: boolean
 *             actionTaken:
 *               type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 */

// Access event types
export enum AccessEventType {
  ACCESS_GRANTED = 'access_granted',
  ACCESS_DENIED = 'access_denied',
  DOOR_OPENED = 'door_opened',
  DOOR_CLOSED = 'door_closed',
  DOOR_FORCED = 'door_forced',
  ALARM_TRIGGERED = 'alarm_triggered',
  CARD_LOST = 'card_lost',
  CARD_EXPIRED = 'card_expired',
  VISITOR_ENTRY = 'visitor_entry',
  VISITOR_EXIT = 'visitor_exit',
  EMERGENCY_ACCESS = 'emergency_access'
}

// Authentication methods
export enum AuthMethod {
  CARD_SWIPE = 'card_swipe',
  PIN = 'pin',
  BIOMETRIC = 'biometric',
  MOBILE_APP = 'mobile_app',
  VISITOR_CODE = 'visitor_code',
  MASTER_KEY = 'master_key',
  EMERGENCY_OVERRIDE = 'emergency_override'
}

// Access denial reasons
export enum DenialReason {
  INVALID_CARD = 'invalid_card',
  EXPIRED_CARD = 'expired_card',
  ACCESS_DENIED = 'access_denied',
  FORCED_ENTRY = 'forced_entry',
  OUTSIDE_SCHEDULE = 'outside_schedule',
  EXCEEDED_LIMIT = 'exceeded_limit',
  CARD_DISABLED = 'card_disabled',
  WRONG_PIN = 'wrong_pin',
  BIOMETRIC_FAILURE = 'biometric_failure'
}

// User information for access events
interface AccessUser {
  userId?: mongoose.Types.ObjectId;
  name: string;
  cardId?: string;
  role: string;
  department?: string;
  visitorId?: mongoose.Types.ObjectId;
}

// Location information
interface AccessLocation {
  door: string;
  building: string;
  floor?: number;
  zone?: string;
  coordinates?: {
    x: number;
    y: number;
  };
}

// Authentication details
interface AuthenticationInfo {
  method: AuthMethod;
  attempts: number;
  successful: boolean;
  additionalFactors?: string[];
}

// Event metadata
interface EventMetadata {
  reason?: DenialReason | string;
  duration?: number; // Door held open time in milliseconds
  temperature?: number;
  companion?: boolean; // Tailgating detection
  vehicle?: string; // License plate if applicable
  photoTaken?: boolean;
  videoRecorded?: boolean;
  deviceStatus?: string;
  firmwareVersion?: string;
}

// Response and action information
interface ResponseInfo {
  alertGenerated: boolean;
  notificationSent: boolean;
  actionTaken?: string;
  securityNotified?: boolean;
  lockdownTriggered?: boolean;
}

// Interface for Access Event document
export interface IAccessEvent extends Document {
  _id: mongoose.Types.ObjectId;
  siteId: mongoose.Types.ObjectId;
  deviceId: mongoose.Types.ObjectId;
  eventType: AccessEventType;
  timestamp: Date;
  user: AccessUser;
  location: AccessLocation;
  authentication: AuthenticationInfo;
  metadata: EventMetadata;
  response: ResponseInfo;
  createdAt: Date;

  // Instance methods
  isSecurityEvent(): boolean;
  getDuration(): number;
  generateAlert(): boolean;
  getLocationString(): string;
}

// Access event schema
const accessEventSchema = new Schema<IAccessEvent>({
  siteId: {
    type: Schema.Types.ObjectId,
    ref: 'Site',
    required: true,
    index: true
  },
  deviceId: {
    type: Schema.Types.ObjectId,
    ref: 'Device',
    required: true,
    index: true
  },
  eventType: {
    type: String,
    enum: Object.values(AccessEventType),
    required: true,
    index: true
  },
  timestamp: {
    type: Date,
    required: true,
    index: true
  },
  user: {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    cardId: {
      type: String,
      trim: true,
      index: true
    },
    role: {
      type: String,
      required: true,
      trim: true
    },
    department: {
      type: String,
      trim: true
    },
    visitorId: {
      type: Schema.Types.ObjectId,
      ref: 'Visitor'
    }
  },
  location: {
    door: {
      type: String,
      required: true,
      trim: true
    },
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
    zone: {
      type: String,
      trim: true
    },
    coordinates: {
      x: Number,
      y: Number
    }
  },
  authentication: {
    method: {
      type: String,
      enum: Object.values(AuthMethod),
      required: true
    },
    attempts: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
      default: 1
    },
    successful: {
      type: Boolean,
      required: true
    },
    additionalFactors: [{
      type: String,
      trim: true
    }]
  },
  metadata: {
    reason: {
      type: String,
      trim: true
    },
    duration: {
      type: Number,
      min: 0,
      max: 3600000 // 1 hour in milliseconds
    },
    temperature: {
      type: Number,
      min: -50,
      max: 60
    },
    companion: {
      type: Boolean,
      default: false
    },
    vehicle: {
      type: String,
      trim: true,
      uppercase: true
    },
    photoTaken: {
      type: Boolean,
      default: false
    },
    videoRecorded: {
      type: Boolean,
      default: false
    },
    deviceStatus: {
      type: String,
      trim: true
    },
    firmwareVersion: {
      type: String,
      trim: true
    }
  },
  response: {
    alertGenerated: {
      type: Boolean,
      required: true,
      default: false
    },
    notificationSent: {
      type: Boolean,
      required: true,
      default: false
    },
    actionTaken: {
      type: String,
      trim: true
    },
    securityNotified: {
      type: Boolean,
      default: false
    },
    lockdownTriggered: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: { createdAt: true, updatedAt: false },
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes for efficient queries
accessEventSchema.index({ siteId: 1, timestamp: -1 });
accessEventSchema.index({ 'user.userId': 1, timestamp: -1 });
accessEventSchema.index({ deviceId: 1, timestamp: -1 });
accessEventSchema.index({ eventType: 1, timestamp: -1 });
accessEventSchema.index({ 'user.cardId': 1, timestamp: -1 });
accessEventSchema.index({ 'location.building': 1, 'location.floor': 1, timestamp: -1 });

// Index for security events
accessEventSchema.index({ 
  eventType: 1, 
  'authentication.successful': 1, 
  'response.alertGenerated': 1,
  timestamp: -1 
});

// Text search index
accessEventSchema.index({
  'user.name': 'text',
  'user.cardId': 'text',
  'location.door': 'text',
  'location.building': 'text',
  'metadata.reason': 'text'
});

// TTL index for automatic cleanup (3 years)
accessEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: 94608000 }); // 3 years

// Virtual for event duration in seconds
accessEventSchema.virtual('durationSeconds').get(function(this: IAccessEvent) {
  return this.metadata.duration ? Math.round(this.metadata.duration / 1000) : 0;
});

// Virtual for full location description
accessEventSchema.virtual('fullLocation').get(function(this: IAccessEvent) {
  const parts = [this.location.building];
  if (this.location.floor !== undefined) parts.push(`Floor ${this.location.floor}`);
  parts.push(this.location.door);
  if (this.location.zone) parts.push(`(${this.location.zone})`);
  return parts.join(', ');
});

// Instance method to check if this is a security event
accessEventSchema.methods.isSecurityEvent = function(): boolean {
  const securityEvents = [
    AccessEventType.ACCESS_DENIED,
    AccessEventType.DOOR_FORCED,
    AccessEventType.ALARM_TRIGGERED,
    AccessEventType.CARD_LOST
  ];
  
  return securityEvents.includes(this.eventType) || 
         !this.authentication.successful ||
         this.metadata.companion === true ||
         (this.authentication.attempts > 1 && !this.authentication.successful);
};

// Instance method to get duration in minutes
accessEventSchema.methods.getDuration = function(): number {
  return this.metadata.duration ? Math.round(this.metadata.duration / 60000) : 0;
};

// Instance method to determine if alert should be generated
accessEventSchema.methods.generateAlert = function(): boolean {
  // Generate alert for security events
  if (this.isSecurityEvent()) return true;
  
  // Generate alert for long door open times (> 2 minutes)
  if (this.metadata.duration && this.metadata.duration > 120000) return true;
  
  // Generate alert for multiple failed attempts
  if (this.authentication.attempts > 2 && !this.authentication.successful) return true;
  
  // Generate alert for off-hours access (can be configured per site)
  const hour = this.timestamp.getHours();
  if ((hour < 6 || hour > 22) && this.eventType === AccessEventType.ACCESS_GRANTED) {
    return true;
  }
  
  return false;
};

// Instance method to get location string
accessEventSchema.methods.getLocationString = function(): string {
  return this.fullLocation;
};

// Static method to get access statistics
accessEventSchema.statics.getAccessStatistics = function(
  siteId: string,
  startDate: Date,
  endDate: Date
) {
  return this.aggregate([
    {
      $match: {
        siteId: new mongoose.Types.ObjectId(siteId),
        timestamp: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: '$eventType',
        count: { $sum: 1 },
        uniqueUsers: { $addToSet: '$user.userId' },
        successfulAttempts: {
          $sum: { $cond: ['$authentication.successful', 1, 0] }
        },
        failedAttempts: {
          $sum: { $cond: ['$authentication.successful', 0, 1] }
        }
      }
    },
    {
      $project: {
        eventType: '$_id',
        count: 1,
        uniqueUserCount: { $size: '$uniqueUsers' },
        successfulAttempts: 1,
        failedAttempts: 1,
        successRate: {
          $multiply: [
            { $divide: ['$successfulAttempts', '$count'] },
            100
          ]
        }
      }
    }
  ]);
};

// Static method to get security events
accessEventSchema.statics.getSecurityEvents = function(
  siteId: string,
  startDate: Date,
  endDate: Date,
  limit: number = 100
) {
  return this.find({
    siteId: new mongoose.Types.ObjectId(siteId),
    timestamp: { $gte: startDate, $lte: endDate },
    $or: [
      { eventType: { $in: [
        AccessEventType.ACCESS_DENIED,
        AccessEventType.DOOR_FORCED,
        AccessEventType.ALARM_TRIGGERED
      ]}},
      { 'authentication.successful': false },
      { 'authentication.attempts': { $gt: 1 } },
      { 'metadata.companion': true }
    ]
  })
    .populate('deviceId', 'name location')
    .populate('user.userId', 'profile.firstName profile.lastName email')
    .sort({ timestamp: -1 })
    .limit(limit);
};

// Static method to get user access history
accessEventSchema.statics.getUserAccessHistory = function(
  userId: string,
  startDate: Date,
  endDate: Date,
  limit: number = 50
) {
  return this.find({
    'user.userId': new mongoose.Types.ObjectId(userId),
    timestamp: { $gte: startDate, $lte: endDate }
  })
    .populate('deviceId', 'name location')
    .populate('siteId', 'name')
    .sort({ timestamp: -1 })
    .limit(limit);
};

// Static method to get access patterns by hour
accessEventSchema.statics.getAccessPatterns = function(
  siteId: string,
  days: number = 30
) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  return this.aggregate([
    {
      $match: {
        siteId: new mongoose.Types.ObjectId(siteId),
        timestamp: { $gte: startDate },
        eventType: AccessEventType.ACCESS_GRANTED
      }
    },
    {
      $group: {
        _id: {
          hour: { $hour: '$timestamp' },
          dayOfWeek: { $dayOfWeek: '$timestamp' }
        },
        count: { $sum: 1 },
        uniqueUsers: { $addToSet: '$user.userId' }
      }
    },
    {
      $project: {
        hour: '$_id.hour',
        dayOfWeek: '$_id.dayOfWeek',
        count: 1,
        uniqueUserCount: { $size: '$uniqueUsers' }
      }
    },
    { $sort: { dayOfWeek: 1, hour: 1 } }
  ]);
};

// Static method to detect unusual access patterns
accessEventSchema.statics.detectUnusualPatterns = function(
  siteId: string,
  lookbackDays: number = 30
) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - lookbackDays);

  return this.aggregate([
    {
      $match: {
        siteId: new mongoose.Types.ObjectId(siteId),
        timestamp: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          userId: '$user.userId',
          hour: { $hour: '$timestamp' },
          dayOfWeek: { $dayOfWeek: '$timestamp' }
        },
        count: { $sum: 1 },
        locations: { $addToSet: '$location.door' }
      }
    },
    {
      $match: {
        $or: [
          { count: { $gt: 10 } }, // High frequency access
          { 'locations.10': { $exists: true } } // Access to many locations
        ]
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id.userId',
        foreignField: '_id',
        as: 'userInfo'
      }
    },
    {
      $project: {
        userId: '$_id.userId',
        hour: '$_id.hour',
        dayOfWeek: '$_id.dayOfWeek',
        accessCount: '$count',
        locationCount: { $size: '$locations' },
        userName: { $arrayElemAt: ['$userInfo.profile.firstName', 0] },
        userEmail: { $arrayElemAt: ['$userInfo.email', 0] }
      }
    }
  ]);
};

export const AccessEvent = mongoose.model<IAccessEvent>('AccessEvent', accessEventSchema);
export default AccessEvent;



