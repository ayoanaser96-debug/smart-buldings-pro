import mongoose, { Document, Schema } from 'mongoose';

/**
 * @swagger
 * components:
 *   schemas:
 *     AccessCard:
 *       type: object
 *       required:
 *         - cardId
 *         - userId
 *         - siteId
 *         - cardType
 *       properties:
 *         _id:
 *           type: string
 *           description: Access card unique identifier
 *         cardId:
 *           type: string
 *           description: Unique card identifier (RFID/NFC)
 *         userId:
 *           type: string
 *           description: User who owns this card
 *         siteId:
 *           type: string
 *           description: Site where this card is valid
 *         cardType:
 *           type: string
 *           enum: [employee, visitor, contractor, emergency, master, temporary]
 *         permissions:
 *           type: object
 *           properties:
 *             doors:
 *               type: array
 *               items:
 *                 type: string
 *               description: Accessible door device IDs
 *             zones:
 *               type: array
 *               items:
 *                 type: string
 *               description: Zone-based access
 *             timeSchedule:
 *               type: object
 *               properties:
 *                 enabled:
 *                   type: boolean
 *                 schedules:
 *                   type: array
 *                   items:
 *                     type: object
 *             validFrom:
 *               type: string
 *               format: date-time
 *             validUntil:
 *               type: string
 *               format: date-time
 *             maxUsesPerDay:
 *               type: number
 *             escortRequired:
 *               type: boolean
 *         physicalCard:
 *           type: object
 *           properties:
 *             technology:
 *               type: string
 *               enum: [RFID, NFC, magnetic_stripe, QR_code]
 *             frequency:
 *               type: string
 *             format:
 *               type: string
 *             facilityCode:
 *               type: number
 *             cardNumber:
 *               type: number
 *         status:
 *           type: string
 *           enum: [active, suspended, expired, lost, stolen, decommissioned]
 *         issuance:
 *           type: object
 *           properties:
 *             issuedBy:
 *               type: string
 *             issuedDate:
 *               type: string
 *               format: date-time
 *             reason:
 *               type: string
 *             notes:
 *               type: string
 *         usage:
 *           type: object
 *           properties:
 *             firstUsed:
 *               type: string
 *               format: date-time
 *             lastUsed:
 *               type: string
 *               format: date-time
 *             totalUses:
 *               type: number
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

// Card types
export enum CardType {
  EMPLOYEE = 'employee',
  VISITOR = 'visitor',
  CONTRACTOR = 'contractor',
  EMERGENCY = 'emergency',
  MASTER = 'master',
  TEMPORARY = 'temporary',
  SERVICE = 'service',
  DELIVERY = 'delivery'
}

// Card status
export enum CardStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  EXPIRED = 'expired',
  LOST = 'lost',
  STOLEN = 'stolen',
  DECOMMISSIONED = 'decommissioned',
  PENDING_ACTIVATION = 'pending_activation'
}

// Physical card technologies
export enum CardTechnology {
  RFID = 'RFID',
  NFC = 'NFC',
  MAGNETIC_STRIPE = 'magnetic_stripe',
  QR_CODE = 'QR_code',
  BARCODE = 'barcode',
  BIOMETRIC = 'biometric'
}

// Access schedule interface
interface AccessSchedule {
  name: string;
  days: string[]; // ['monday', 'tuesday', etc.]
  hours: {
    start: string; // HH:MM format
    end: string;   // HH:MM format
  };
  timezone: string;
}

// Time schedule configuration
interface TimeScheduleConfig {
  enabled: boolean;
  schedules: AccessSchedule[];
  exceptions: Array<{
    date: Date;
    accessLevel: 'granted' | 'denied' | 'escort_required';
    reason?: string;
  }>;
  holidaySchedule?: string; // Reference to holiday schedule
}

// Card permissions interface
interface CardPermissions {
  doors: mongoose.Types.ObjectId[]; // Accessible door device IDs
  zones: string[]; // Zone-based access control
  timeSchedule: TimeScheduleConfig;
  validFrom: Date;
  validUntil?: Date;
  maxUsesPerDay?: number;
  maxUsesPerWeek?: number;
  escortRequired: boolean;
  antiPassback: boolean; // Prevent card sharing
  dualAuthRequired: boolean; // Require second authentication
  emergencyAccess: boolean; // Allow emergency override
}

// Physical card information
interface PhysicalCardInfo {
  technology: CardTechnology;
  frequency?: string; // e.g., "125kHz", "13.56MHz"
  format?: string; // e.g., "26bit_wiegand", "34bit_wiegand"
  facilityCode?: number;
  cardNumber?: number;
  manufacturerCode?: string;
  printedNumber?: string; // Human-readable number on card
  magneticStripe?: {
    track1?: string;
    track2?: string;
    track3?: string;
  };
  qrCodeData?: string;
  biometricTemplate?: string; // Encrypted biometric data
}

// Card issuance information
interface IssuanceInfo {
  issuedBy: mongoose.Types.ObjectId;
  issuedDate: Date;
  reason: string;
  notes?: string;
  requestedBy?: mongoose.Types.ObjectId;
  approvedBy?: mongoose.Types.ObjectId;
  deliveryMethod?: 'pickup' | 'mail' | 'courier' | 'electronic';
  deliveryAddress?: string;
  cost?: number;
}

// Card usage tracking
interface UsageTracking {
  firstUsed?: Date;
  lastUsed?: Date;
  totalUses: number;
  usesToday: number;
  usesThisWeek: number;
  usesThisMonth: number;
  consecutiveFailures: number;
  lastFailureReason?: string;
  recentActivity: Array<{
    timestamp: Date;
    door: string;
    result: 'access_granted' | 'access_denied';
    reason?: string;
  }>;
}

// Interface for Access Card document
export interface IAccessCard extends Document {
  _id: mongoose.Types.ObjectId;
  cardId: string;
  userId: mongoose.Types.ObjectId;
  siteId: mongoose.Types.ObjectId;
  cardType: CardType;
  permissions: CardPermissions;
  physicalCard: PhysicalCardInfo;
  status: CardStatus;
  issuance: IssuanceInfo;
  usage: UsageTracking;
  createdAt: Date;
  updatedAt: Date;

  // Instance methods
  isValid(): boolean;
  isValidAtTime(timestamp: Date): boolean;
  hasAccessToDoor(doorId: string): boolean;
  hasAccessToZone(zone: string): boolean;
  canUseToday(): boolean;
  suspend(reason: string, suspendedBy: string): Promise<void>;
  activate(): Promise<void>;
  recordUsage(door: string, result: string, reason?: string): Promise<void>;
  renewCard(newExpiryDate: Date): Promise<void>;
  checkScheduleAccess(timestamp: Date): boolean;
}

// Access card schema
const accessCardSchema = new Schema<IAccessCard>({
  cardId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true,
    match: /^[A-Z0-9-]+$/,
    maxlength: 50
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  siteId: {
    type: Schema.Types.ObjectId,
    ref: 'Site',
    required: true,
    index: true
  },
  cardType: {
    type: String,
    enum: Object.values(CardType),
    required: true,
    index: true
  },
  permissions: {
    doors: [{
      type: Schema.Types.ObjectId,
      ref: 'Device'
    }],
    zones: [{
      type: String,
      trim: true,
      lowercase: true
    }],
    timeSchedule: {
      enabled: {
        type: Boolean,
        default: true
      },
      schedules: [{
        name: {
          type: String,
          required: true,
          trim: true
        },
        days: [{
          type: String,
          enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
          lowercase: true
        }],
        hours: {
          start: {
            type: String,
            required: true,
            match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
          },
          end: {
            type: String,
            required: true,
            match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
          }
        },
        timezone: {
          type: String,
          default: 'America/Los_Angeles'
        }
      }],
      exceptions: [{
        date: {
          type: Date,
          required: true
        },
        accessLevel: {
          type: String,
          enum: ['granted', 'denied', 'escort_required'],
          required: true
        },
        reason: String
      }],
      holidaySchedule: String
    },
    validFrom: {
      type: Date,
      required: true,
      default: Date.now
    },
    validUntil: {
      type: Date,
      index: true
    },
    maxUsesPerDay: {
      type: Number,
      min: 1,
      max: 1000
    },
    maxUsesPerWeek: {
      type: Number,
      min: 1,
      max: 7000
    },
    escortRequired: {
      type: Boolean,
      default: false
    },
    antiPassback: {
      type: Boolean,
      default: false
    },
    dualAuthRequired: {
      type: Boolean,
      default: false
    },
    emergencyAccess: {
      type: Boolean,
      default: false
    }
  },
  physicalCard: {
    technology: {
      type: String,
      enum: Object.values(CardTechnology),
      required: true
    },
    frequency: {
      type: String,
      trim: true
    },
    format: {
      type: String,
      trim: true
    },
    facilityCode: {
      type: Number,
      min: 0,
      max: 65535
    },
    cardNumber: {
      type: Number,
      min: 0,
      max: 16777215
    },
    manufacturerCode: {
      type: String,
      trim: true
    },
    printedNumber: {
      type: String,
      trim: true
    },
    magneticStripe: {
      track1: String,
      track2: String,
      track3: String
    },
    qrCodeData: {
      type: String,
      trim: true
    },
    biometricTemplate: {
      type: String,
      select: false // Never include in queries for security
    }
  },
  status: {
    type: String,
    enum: Object.values(CardStatus),
    default: CardStatus.PENDING_ACTIVATION,
    index: true
  },
  issuance: {
    issuedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    issuedDate: {
      type: Date,
      required: true,
      default: Date.now
    },
    reason: {
      type: String,
      required: true,
      trim: true
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500
    },
    requestedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    approvedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    deliveryMethod: {
      type: String,
      enum: ['pickup', 'mail', 'courier', 'electronic'],
      default: 'pickup'
    },
    deliveryAddress: {
      type: String,
      trim: true
    },
    cost: {
      type: Number,
      min: 0
    }
  },
  usage: {
    firstUsed: Date,
    lastUsed: {
      type: Date,
      index: true
    },
    totalUses: {
      type: Number,
      default: 0,
      min: 0
    },
    usesToday: {
      type: Number,
      default: 0,
      min: 0
    },
    usesThisWeek: {
      type: Number,
      default: 0,
      min: 0
    },
    usesThisMonth: {
      type: Number,
      default: 0,
      min: 0
    },
    consecutiveFailures: {
      type: Number,
      default: 0,
      min: 0
    },
    lastFailureReason: String,
    recentActivity: [{
      timestamp: {
        type: Date,
        required: true
      },
      door: {
        type: String,
        required: true
      },
      result: {
        type: String,
        enum: ['access_granted', 'access_denied'],
        required: true
      },
      reason: String
    }]
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes
accessCardSchema.index({ userId: 1, siteId: 1 });
accessCardSchema.index({ siteId: 1, status: 1 });
accessCardSchema.index({ cardType: 1, status: 1 });
accessCardSchema.index({ 'permissions.validUntil': 1, status: 1 });
accessCardSchema.index({ 'usage.lastUsed': -1 });

// Index for physical card lookups
accessCardSchema.index({ 
  'physicalCard.facilityCode': 1, 
  'physicalCard.cardNumber': 1 
});

// Text search index
accessCardSchema.index({
  cardId: 'text',
  'physicalCard.printedNumber': 'text'
});

// Virtual for card display name
accessCardSchema.virtual('displayName').get(function(this: IAccessCard) {
  return this.physicalCard.printedNumber || this.cardId;
});

// Virtual for expiry status
accessCardSchema.virtual('isExpired').get(function(this: IAccessCard) {
  return this.permissions.validUntil && this.permissions.validUntil < new Date();
});

// Virtual for days until expiry
accessCardSchema.virtual('daysUntilExpiry').get(function(this: IAccessCard) {
  if (!this.permissions.validUntil) return null;
  const now = new Date();
  const diffTime = this.permissions.validUntil.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Pre-save middleware to reset daily/weekly/monthly counters
accessCardSchema.pre('save', function(next) {
  const now = new Date();
  
  // Reset daily counter if it's a new day
  if (this.usage.lastUsed) {
    const lastUsedDate = new Date(this.usage.lastUsed);
    if (lastUsedDate.toDateString() !== now.toDateString()) {
      this.usage.usesToday = 0;
    }
    
    // Reset weekly counter if it's a new week
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    if (lastUsedDate < weekStart) {
      this.usage.usesThisWeek = 0;
    }
    
    // Reset monthly counter if it's a new month
    if (lastUsedDate.getMonth() !== now.getMonth() || 
        lastUsedDate.getFullYear() !== now.getFullYear()) {
      this.usage.usesThisMonth = 0;
    }
  }
  
  next();
});

// Instance method to check if card is valid
accessCardSchema.methods.isValid = function(): boolean {
  if (this.status !== CardStatus.ACTIVE) return false;
  
  const now = new Date();
  if (now < this.permissions.validFrom) return false;
  if (this.permissions.validUntil && now > this.permissions.validUntil) return false;
  
  return true;
};

// Instance method to check if card is valid at specific time
accessCardSchema.methods.isValidAtTime = function(timestamp: Date): boolean {
  if (this.status !== CardStatus.ACTIVE) return false;
  
  if (timestamp < this.permissions.validFrom) return false;
  if (this.permissions.validUntil && timestamp > this.permissions.validUntil) return false;
  
  return this.checkScheduleAccess(timestamp);
};

// Instance method to check door access
accessCardSchema.methods.hasAccessToDoor = function(doorId: string): boolean {
  return this.permissions.doors.some(door => door.toString() === doorId);
};

// Instance method to check zone access
accessCardSchema.methods.hasAccessToZone = function(zone: string): boolean {
  return this.permissions.zones.includes(zone.toLowerCase());
};

// Instance method to check daily usage limit
accessCardSchema.methods.canUseToday = function(): boolean {
  if (!this.permissions.maxUsesPerDay) return true;
  return this.usage.usesToday < this.permissions.maxUsesPerDay;
};

// Instance method to suspend card
accessCardSchema.methods.suspend = async function(reason: string, suspendedBy: string): Promise<void> {
  this.status = CardStatus.SUSPENDED;
  this.issuance.notes = `Suspended: ${reason} (by ${suspendedBy})`;
  await this.save();
};

// Instance method to activate card
accessCardSchema.methods.activate = async function(): Promise<void> {
  this.status = CardStatus.ACTIVE;
  if (!this.usage.firstUsed) {
    this.usage.firstUsed = new Date();
  }
  await this.save();
};

// Instance method to record card usage
accessCardSchema.methods.recordUsage = async function(
  door: string, 
  result: string, 
  reason?: string
): Promise<void> {
  const now = new Date();
  
  if (result === 'access_granted') {
    this.usage.lastUsed = now;
    this.usage.totalUses += 1;
    this.usage.usesToday += 1;
    this.usage.usesThisWeek += 1;
    this.usage.usesThisMonth += 1;
    this.usage.consecutiveFailures = 0;
    
    if (!this.usage.firstUsed) {
      this.usage.firstUsed = now;
    }
  } else {
    this.usage.consecutiveFailures += 1;
    this.usage.lastFailureReason = reason || 'Access denied';
  }
  
  // Update recent activity (keep last 10 entries)
  this.usage.recentActivity.unshift({
    timestamp: now,
    door,
    result: result as 'access_granted' | 'access_denied',
    reason
  });
  
  if (this.usage.recentActivity.length > 10) {
    this.usage.recentActivity = this.usage.recentActivity.slice(0, 10);
  }
  
  await this.save();
};

// Instance method to renew card
accessCardSchema.methods.renewCard = async function(newExpiryDate: Date): Promise<void> {
  this.permissions.validUntil = newExpiryDate;
  if (this.status === CardStatus.EXPIRED) {
    this.status = CardStatus.ACTIVE;
  }
  await this.save();
};

// Instance method to check schedule access
accessCardSchema.methods.checkScheduleAccess = function(timestamp: Date): boolean {
  if (!this.permissions.timeSchedule.enabled) return true;
  
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const dayOfWeek = dayNames[timestamp.getDay()];
  const timeString = timestamp.toTimeString().substring(0, 5); // HH:MM format
  
  // Check exceptions first
  const dateString = timestamp.toDateString();
  const exception = this.permissions.timeSchedule.exceptions.find(
    exc => exc.date.toDateString() === dateString
  );
  
  if (exception) {
    return exception.accessLevel === 'granted';
  }
  
  // Check regular schedules
  for (const schedule of this.permissions.timeSchedule.schedules) {
    if (schedule.days.includes(dayOfWeek)) {
      if (timeString >= schedule.hours.start && timeString <= schedule.hours.end) {
        return true;
      }
    }
  }
  
  return false;
};

// Static method to find expiring cards
accessCardSchema.statics.findExpiringCards = function(days: number = 30) {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);
  
  return this.find({
    status: CardStatus.ACTIVE,
    'permissions.validUntil': { $lte: futureDate, $gte: new Date() }
  })
    .populate('userId', 'profile.firstName profile.lastName email')
    .populate('siteId', 'name')
    .sort({ 'permissions.validUntil': 1 });
};

// Static method to find inactive cards
accessCardSchema.statics.findInactiveCards = function(days: number = 90) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  return this.find({
    status: CardStatus.ACTIVE,
    $or: [
      { 'usage.lastUsed': { $lt: cutoffDate } },
      { 'usage.lastUsed': { $exists: false } }
    ]
  })
    .populate('userId', 'profile.firstName profile.lastName email')
    .populate('siteId', 'name')
    .sort({ 'usage.lastUsed': 1 });
};

// Static method to get card statistics
accessCardSchema.statics.getCardStatistics = function(siteId: string) {
  return this.aggregate([
    { $match: { siteId: new mongoose.Types.ObjectId(siteId) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalUses: { $sum: '$usage.totalUses' }
      }
    }
  ]);
};

export const AccessCard = mongoose.model<IAccessCard>('AccessCard', accessCardSchema);
export default AccessCard;



