# MongoDB Database Schema Design

## Collection Overview

The Smart Building Management System uses MongoDB with the following primary collections:

1. **organizations** - Property management companies, building owners
2. **users** - System users with role-based access
3. **sites** - Building complexes and locations
4. **devices** - IoT sensors and building system endpoints
5. **telemetry_data** - Time-series sensor readings
6. **energy_readings** - Power consumption and utility data
7. **access_events** - Door access logs and security events
8. **access_cards** - Digital access credentials
9. **alerts** - System alerts and notifications
10. **maintenance_requests** - Facility maintenance workflows

## Schema Definitions

### Organizations Collection

```javascript
{
  _id: ObjectId,
  name: "ABC Property Management",
  type: "property_manager", // property_manager, building_owner, tenant_company
  businessInfo: {
    industry: "commercial_real_estate",
    size: "enterprise", // startup, small, medium, enterprise
    website: "https://abc-property.com",
    phone: "+1-555-0123",
    email: "info@abc-property.com"
  },
  address: {
    street: "456 Business Ave",
    city: "San Francisco",
    state: "CA",
    zipCode: "94105",
    country: "USA"
  },
  subscription: {
    plan: "professional", // basic, professional, enterprise
    status: "active", // active, suspended, cancelled
    maxSites: 10,
    maxDevices: 1000,
    maxUsers: 50,
    features: ["energy_analytics", "ai_optimization", "mobile_app"],
    billingCycle: "monthly",
    startDate: ISODate,
    endDate: ISODate,
    autoRenew: true
  },
  settings: {
    timezone: "America/Los_Angeles",
    currency: "USD",
    units: {
      temperature: "celsius", // celsius, fahrenheit
      area: "sqft", // sqft, sqm
      power: "kWh" // kWh, MWh
    },
    notifications: {
      email: true,
      sms: false,
      push: true
    }
  },
  createdAt: Date,
  updatedAt: Date,
  createdBy: ObjectId
}
```

### Users Collection

```javascript
{
  _id: ObjectId,
  organizationId: ObjectId,
  email: "manager@abc.com",
  password: "bcrypt_hashed_password",
  role: "site_manager", // super_admin, org_admin, site_manager, tenant, maintenance, security
  permissions: [
    "sites:read",
    "devices:read",
    "devices:write",
    "energy:read",
    "energy:write",
    "access:manage",
    "alerts:manage",
    "reports:generate"
  ],
  sites: [ObjectId], // accessible sites (empty array = access to all org sites)
  profile: {
    firstName: "John",
    lastName: "Doe",
    phone: "+1-555-0123",
    avatar: "https://cdn.example.com/avatars/john.jpg",
    jobTitle: "Facility Manager",
    department: "Operations"
  },
  preferences: {
    language: "en-US",
    timezone: "America/Los_Angeles",
    theme: "light", // light, dark, auto
    notifications: {
      email: true,
      sms: false,
      push: true,
      alertTypes: ["critical", "warning"] // critical, warning, info
    },
    dashboard: {
      defaultView: "overview",
      autoRefresh: 300 // seconds
    }
  },
  security: {
    mfaEnabled: true,
    mfaSecret: "encrypted_totp_secret",
    lastPasswordChange: Date,
    failedLoginAttempts: 0,
    accountLocked: false,
    lockoutUntil: null
  },
  status: "active", // active, inactive, suspended
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date,
  createdBy: ObjectId
}
```

### Sites Collection

```javascript
{
  _id: ObjectId,
  organizationId: ObjectId,
  name: "Downtown Office Complex",
  description: "Mixed-use commercial building with retail and office spaces",
  type: "commercial_office", // commercial_office, retail_mall, hotel, hospital, educational, residential
  address: {
    street: "123 Main St",
    city: "San Francisco",
    state: "CA",
    zipCode: "94105",
    country: "USA"
  },
  coordinates: {
    lat: 37.7749,
    lng: -122.4194
  },
  buildings: [{
    buildingId: ObjectId,
    name: "Building A",
    floors: 12,
    totalArea: 50000, // sq ft
    usableArea: 42000,
    occupancyType: "office",
    yearBuilt: 1995,
    lastRenovated: 2018,
    certifications: ["LEED Gold", "ENERGY STAR"]
  }],
  operatingHours: {
    monday: { open: "07:00", close: "19:00" },
    tuesday: { open: "07:00", close: "19:00" },
    wednesday: { open: "07:00", close: "19:00" },
    thursday: { open: "07:00", close: "19:00" },
    friday: { open: "07:00", close: "19:00" },
    saturday: { open: "09:00", close: "17:00" },
    sunday: { open: null, close: null } // closed
  },
  contact: {
    manager: {
      name: "Jane Smith",
      email: "jane.smith@abc.com",
      phone: "+1-555-0124"
    },
    emergency: {
      name: "Emergency Services",
      phone: "+1-555-911"
    }
  },
  utilities: {
    electricity: {
      provider: "PG&E",
      accountNumber: "ACC123456",
      meterNumbers: ["MTR001", "MTR002"]
    },
    gas: {
      provider: "PG&E Gas",
      accountNumber: "GAS789012"
    },
    water: {
      provider: "SF Water",
      accountNumber: "WTR345678"
    }
  },
  timezone: "America/Los_Angeles",
  status: "active", // active, inactive, maintenance
  createdAt: Date,
  updatedAt: Date
}
```

