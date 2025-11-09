import mongoose, { Document, Schema } from 'mongoose';

/**
 * @swagger
 * components:
 *   schemas:
 *     Site:
 *       type: object
 *       required:
 *         - organizationId
 *         - name
 *         - address
 *       properties:
 *         _id:
 *           type: string
 *           description: Site unique identifier
 *         organizationId:
 *           type: string
 *           description: Organization that owns this site
 *         name:
 *           type: string
 *           description: Site name
 *         description:
 *           type: string
 *           description: Site description
 *         type:
 *           type: string
 *           enum: [commercial_office, retail_mall, hotel, hospital, educational, residential, industrial, mixed_use]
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
 *         coordinates:
 *           type: object
 *           properties:
 *             lat:
 *               type: number
 *             lng:
 *               type: number
 *         buildings:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               buildingId:
 *                 type: string
 *               name:
 *                 type: string
 *               floors:
 *                 type: number
 *               totalArea:
 *                 type: number
 *               usableArea:
 *                 type: number
 *               occupancyType:
 *                 type: string
 *               yearBuilt:
 *                 type: number
 *               lastRenovated:
 *                 type: number
 *               certifications:
 *                 type: array
 *                 items:
 *                   type: string
 *         operatingHours:
 *           type: object
 *           properties:
 *             monday:
 *               type: object
 *               properties:
 *                 open:
 *                   type: string
 *                 close:
 *                   type: string
 *         contact:
 *           type: object
 *           properties:
 *             manager:
 *               type: object
 *               properties:
 *                 name:
 *                   type: string
 *                 email:
 *                   type: string
 *                 phone:
 *                   type: string
 *         utilities:
 *           type: object
 *           properties:
 *             electricity:
 *               type: object
 *               properties:
 *                 provider:
 *                   type: string
 *                 accountNumber:
 *                   type: string
 *                 meterNumbers:
 *                   type: array
 *                   items:
 *                     type: string
 *         timezone:
 *           type: string
 *         status:
 *           type: string
 *           enum: [active, inactive, maintenance, decommissioned]
 *           default: active
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

// Site types enum
export enum SiteType {
  COMMERCIAL_OFFICE = 'commercial_office',
  RETAIL_MALL = 'retail_mall',
  HOTEL = 'hotel',
  HOSPITAL = 'hospital',
  EDUCATIONAL = 'educational',
  RESIDENTIAL = 'residential',
  INDUSTRIAL = 'industrial',
  MIXED_USE = 'mixed_use'
}

// Site status enum
export enum SiteStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  MAINTENANCE = 'maintenance',
  DECOMMISSIONED = 'decommissioned'
}

// Address interface
interface SiteAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

// Coordinates interface
interface Coordinates {
  lat: number;
  lng: number;
}

// Building information interface
interface BuildingInfo {
  buildingId: mongoose.Types.ObjectId;
  name: string;
  floors: number;
  totalArea: number; // square feet
  usableArea: number;
  occupancyType: string;
  yearBuilt?: number;
  lastRenovated?: number;
  certifications: string[];
}

// Operating hours interface
interface OperatingHours {
  monday?: { open: string; close: string };
  tuesday?: { open: string; close: string };
  wednesday?: { open: string; close: string };
  thursday?: { open: string; close: string };
  friday?: { open: string; close: string };
  saturday?: { open: string; close: string };
  sunday?: { open: string; close: string };
}

// Contact information interface
interface ContactInfo {
  manager: {
    name: string;
    email: string;
    phone: string;
  };
  emergency: {
    name: string;
    phone: string;
  };
  security?: {
    company?: string;
    phone: string;
  };
}

// Utility information interface
interface UtilityInfo {
  electricity: {
    provider: string;
    accountNumber: string;
    meterNumbers: string[];
  };
  gas?: {
    provider: string;
    accountNumber: string;
  };
  water?: {
    provider: string;
    accountNumber: string;
  };
  internet?: {
    provider: string;
    accountNumber: string;
  };
}

// Interface for Site document
export interface ISite extends Document {
  _id: mongoose.Types.ObjectId;
  organizationId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  type: SiteType;
  address: SiteAddress;
  coordinates?: Coordinates;
  buildings: BuildingInfo[];
  operatingHours: OperatingHours;
  contact: ContactInfo;
  utilities: UtilityInfo;
  timezone: string;
  status: SiteStatus;
  createdAt: Date;
  updatedAt: Date;

  // Instance methods
  getTotalArea(): number;
  getUsableArea(): number;
  getBuildingCount(): number;
  isOperating(timestamp?: Date): boolean;
  getFullAddress(): string;
  addBuilding(building: Omit<BuildingInfo, 'buildingId'>): void;
  removeBuilding(buildingId: string): void;
}

// Site schema
const siteSchema = new Schema<ISite>({
  organizationId: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
    index: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  type: {
    type: String,
    enum: Object.values(SiteType),
    required: true,
    index: true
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
      trim: true,
      index: true
    },
    state: {
      type: String,
      required: true,
      trim: true,
      index: true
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
  coordinates: {
    lat: {
      type: Number,
      min: -90,
      max: 90
    },
    lng: {
      type: Number,
      min: -180,
      max: 180
    }
  },
  buildings: [{
    buildingId: {
      type: Schema.Types.ObjectId,
      default: () => new mongoose.Types.ObjectId()
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    floors: {
      type: Number,
      required: true,
      min: 1,
      max: 200
    },
    totalArea: {
      type: Number,
      required: true,
      min: 1
    },
    usableArea: {
      type: Number,
      required: true,
      min: 1
    },
    occupancyType: {
      type: String,
      required: true,
      trim: true
    },
    yearBuilt: {
      type: Number,
      min: 1800,
      max: new Date().getFullYear() + 5
    },
    lastRenovated: {
      type: Number,
      min: 1800,
      max: new Date().getFullYear()
    },
    certifications: [{
      type: String,
      trim: true
    }]
  }],
  operatingHours: {
    monday: {
      open: {
        type: String,
        match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
      },
      close: {
        type: String,
        match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
      }
    },
    tuesday: {
      open: {
        type: String,
        match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
      },
      close: {
        type: String,
        match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
      }
    },
    wednesday: {
      open: {
        type: String,
        match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
      },
      close: {
        type: String,
        match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
      }
    },
    thursday: {
      open: {
        type: String,
        match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
      },
      close: {
        type: String,
        match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
      }
    },
    friday: {
      open: {
        type: String,
        match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
      },
      close: {
        type: String,
        match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
      }
    },
    saturday: {
      open: {
        type: String,
        match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
      },
      close: {
        type: String,
        match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
      }
    },
    sunday: {
      open: {
        type: String,
        match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
      },
      close: {
        type: String,
        match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
      }
    }
  },
  contact: {
    manager: {
      name: {
        type: String,
        required: true,
        trim: true
      },
      email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        match: /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/
      },
      phone: {
        type: String,
        required: true,
        trim: true,
        match: /^\+?[\d\s\-\(\)]+$/
      }
    },
    emergency: {
      name: {
        type: String,
        required: true,
        trim: true
      },
      phone: {
        type: String,
        required: true,
        trim: true,
        match: /^\+?[\d\s\-\(\)]+$/
      }
    },
    security: {
      company: {
        type: String,
        trim: true
      },
      phone: {
        type: String,
        trim: true,
        match: /^\+?[\d\s\-\(\)]+$/
      }
    }
  },
  utilities: {
    electricity: {
      provider: {
        type: String,
        required: true,
        trim: true
      },
      accountNumber: {
        type: String,
        required: true,
        trim: true
      },
      meterNumbers: [{
        type: String,
        trim: true
      }]
    },
    gas: {
      provider: {
        type: String,
        trim: true
      },
      accountNumber: {
        type: String,
        trim: true
      }
    },
    water: {
      provider: {
        type: String,
        trim: true
      },
      accountNumber: {
        type: String,
        trim: true
      }
    },
    internet: {
      provider: {
        type: String,
        trim: true
      },
      accountNumber: {
        type: String,
        trim: true
      }
    }
  },
  timezone: {
    type: String,
    required: true,
    default: 'America/Los_Angeles'
  },
  status: {
    type: String,
    enum: Object.values(SiteStatus),
    default: SiteStatus.ACTIVE,
    index: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
siteSchema.index({ organizationId: 1, name: 1 });
siteSchema.index({ type: 1, status: 1 });
siteSchema.index({ 'address.city': 1, 'address.state': 1 });
siteSchema.index({ coordinates: '2dsphere' });

// Text search index
siteSchema.index({
  name: 'text',
  description: 'text',
  'address.street': 'text',
  'address.city': 'text',
  'buildings.name': 'text'
});

// Virtual for full address
siteSchema.virtual('fullAddress').get(function(this: ISite) {
  const { street, city, state, zipCode, country } = this.address;
  return `${street}, ${city}, ${state} ${zipCode}, ${country}`;
});

// Virtual for total area across all buildings
siteSchema.virtual('totalSiteArea').get(function(this: ISite) {
  return this.buildings.reduce((total, building) => total + building.totalArea, 0);
});

// Virtual for total usable area across all buildings
siteSchema.virtual('totalUsableArea').get(function(this: ISite) {
  return this.buildings.reduce((total, building) => total + building.usableArea, 0);
});

// Instance method to get total area
siteSchema.methods.getTotalArea = function(): number {
  return this.buildings.reduce((total, building) => total + building.totalArea, 0);
};

// Instance method to get usable area
siteSchema.methods.getUsableArea = function(): number {
  return this.buildings.reduce((total, building) => total + building.usableArea, 0);
};

// Instance method to get building count
siteSchema.methods.getBuildingCount = function(): number {
  return this.buildings.length;
};

// Instance method to check if operating
siteSchema.methods.isOperating = function(timestamp?: Date): boolean {
  const checkDate = timestamp || new Date();
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const dayName = dayNames[checkDate.getDay()] as keyof OperatingHours;
  
  const hours = this.operatingHours[dayName];
  if (!hours || !hours.open || !hours.close) return false;
  
  const currentTime = checkDate.toTimeString().substring(0, 5);
  return currentTime >= hours.open && currentTime <= hours.close;
};

// Instance method to get full address
siteSchema.methods.getFullAddress = function(): string {
  return this.fullAddress;
};

// Instance method to add building
siteSchema.methods.addBuilding = function(building: Omit<BuildingInfo, 'buildingId'>): void {
  this.buildings.push({
    ...building,
    buildingId: new mongoose.Types.ObjectId()
  } as BuildingInfo);
};

// Instance method to remove building
siteSchema.methods.removeBuilding = function(buildingId: string): void {
  this.buildings = this.buildings.filter(
    building => building.buildingId.toString() !== buildingId
  );
};

// Static method to find sites by organization
siteSchema.statics.findByOrganization = function(organizationId: string) {
  return this.find({ organizationId, status: SiteStatus.ACTIVE });
};

// Static method to find sites by type
siteSchema.statics.findByType = function(type: SiteType) {
  return this.find({ type, status: SiteStatus.ACTIVE });
};

// Static method to find sites by location
siteSchema.statics.findByLocation = function(city?: string, state?: string) {
  const query: any = { status: SiteStatus.ACTIVE };
  if (city) query['address.city'] = new RegExp(city, 'i');
  if (state) query['address.state'] = new RegExp(state, 'i');
  return this.find(query);
};

// Static method to find sites near coordinates
siteSchema.statics.findNear = function(lat: number, lng: number, maxDistanceKm: number = 50) {
  return this.find({
    coordinates: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [lng, lat]
        },
        $maxDistance: maxDistanceKm * 1000 // Convert to meters
      }
    },
    status: SiteStatus.ACTIVE
  });
};

export const Site = mongoose.model<ISite>('Site', siteSchema);
export default Site;



