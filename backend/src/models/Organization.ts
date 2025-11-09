import mongoose, { Document, Schema } from 'mongoose';

/**
 * @swagger
 * components:
 *   schemas:
 *     Organization:
 *       type: object
 *       required:
 *         - name
 *         - type
 *       properties:
 *         _id:
 *           type: string
 *           description: Organization unique identifier
 *         name:
 *           type: string
 *           description: Organization name
 *         type:
 *           type: string
 *           enum: [property_manager, building_owner, tenant_company, enterprise]
 *         businessInfo:
 *           type: object
 *           properties:
 *             industry:
 *               type: string
 *             size:
 *               type: string
 *               enum: [startup, small, medium, enterprise]
 *             website:
 *               type: string
 *             phone:
 *               type: string
 *             email:
 *               type: string
 *         address:
 *           type: object
 *           properties:
 *             street:
 *               type: string
 *             city:
 *               type: string
 *             state:
 *               type: string
 *             zipCode:
 *               type: string
 *             country:
 *               type: string
 *         subscription:
 *           type: object
 *           properties:
 *             plan:
 *               type: string
 *               enum: [basic, professional, enterprise]
 *             status:
 *               type: string
 *               enum: [active, suspended, cancelled]
 *             maxSites:
 *               type: number
 *             maxDevices:
 *               type: number
 *             maxUsers:
 *               type: number
 *         settings:
 *           type: object
 *           properties:
 *             timezone:
 *               type: string
 *             currency:
 *               type: string
 *             units:
 *               type: object
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

// Organization types
export enum OrganizationType {
  PROPERTY_MANAGER = 'property_manager',
  BUILDING_OWNER = 'building_owner',
  TENANT_COMPANY = 'tenant_company',
  ENTERPRISE = 'enterprise'
}

// Business sizes
export enum BusinessSize {
  STARTUP = 'startup',
  SMALL = 'small',
  MEDIUM = 'medium',
  ENTERPRISE = 'enterprise'
}

// Subscription plans
export enum SubscriptionPlan {
  BASIC = 'basic',
  PROFESSIONAL = 'professional',
  ENTERPRISE = 'enterprise'
}

// Subscription status
export enum SubscriptionStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  CANCELLED = 'cancelled'
}

// Business information interface
interface BusinessInfo {
  industry: string;
  size: BusinessSize;
  website?: string;
  phone?: string;
  email?: string;
  taxId?: string;
  registrationNumber?: string;
}

// Address interface
interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

// Subscription interface
interface Subscription {
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  maxSites: number;
  maxDevices: number;
  maxUsers: number;
  features: string[];
  billingCycle: 'monthly' | 'annually';
  startDate: Date;
  endDate?: Date;
  autoRenew: boolean;
  paymentMethod?: string;
}

// Organization settings interface
interface OrganizationSettings {
  timezone: string;
  currency: string;
  units: {
    temperature: 'celsius' | 'fahrenheit';
    area: 'sqft' | 'sqm';
    power: 'kWh' | 'MWh';
  };
  notifications: {
    email: boolean;
    sms: boolean;
    push: boolean;
  };
  security: {
    passwordPolicy: {
      minLength: number;
      requireUppercase: boolean;
      requireNumbers: boolean;
      requireSymbols: boolean;
      expirationDays?: number;
    };
    sessionTimeout: number; // minutes
    mfaRequired: boolean;
  };
}

// Interface for Organization document
export interface IOrganization extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  type: OrganizationType;
  businessInfo: BusinessInfo;
  address: Address;
  subscription: Subscription;
  settings: OrganizationSettings;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: mongoose.Types.ObjectId;

  // Instance methods
  isSubscriptionActive(): boolean;
  canAddSite(): boolean;
  canAddDevice(): boolean;
  canAddUser(): boolean;
  getRemainingLimits(): { sites: number; devices: number; users: number };
  upgradeSubscription(newPlan: SubscriptionPlan): Promise<void>;
}

// Organization schema
const organizationSchema = new Schema<IOrganization>({
  name: {
    type: String,
    required: true,
    trim: true,
    maxLength: 100,
    index: true
  },
  type: {
    type: String,
    enum: Object.values(OrganizationType),
    required: true,
    index: true
  },
  businessInfo: {
    industry: {
      type: String,
      required: true,
      trim: true
    },
    size: {
      type: String,
      enum: Object.values(BusinessSize),
      required: true
    },
    website: {
      type: String,
      trim: true,
      match: /^https?:\/\/.+/
    },
    phone: {
      type: String,
      trim: true,
      match: /^\+?[\d\s\-\(\)]+$/
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/
    },
    taxId: {
      type: String,
      trim: true
    },
    registrationNumber: {
      type: String,
      trim: true
    }
  },
  address: {
    street: {
      type: String,
      required: true,
      trim: true
    },
    city: {
      type: String,
      required: true,
      trim: true
    },
    state: {
      type: String,
      required: true,
      trim: true
    },
    zipCode: {
      type: String,
      required: true,
      trim: true
    },
    country: {
      type: String,
      required: true,
      trim: true,
      default: 'USA'
    }
  },
  subscription: {
    plan: {
      type: String,
      enum: Object.values(SubscriptionPlan),
      required: true,
      default: SubscriptionPlan.BASIC
    },
    status: {
      type: String,
      enum: Object.values(SubscriptionStatus),
      required: true,
      default: SubscriptionStatus.ACTIVE
    },
    maxSites: {
      type: Number,
      required: true,
      min: 1,
      default: 1
    },
    maxDevices: {
      type: Number,
      required: true,
      min: 1,
      default: 50
    },
    maxUsers: {
      type: Number,
      required: true,
      min: 1,
      default: 5
    },
    features: [{
      type: String,
      trim: true
    }],
    billingCycle: {
      type: String,
      enum: ['monthly', 'annually'],
      default: 'monthly'
    },
    startDate: {
      type: Date,
      required: true,
      default: Date.now
    },
    endDate: Date,
    autoRenew: {
      type: Boolean,
      default: true
    },
    paymentMethod: {
      type: String,
      trim: true
    }
  },
  settings: {
    timezone: {
      type: String,
      required: true,
      default: 'America/Los_Angeles'
    },
    currency: {
      type: String,
      required: true,
      default: 'USD',
      uppercase: true,
      match: /^[A-Z]{3}$/
    },
    units: {
      temperature: {
        type: String,
        enum: ['celsius', 'fahrenheit'],
        default: 'celsius'
      },
      area: {
        type: String,
        enum: ['sqft', 'sqm'],
        default: 'sqft'
      },
      power: {
        type: String,
        enum: ['kWh', 'MWh'],
        default: 'kWh'
      }
    },
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      sms: {
        type: Boolean,
        default: false
      },
      push: {
        type: Boolean,
        default: true
      }
    },
    security: {
      passwordPolicy: {
        minLength: {
          type: Number,
          default: 8,
          min: 6,
          max: 128
        },
        requireUppercase: {
          type: Boolean,
          default: true
        },
        requireNumbers: {
          type: Boolean,
          default: true
        },
        requireSymbols: {
          type: Boolean,
          default: true
        },
        expirationDays: {
          type: Number,
          min: 30,
          max: 365
        }
      },
      sessionTimeout: {
        type: Number,
        default: 480, // 8 hours in minutes
        min: 30,
        max: 1440
      },
      mfaRequired: {
        type: Boolean,
        default: false
      }
    }
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
organizationSchema.index({ name: 1 });
organizationSchema.index({ type: 1 });
organizationSchema.index({ 'subscription.plan': 1, 'subscription.status': 1 });
organizationSchema.index({ createdAt: -1 });

// Text search index
organizationSchema.index({
  name: 'text',
  'businessInfo.industry': 'text',
  'address.city': 'text',
  'address.state': 'text'
});

// Virtual for full address
organizationSchema.virtual('fullAddress').get(function(this: IOrganization) {
  const { street, city, state, zipCode, country } = this.address;
  return `${street}, ${city}, ${state} ${zipCode}, ${country}`;
});

// Instance method to check if subscription is active
organizationSchema.methods.isSubscriptionActive = function(): boolean {
  if (this.subscription.status !== SubscriptionStatus.ACTIVE) return false;
  if (this.subscription.endDate && this.subscription.endDate < new Date()) return false;
  return true;
};

// Instance method to check if can add site
organizationSchema.methods.canAddSite = async function(): Promise<boolean> {
  if (!this.isSubscriptionActive()) return false;
  
  const Site = mongoose.model('Site');
  const currentSiteCount = await Site.countDocuments({ organizationId: this._id });
  
  return currentSiteCount < this.subscription.maxSites;
};

// Instance method to check if can add device
organizationSchema.methods.canAddDevice = async function(): Promise<boolean> {
  if (!this.isSubscriptionActive()) return false;
  
  const Device = mongoose.model('Device');
  const currentDeviceCount = await Device.countDocuments({
    siteId: { $in: await this.getSiteIds() }
  });
  
  return currentDeviceCount < this.subscription.maxDevices;
};

// Instance method to check if can add user
organizationSchema.methods.canAddUser = async function(): Promise<boolean> {
  if (!this.isSubscriptionActive()) return false;
  
  const User = mongoose.model('User');
  const currentUserCount = await User.countDocuments({ organizationId: this._id });
  
  return currentUserCount < this.subscription.maxUsers;
};

// Instance method to get remaining limits
organizationSchema.methods.getRemainingLimits = async function(): Promise<{ sites: number; devices: number; users: number }> {
  const Site = mongoose.model('Site');
  const Device = mongoose.model('Device');
  const User = mongoose.model('User');
  
  const [currentSiteCount, currentDeviceCount, currentUserCount] = await Promise.all([
    Site.countDocuments({ organizationId: this._id }),
    Device.countDocuments({
      siteId: { $in: await this.getSiteIds() }
    }),
    User.countDocuments({ organizationId: this._id })
  ]);
  
  return {
    sites: Math.max(0, this.subscription.maxSites - currentSiteCount),
    devices: Math.max(0, this.subscription.maxDevices - currentDeviceCount),
    users: Math.max(0, this.subscription.maxUsers - currentUserCount)
  };
};

// Helper method to get site IDs
organizationSchema.methods.getSiteIds = async function(): Promise<mongoose.Types.ObjectId[]> {
  const Site = mongoose.model('Site');
  const sites = await Site.find({ organizationId: this._id }, '_id');
  return sites.map(site => site._id);
};

// Instance method to upgrade subscription
organizationSchema.methods.upgradeSubscription = async function(newPlan: SubscriptionPlan): Promise<void> {
  const planLimits = {
    [SubscriptionPlan.BASIC]: { sites: 1, devices: 50, users: 5 },
    [SubscriptionPlan.PROFESSIONAL]: { sites: 10, devices: 500, users: 25 },
    [SubscriptionPlan.ENTERPRISE]: { sites: 100, devices: 5000, users: 100 }
  };
  
  const limits = planLimits[newPlan];
  
  this.subscription.plan = newPlan;
  this.subscription.maxSites = limits.sites;
  this.subscription.maxDevices = limits.devices;
  this.subscription.maxUsers = limits.users;
  
  await this.save();
};

// Static method to get organizations by plan
organizationSchema.statics.findByPlan = function(plan: SubscriptionPlan) {
  return this.find({ 'subscription.plan': plan, 'subscription.status': SubscriptionStatus.ACTIVE });
};

// Static method to get expiring subscriptions
organizationSchema.statics.findExpiringSubscriptions = function(days: number = 30) {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);
  
  return this.find({
    'subscription.status': SubscriptionStatus.ACTIVE,
    'subscription.endDate': { $lte: futureDate, $gte: new Date() }
  });
};

export const Organization = mongoose.model<IOrganization>('Organization', organizationSchema);
export default Organization;