### Devices Collection

```javascript
{
  _id: ObjectId,
  siteId: ObjectId,
  gatewayId: ObjectId,
  name: "Conference Room 301 - Temperature Sensor",
  deviceType: "temperature_sensor", // temperature_sensor, humidity_sensor, power_meter, door_sensor, occupancy_sensor, air_quality_sensor
  category: "environmental", // environmental, energy, security, hvac, lighting
  protocol: "modbus_tcp", // modbus_tcp, modbus_rtu, bacnet_ip, bacnet_mstp, mqtt, http, snmp
  connection: {
    address: "192.168.1.100",
    port: 502,
    unitId: 1,
    interval: 60, // polling interval in seconds
    timeout: 5000, // connection timeout in ms
    registers: {
      temperature: { address: 40001, type: "holding", dataType: "float32" },
      humidity: { address: 40003, type: "holding", dataType: "float32" },
      status: { address: 40005, type: "holding", dataType: "uint16" }
    }
  },
  location: {
    building: "Building A",
    floor: 3,
    room: "Conference Room 301",
    zone: "East Wing",
    coordinates: { x: 10.5, y: 5.2 }, // floor plan coordinates
    description: "Wall-mounted near main window"
  },
  specifications: {
    manufacturer: "Honeywell",
    model: "T6540-A1000",
    serialNumber: "HW123456789",
    firmwareVersion: "v2.1.3",
    range: {
      temperature: { min: -40, max: 85, unit: "°C" },
      humidity: { min: 0, max: 100, unit: "%" }
    },
    accuracy: {
      temperature: 0.5, // ±0.5°C
      humidity: 2.0 // ±2%
    },
    powerSource: "24VAC", // 24VAC, 12VDC, battery, PoE
    installationDate: Date
  },
  thresholds: {
    temperature: {
      min: { warning: 18, critical: 15 },
      max: { warning: 26, critical: 30 }
    },
    humidity: {
      min: { warning: 30, critical: 20 },
      max: { warning: 70, critical: 80 }
    }
  },
  maintenance: {
    lastCalibration: Date,
    nextCalibration: Date,
    calibrationInterval: 365, // days
    warrantyExpiration: Date,
    maintenanceNotes: "Calibrated during annual service"
  },
  status: "online", // online, offline, error, maintenance, decommissioned
  lastSeen: Date,
  healthScore: 95, // 0-100 health indicator
  createdAt: Date,
  updatedAt: Date
}
```

### Telemetry Data Collection (Time-Series Optimized)

```javascript
{
  _id: ObjectId,
  deviceId: ObjectId,
  siteId: ObjectId, // for efficient site-level queries
  timestamp: Date,
  data: {
    temperature: 22.5,
    humidity: 45.2,
    co2: 420,
    pressure: 1013.25
  },
  metadata: {
    quality: "good", // good, suspect, bad, maintenance
    source: "scheduled_poll", // scheduled_poll, alarm, manual
    gatewayId: ObjectId,
    firmwareVersion: "v2.1.3"
  },
  timestamps: {
    device: Date, // when device recorded the reading
    gateway: Date, // when gateway received the reading
    cloud: Date // when cloud received the reading
  },
  processed: {
    anomalyScore: 0.05, // 0-1 scale from AI analysis
    trend: "stable", // increasing, decreasing, stable, volatile
    aggregated: false // whether this record is part of aggregations
  }
}

// Aggregated collections for performance
// telemetry_hourly - hourly aggregations
{
  _id: ObjectId,
  deviceId: ObjectId,
  siteId: ObjectId,
  hour: Date, // truncated to hour boundary
  data: {
    temperature: {
      avg: 22.3,
      min: 21.8,
      max: 22.9,
      count: 60,
      sum: 1338.0
    },
    humidity: {
      avg: 45.5,
      min: 43.2,
      max: 47.8,
      count: 60,
      sum: 2730.0
    }
  },
  createdAt: Date
}
```

### Energy Readings Collection

