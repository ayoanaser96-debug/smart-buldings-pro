import mongoose, { Document, Schema } from 'mongoose';

/**
 * @swagger
 * components:
 *   schemas:
 *     Device:
 *       type: object
 *       required:
 *         - siteId
 *         - name
 *         - deviceType
 *         - protocol
 *       properties:
 *         _id:
 *           type: string
 *           description: Device unique identifier
 *         siteId:
 *           type: string
 *           description: Site where the device is located
 *         gatewayId:
 *           type: string
 *           description: IoT gateway handling this device
 *         name:
 *           type: string
 *           description: Device display name
 *         deviceType:
 *           type: string
 *           enum: [temperature_sensor, humidity_sensor, power_meter, door_sensor, occupancy_sensor, air_quality_sensor, lighting_controller, hvac_controller]
 *         category:
 *           type: string
 *           enum: [environmental, energy, security, hvac, lighting]
 *         protocol:
 *           type: string
 *           enum: [modbus_tcp, modbus_rtu, bacnet_ip, bacnet_mstp, mqtt, http, snmp]
 *         connection:
 *           type: object
 *           properties:
 *             address:
 *               type: string
 *             port:
 *               type: number
 *             unitId:
 *               type: number
 *             interval:
 *               type: number
 *               description: Polling interval in seconds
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
 *           enum: [online, offline, error, maintenance, decommissioned]
 *           default: offline
 *         lastSeen:
 *           type: string
 *           format: date-time
 *         healthScore:
 *           type: number
 *           minimum: 0
 *           maximum: 100
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

// Device types enum
export enum DeviceType {
  TEMPERATURE_SENSOR = 'temperature_sensor',
  HUMIDITY_SENSOR = 'humidity_sensor',
  POWER_METER = 'power_meter',
  DOOR_SENSOR = 'door_sensor',
  OCCUPANCY_SENSOR = 'occupancy_sensor',
  AIR_QUALITY_SENSOR = 'air_quality_sensor',
  LIGHTING_CONTROLLER = 'lighting_controller',
  HVAC_CONTROLLER = 'hvac_controller',
  WATER_METER = 'water_meter',
  GAS_METER = 'gas_meter',
  MOTION_DETECTOR = 'motion_detector',
  SMOKE_DETECTOR = 'smoke_detector',
  CAMERA = 'camera',
  ACCESS_READER = 'access_reader'
}

// Device categories enum
export enum DeviceCategory {
  ENVIRONMENTAL = 'environmental',
  ENERGY = 'energy',
  SECURITY = 'security',
  HVAC = 'hvac',
  LIGHTING = 'lighting',
  SAFETY = 'safety'
}

// Communication protocols enum
export enum DeviceProtocol {
  MODBUS_TCP = 'modbus_tcp',
  MODBUS_RTU = 'modbus_rtu',
  BACNET_IP = 'bacnet_ip',
  BACNET_MSTP = 'bacnet_mstp',
  MQTT = 'mqtt',
  HTTP = 'http',
  SNMP = 'snmp',
  KNX = 'knx',
  ZIGBEE = 'zigbee',
  LORA = 'lora'
}

// Device status enum
export enum DeviceStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  ERROR = 'error',
  MAINTENANCE = 'maintenance',
  DECOMMISSIONED = 'decommissioned'
}

// Register configuration interface
interface RegisterConfig {
  address: number;
  type: 'holding' | 'input' | 'coil' | 'discrete';
  dataType: 'int16' | 'uint16' | 'int32' | 'uint32' | 'float32' | 'boolean';
  scale?: number;
  offset?: number;
  unit?: string;
}

// Connection configuration interface
interface ConnectionConfig {
  address: string;
  port?: number;
  unitId?: number;
  interval: number; // polling interval in seconds
  timeout?: number;
  registers?: { [key: string]: RegisterConfig };
  mqttTopic?: string;
  httpEndpoint?: string;
  snmpOid?: string;
}

// Location information interface
interface LocationInfo {
  building: string;
  floor?: number;
  room?: string;
  zone?: string;
  coordinates?: {
    x: number;
    y: number;
  };
  description?: string;
}

// Device specifications interface
interface DeviceSpecs {
  manufacturer: string;
  model: string;
  serialNumber?: string;
  firmwareVersion?: string;
  range?: {
    [parameter: string]: {
      min: number;
      max: number;
      unit: string;
    };
  };
  accuracy?: {
    [parameter: string]: number;
  };
  powerSource?: string;
  installationDate?: Date;
}

// Threshold configuration interface
interface ThresholdConfig {
  [parameter: string]: {
    min?: {
      warning?: number;
      critical?: number;
    };
    max?: {
      warning?: number;
      critical?: number;
    };
  };
}

// Maintenance information interface
interface MaintenanceInfo {
  lastCalibration?: Date;
  nextCalibration?: Date;
  calibrationInterval?: number; // days
  warrantyExpiration?: Date;
  maintenanceNotes?: string;
}

// Interface for Device document
export interface IDevice extends Document {
  _id: mongoose.Types.ObjectId;
  siteId: mongoose.Types.ObjectId;
  gatewayId?: mongoose.Types.ObjectId;
  name: string;
  deviceType: DeviceType;
  category: DeviceCategory;
  protocol: DeviceProtocol;
  connection: ConnectionConfig;
  location: LocationInfo;
  specifications: DeviceSpecs;
  thresholds: ThresholdConfig;
  maintenance: MaintenanceInfo;
  status: DeviceStatus;
  lastSeen?: Date;
  healthScore: number;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;

  // Instance methods
  updateHealthScore(): Promise<void>;
  updateStatus(status: DeviceStatus): Promise<void>;
  recordHeartbeat(): Promise<void>;
  isOnline(): boolean;
  getConnectionString(): string;
  validateThresholds(data: any): { warnings: string[]; criticals: string[] };
}

// Device schema
const deviceSchema = new Schema<IDevice>({
  siteId: {
    type: Schema.Types.ObjectId,
    ref: 'Site',
    required: true,
    index: true
  },
  gatewayId: {
    type: Schema.Types.ObjectId,
    ref: 'Gateway',
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  deviceType: {
    type: String,
    enum: Object.values(DeviceType),
    required: true,
    index: true
  },
  category: {
    type: String,
    enum: Object.values(DeviceCategory),
    required: true,
    index: true
  },
  protocol: {
    type: String,
    enum: Object.values(DeviceProtocol),
    required: true,
    index: true
  },
  connection: {
    address: {
      type: String,
      required: true,
      trim: true
    },
    port: {
      type: Number,
      min: 1,
      max: 65535
    },
    unitId: {
      type: Number,
      min: 1,
      max: 255
    },
    interval: {
      type: Number,
      required: true,
      min: 1,
      max: 3600,
      default: 60
    },
    timeout: {
      type: Number,
      min: 1000,
      max: 30000,
      default: 5000
    },
    registers: {
      type: Schema.Types.Mixed,
      default: {}
    },
    mqttTopic: {
      type: String,
      trim: true
    },
    httpEndpoint: {
      type: String,
      trim: true
    },
    snmpOid: {
      type: String,
      trim: true
    }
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
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500
    }
  },
  specifications: {
    manufacturer: {
      type: String,
      required: true,
      trim: true
    },
    model: {
      type: String,
      required: true,
      trim: true
    },
    serialNumber: {
      type: String,
      trim: true
    },
    firmwareVersion: {
      type: String,
      trim: true
    },
    range: {
      type: Schema.Types.Mixed,
      default: {}
    },
    accuracy: {
      type: Schema.Types.Mixed,
      default: {}
    },
    powerSource: {
      type: String,
      trim: true
    },
    installationDate: {
      type: Date
    }
  },
  thresholds: {
    type: Schema.Types.Mixed,
    default: {}
  },
  maintenance: {
    lastCalibration: Date,
    nextCalibration: Date,
    calibrationInterval: {
      type: Number,
      min: 1,
      max: 1825 // 5 years
    },
    warrantyExpiration: Date,
    maintenanceNotes: {
      type: String,
      trim: true,
      maxlength: 1000
    }
  },
  status: {
    type: String,
    enum: Object.values(DeviceStatus),
    default: DeviceStatus.OFFLINE,
    index: true
  },
  lastSeen: {
    type: Date,
    index: true
  },
  healthScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 100,
    index: true
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes for efficient queries
deviceSchema.index({ siteId: 1, status: 1 });
deviceSchema.index({ deviceType: 1, status: 1 });
deviceSchema.index({ gatewayId: 1, status: 1 });
deviceSchema.index({ 'location.building': 1, 'location.floor': 1 });
deviceSchema.index({ lastSeen: -1 });
deviceSchema.index({ healthScore: -1 });
deviceSchema.index({ tags: 1 });

// Text index for search functionality
deviceSchema.index({
  name: 'text',
  'specifications.manufacturer': 'text',
  'specifications.model': 'text',
  'location.building': 'text',
  'location.room': 'text',
  tags: 'text'
});

// Virtual for full location string
deviceSchema.virtual('fullLocation').get(function(this: IDevice) {
  const parts = [this.location.building];
  if (this.location.floor !== undefined) parts.push(`Floor ${this.location.floor}`);
  if (this.location.room) parts.push(this.location.room);
  if (this.location.zone) parts.push(`(${this.location.zone})`);
  return parts.join(', ');
});

// Virtual for device identifier
deviceSchema.virtual('deviceId').get(function(this: IDevice) {
  return `${this.specifications.manufacturer}-${this.specifications.model}-${this._id.toString().slice(-6)}`;
});

// Pre-save middleware to update health score based on last seen
deviceSchema.pre('save', function(next) {
  if (this.isModified('lastSeen') || this.isNew) {
    this.updateHealthScore();
  }
  next();
});

// Instance method to update health score
deviceSchema.methods.updateHealthScore = async function(): Promise<void> {
  if (!this.lastSeen) {
    this.healthScore = 0;
    return;
  }

  const now = new Date();
  const timeDiff = now.getTime() - this.lastSeen.getTime();
  const hoursOffline = timeDiff / (1000 * 60 * 60);

  // Calculate health score based on time offline
  if (hoursOffline <= 1) {
    this.healthScore = 100;
  } else if (hoursOffline <= 24) {
    this.healthScore = Math.max(50, 100 - (hoursOffline * 2));
  } else if (hoursOffline <= 168) { // 1 week
    this.healthScore = Math.max(10, 50 - (hoursOffline - 24));
  } else {
    this.healthScore = 0;
  }

  // Adjust health score based on error status
  if (this.status === DeviceStatus.ERROR) {
    this.healthScore = Math.min(this.healthScore, 25);
  } else if (this.status === DeviceStatus.MAINTENANCE) {
    this.healthScore = Math.min(this.healthScore, 75);
  } else if (this.status === DeviceStatus.DECOMMISSIONED) {
    this.healthScore = 0;
  }
};

// Instance method to update device status
deviceSchema.methods.updateStatus = async function(status: DeviceStatus): Promise<void> {
  this.status = status;
  
  if (status === DeviceStatus.ONLINE) {
    this.lastSeen = new Date();
  }
  
  await this.updateHealthScore();
  await this.save();
};

// Instance method to record device heartbeat
deviceSchema.methods.recordHeartbeat = async function(): Promise<void> {
  this.lastSeen = new Date();
  this.status = DeviceStatus.ONLINE;
  await this.updateHealthScore();
  await this.save();
};

// Instance method to check if device is online
deviceSchema.methods.isOnline = function(): boolean {
  if (!this.lastSeen) return false;
  
  const now = new Date();
  const timeDiff = now.getTime() - this.lastSeen.getTime();
  const minutesOffline = timeDiff / (1000 * 60);
  
  // Consider device offline if no heartbeat for 3x the polling interval
  const offlineThreshold = (this.connection.interval * 3) / 60; // convert to minutes
  
  return minutesOffline <= Math.max(offlineThreshold, 5); // minimum 5 minutes threshold
};

// Instance method to get connection string
deviceSchema.methods.getConnectionString = function(): string {
  const conn = this.connection;
  
  switch (this.protocol) {
    case DeviceProtocol.MODBUS_TCP:
      return `modbus://${conn.address}:${conn.port || 502}/${conn.unitId || 1}`;
    case DeviceProtocol.MODBUS_RTU:
      return `modbus-rtu://${conn.address}/${conn.unitId || 1}`;
    case DeviceProtocol.BACNET_IP:
      return `bacnet://${conn.address}:${conn.port || 47808}`;
    case DeviceProtocol.MQTT:
      return `mqtt://${conn.address}:${conn.port || 1883}/${conn.mqttTopic || ''}`;
    case DeviceProtocol.HTTP:
      return `http://${conn.address}:${conn.port || 80}${conn.httpEndpoint || ''}`;
    case DeviceProtocol.SNMP:
      return `snmp://${conn.address}:${conn.port || 161}/${conn.snmpOid || ''}`;
    default:
      return `${this.protocol}://${conn.address}`;
  }
};

// Instance method to validate thresholds
deviceSchema.methods.validateThresholds = function(data: any): { warnings: string[]; criticals: string[] } {
  const warnings: string[] = [];
  const criticals: string[] = [];

  for (const [parameter, value] of Object.entries(data)) {
    const threshold = this.thresholds[parameter];
    if (!threshold || typeof value !== 'number') continue;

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

// Static method to find devices by site and status
deviceSchema.statics.findBySiteAndStatus = function(siteId: string, status?: DeviceStatus) {
  const query: any = { siteId };
  if (status) query.status = status;
  return this.find(query);
};

// Static method to find devices needing maintenance
deviceSchema.statics.findNeedingMaintenance = function() {
  const now = new Date();
  return this.find({
    $or: [
      { 'maintenance.nextCalibration': { $lte: now } },
      { healthScore: { $lt: 50 } },
      { status: DeviceStatus.ERROR }
    ]
  });
};

// Static method to get device statistics by site
deviceSchema.statics.getStatsBySite = function(siteId: string) {
  return this.aggregate([
    { $match: { siteId: new mongoose.Types.ObjectId(siteId) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        avgHealthScore: { $avg: '$healthScore' }
      }
    }
  ]);
};

export const Device = mongoose.model<IDevice>('Device', deviceSchema);
export default Device;