```javascript
{
  _id: ObjectId,
  siteId: ObjectId,
  meterId: ObjectId, // reference to device collection
  timestamp: Date,
  period: "hour", // minute, hour, day, month
  readings: {
    totalConsumption: 1250.5, // kWh
    demand: 85.2, // kW (peak demand during period)
    powerFactor: 0.92,
    voltage: {
      L1: 240.2,
      L2: 239.8,
      L3: 240.5,
      average: 240.17
    },
    current: {
      L1: 12.5,
      L2: 11.8,
      L3: 13.1,
      total: 37.4
    },
    frequency: 60.0 // Hz
  },
  cost: {
    rate: 0.12, // $/kWh
    demandCharge: 15.50, // $/kW
    totalCost: 150.06,
    currency: "USD"
  },
  quality: {
    dataCompleteness: 100, // percentage
    estimatedValues: false,
    flags: [] // power_outage, meter_error, estimated
  },
  weather: {
    temperature: 22.5, // outdoor temperature
    humidity: 60.0,
    conditions: "clear" // for correlation analysis
  },
  createdAt: Date
}
```

### Access Events Collection

```javascript
{
  _id: ObjectId,
  siteId: ObjectId,
  deviceId: ObjectId, // card reader/door controller
  eventType: "access_granted", // access_granted, access_denied, door_opened, door_closed, door_forced, alarm_triggered
  timestamp: Date,
  user: {
    userId: ObjectId,
    name: "John Doe",
    cardId: "CARD123456",
    role: "employee"
  },
  location: {
    door: "Main Entrance",
    building: "Building A",
    floor: 1,
    zone: "Reception"
  },
  authentication: {
    method: "card_swipe", // card_swipe, pin, biometric, mobile_app, visitor_code
    attempts: 1,
    successful: true
  },
  metadata: {
    reason: null, // invalid_card, expired_card, access_denied, forced_entry
    duration: 5000, // door held open time in ms
    temperature: 22.5, // environmental data
    companion: false, // tailgating detection
    vehicle: null // license plate if applicable
  },
  response: {
    alertGenerated: false,
    notificationSent: false,
    actionTaken: null // security_notified, door_locked, alarm_triggered
  },
  createdAt: Date
}
```

### Access Cards Collection

```javascript
{
  _id: ObjectId,
  cardId: "CARD123456", // unique card identifier
  userId: ObjectId,
  siteId: ObjectId,
  cardType: "employee", // employee, visitor, contractor, emergency, master
  permissions: {
    doors: [ObjectId], // accessible door device IDs
    zones: ["reception", "office_floor_3"], // zone-based access
    timeSchedule: {
      enabled: true,
      schedules: [{
        name: "Business Hours",
        days: ["monday", "tuesday", "wednesday", "thursday", "friday"],
        hours: { start: "08:00", end: "18:00" },
        timezone: "America/Los_Angeles"
      }],
      exceptions: [{ // holidays, special events
        date: "2024-12-25",
        accessLevel: "denied"
      }]
    },
    validFrom: Date,
    validUntil: Date,
    maxUsesPerDay: null, // null = unlimited
    escort_required: false
  },
  physicalCard: {
    technology: "RFID", // RFID, NFC, magnetic_stripe
    frequency: "125kHz", // 125kHz, 13.56MHz
    format: "26bit_wiegand",
    facilityCode: 123,
    cardNumber: 456789
  },
  status: "active", // active, suspended, expired, lost, stolen
  issuance: {
    issuedBy: ObjectId,
    issuedDate: Date,
    reason: "new_employee",
    notes: "Temporary card for contractor work"
  },
  usage: {
    firstUsed: Date,
    lastUsed: Date,
    totalUses: 1247,
    recentActivity: [{
      timestamp: Date,
      door: "Main Entrance",
      result: "access_granted"
    }]
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Alerts Collection

```javascript
{
  _id: ObjectId,
  siteId: ObjectId,
  deviceId: ObjectId, // optional, if device-specific
  type: "threshold_exceeded", // threshold_exceeded, device_offline, unauthorized_access, energy_spike, maintenance_due
  severity: "warning", // info, warning, critical, emergency
  category: "environmental", // environmental, energy, security, maintenance, system
  title: "Conference Room Temperature High",
  description: "Temperature in Conference Room 301 has exceeded the warning threshold of 26°C",
  details: {
    currentValue: 28.5,
    threshold: 26.0,
    unit: "°C",
    duration: 900, // seconds above threshold
    trend: "increasing"
  },
  location: {
    building: "Building A",
    floor: 3,
    room: "Conference Room 301",
    zone: "East Wing"
  },
  status: "active", // active, acknowledged, resolved, suppressed
  priority: 3, // 1=highest, 5=lowest
  assignedTo: ObjectId, // user responsible for resolution
  notifications: {
    email: {
      sent: true,
      recipients: ["manager@abc.com"],
      sentAt: Date
    },
    sms: {
      sent: false,
      reason: "user_preference_disabled"
    },
    push: {
      sent: true,
      devices: ["device_token_123"],
      sentAt: Date
    }
  },
  actions: [{
    timestamp: Date,
    userId: ObjectId,
    action: "acknowledged",
    notes: "Investigating HVAC system"
  }],
  resolution: {
    resolvedAt: Date,
    resolvedBy: ObjectId,
    resolutionNotes: "HVAC filter replaced, system normalized",
    rootCause: "clogged_air_filter"
  },
  recurrence: {
    isRecurring: false,
    previousOccurrences: 3,
    pattern: "daily_afternoon" // pattern analysis
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Maintenance Requests Collection

```javascript
{
  _id: ObjectId,
  siteId: ObjectId,
  requestedBy: ObjectId,
  assignedTo: ObjectId,
  title: "HVAC System Maintenance - Building A Floor 3",
  description: "Regular quarterly maintenance for HVAC system serving floors 3-4",
  category: "hvac", // hvac, electrical, plumbing, security, cleaning, landscaping
  priority: "medium", // low, medium, high, urgent
  type: "preventive", // corrective, preventive, emergency, inspection
  location: {
    building: "Building A",
    floors: [3, 4],
    rooms: ["Mechanical Room 3A"],
    area: "HVAC Equipment Room"
  },
  relatedDevices: [ObjectId], // affected devices
  relatedAlerts: [ObjectId], // alerts that triggered this request
  schedule: {
    requestedDate: Date,
    scheduledDate: Date,
    estimatedDuration: 4, // hours
    preferredTimeSlot: "after_hours",
    recurring: {
      enabled: true,
      frequency: "quarterly",
      nextDue: Date
    }
  },
  status: "scheduled", // requested, approved, scheduled, in_progress, completed, cancelled
  workflow: [{
    timestamp: Date,
    userId: ObjectId,
    status: "requested",
    notes: "Quarterly maintenance due",
    attachments: []
  }],
  resources: {
    estimatedCost: 850.00,
    actualCost: null,
    currency: "USD",
    materials: [{
      item: "HVAC Filter",
      quantity: 4,
      unitCost: 25.00
    }],
    laborHours: {
      estimated: 4,
      actual: null
    },
    contractor: {
      company: "HVAC Experts Inc",
      contact: "John Smith",
      phone: "+1-555-0123"
    }
  },
  completion: {
    completedAt: Date,
    completedBy: ObjectId,
    workPerformed: "Replaced filters, cleaned coils, checked refrigerant levels",
    findings: "All systems operating normally",
    recommendations: "Monitor filter condition monthly",
    attachments: ["before_photo.jpg", "after_photo.jpg", "inspection_report.pdf"],
    warranty: {
      covered: true,
      expirationDate: Date
    }
  },
  createdAt: Date,
  updatedAt: Date
}
```

## Indexing Strategy

### Critical Indexes for Performance

```javascript
// Users collection
db.users.createIndex({ "organizationId": 1, "email": 1 }, { unique: true })
db.users.createIndex({ "organizationId": 1, "role": 1 })
db.users.createIndex({ "sites": 1 })

// Devices collection
db.devices.createIndex({ "siteId": 1, "status": 1 })
db.devices.createIndex({ "deviceType": 1, "status": 1 })
db.devices.createIndex({ "gatewayId": 1 })

// Telemetry data (time-series optimization)
db.telemetry_data.createIndex({ "deviceId": 1, "timestamp": -1 })
db.telemetry_data.createIndex({ "siteId": 1, "timestamp": -1 })
db.telemetry_data.createIndex({ "timestamp": -1 }, { expireAfterSeconds: 7776000 }) // 90 days TTL

// Energy readings
db.energy_readings.createIndex({ "siteId": 1, "timestamp": -1 })
db.energy_readings.createIndex({ "meterId": 1, "period": 1, "timestamp": -1 })

// Access events
db.access_events.createIndex({ "siteId": 1, "timestamp": -1 })
db.access_events.createIndex({ "userId": 1, "timestamp": -1 })
db.access_events.createIndex({ "deviceId": 1, "timestamp": -1 })

// Alerts
db.alerts.createIndex({ "siteId": 1, "status": 1, "createdAt": -1 })
db.alerts.createIndex({ "severity": 1, "status": 1 })
db.alerts.createIndex({ "assignedTo": 1, "status": 1 })
```

## Data Retention Policies

- **Raw telemetry data**: 90 days (with TTL index)
- **Hourly aggregated data**: 2 years
- **Daily aggregated data**: 5 years
- **Monthly aggregated data**: Permanent
- **Access events**: 3 years (compliance requirement)
- **Energy readings**: 7 years (utility billing)
- **Alerts**: 1 year active, archive after resolution
- **Maintenance records**: Permanent (asset history)

This schema design provides optimal performance for time-series data while maintaining referential integrity and supporting complex queries across the Smart Building Management System.



