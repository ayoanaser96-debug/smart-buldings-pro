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

---

## 🧠 Advanced Smart Features Database Schema

### 🌐 Smart Zoning Collection: `smartZones`

```javascript
{
  "_id": ObjectId("..."),
  "buildingId": ObjectId("..."),
  "zoneId": "ZONE_001",
  "zoneName": "North Wing - Floor 2",
  "zoneType": "office", // "office", "meeting_room", "common_area", "storage", "technical"
  "floor": 2,
  "coordinates": {
    "x1": 0, "y1": 0, "x2": 100, "y2": 50 // Zone boundaries
  },
  "devices": [
    {
      "deviceId": ObjectId("..."),
      "deviceType": "lighting", // "lighting", "hvac", "security", "sensors"
      "controllable": true,
      "powerConsumption": 150 // watts
    }
  ],
  "occupancyStatus": {
    "isOccupied": false,
    "occupantCount": 0,
    "lastOccupiedAt": new Date(),
    "expectedOccupancyPattern": [
      { "hour": 9, "probability": 0.8 },
      { "hour": 17, "probability": 0.2 }
    ]
  },
  "powerMode": {
    "currentMode": "low_power", // "normal", "low_power", "eco", "standby", "off"
    "autoSwitchEnabled": true,
    "powerReduction": 0.7, // 70% power reduction
    "scheduledMode": {
      "weekday": { "start": "08:00", "end": "18:00", "mode": "normal" },
      "weekend": { "start": "10:00", "end": "16:00", "mode": "eco" }
    }
  },
  "energyMetrics": {
    "baselineConsumption": 500, // watts during normal operation
    "currentConsumption": 150,   // watts in current mode
    "dailySavings": 2.8,         // kWh saved today
    "monthlySavings": 84.6,      // kWh saved this month
    "efficiency": 0.85           // efficiency score
  },
  "automationRules": [
    {
      "ruleId": "AUTO_001",
      "trigger": "no_occupancy_15min",
      "action": "switch_to_low_power",
      "enabled": true
    }
  ],
  "createdAt": new Date(),
  "updatedAt": new Date()
}
```

### 🔧 Predictive Maintenance Collection: `predictiveMaintenance`

```javascript
{
  "_id": ObjectId("..."),
  "buildingId": ObjectId("..."),
  "equipmentId": ObjectId("..."),
  "equipmentType": "elevator", // "elevator", "hvac", "pump", "generator", "lighting"
  "equipmentName": "Main Elevator A",
  "location": {
    "floor": 1,
    "room": "Elevator Shaft A",
    "coordinates": { "x": 50, "y": 25 }
  },
  "healthStatus": {
    "overall": "good", // "excellent", "good", "fair", "poor", "critical"
    "score": 0.85,     // 0-1 scale
    "trend": "stable", // "improving", "stable", "declining"
    "lastAssessment": new Date()
  },
  "sensorReadings": [
    {
      "sensorType": "vibration",
      "currentValue": 2.3,
      "normalRange": { "min": 0.5, "max": 3.0 },
      "unit": "mm/s",
      "status": "normal", // "normal", "warning", "critical"
      "timestamp": new Date()
    },
    {
      "sensorType": "temperature",
      "currentValue": 45.2,
      "normalRange": { "min": 20, "max": 60 },
      "unit": "°C",
      "status": "normal",
      "timestamp": new Date()
    },
    {
      "sensorType": "current",
      "currentValue": 12.8,
      "normalRange": { "min": 8.0, "max": 15.0 },
      "unit": "A",
      "status": "normal",
      "timestamp": new Date()
    }
  ],
  "predictions": {
    "nextMaintenanceDate": new Date("2024-03-15"),
    "failureRisk": {
      "level": "low", // "low", "medium", "high", "critical"
      "probability": 0.15, // 15% chance of failure in next 30 days
      "timeframe": "30_days"
    },
    "recommendedActions": [
      {
        "action": "lubricate_cables",
        "priority": "medium",
        "estimatedCost": 200,
        "scheduledDate": new Date("2024-02-20")
      }
    ],
    "performanceTrend": {
      "efficiency": { "current": 0.92, "trend": "stable" },
      "reliability": { "current": 0.98, "trend": "declining" }
    }
  },
  "maintenanceHistory": [
    {
      "date": new Date("2024-01-15"),
      "type": "preventive",
      "description": "Monthly inspection and lubrication",
      "cost": 150,
      "technician": "John Smith",
      "nextDue": new Date("2024-02-15")
    }
  ],
  "alerts": [
    {
      "alertId": "ALERT_001",
      "type": "anomaly_detected",
      "severity": "medium",
      "message": "Vibration levels slightly elevated",
      "triggeredAt": new Date(),
      "acknowledged": false
    }
  ],
  "createdAt": new Date(),
  "updatedAt": new Date()
}
```

### 👥 Occupancy-Based Automation Collection: `occupancyAutomation`

```javascript
{
  "_id": ObjectId("..."),
  "buildingId": ObjectId("..."),
  "roomId": ObjectId("..."),
  "roomName": "Conference Room B",
  "roomType": "meeting_room", // "office", "meeting_room", "lobby", "corridor", "restroom"
  "detectionMethods": [
    {
      "type": "camera", // "camera", "ble_beacon", "pir_sensor", "door_sensor", "wifi"
      "deviceId": "CAM_001",
      "location": { "x": 25, "y": 10, "height": 3 },
      "accuracy": 0.95,
      "privacy": {
        "anonymized": true,
        "dataRetention": "24_hours"
      }
    },
    {
      "type": "ble_beacon",
      "deviceId": "BLE_001",
      "range": 10, // meters
      "accuracy": 0.85
    }
  ],
  "occupancyData": {
    "currentOccupancy": {
      "isOccupied": true,
      "occupantCount": 4,
      "detectedAt": new Date(),
      "confidence": 0.92
    },
    "occupancyPattern": [
      {
        "dayOfWeek": "monday",
        "hourlyPattern": [
          { "hour": 9, "avgOccupancy": 0.3, "peakOccupancy": 0.8 },
          { "hour": 14, "avgOccupancy": 0.7, "peakOccupancy": 1.0 }
        ]
      }
    ],
    "dwellTime": {
      "average": 45, // minutes
      "current": 25,  // minutes since first detected
      "predicted": 60 // predicted total stay
    }
  },
  "automationRules": [
    {
      "ruleId": "LIGHT_AUTO_001",
      "name": "Smart Lighting Control",
      "trigger": {
        "event": "occupancy_detected",
        "conditions": [
          { "parameter": "occupantCount", "operator": ">", "value": 0 },
          { "parameter": "lightLevel", "operator": "<", "value": 300 }
        ]
      },
      "actions": [
        {
          "type": "lighting_control",
          "deviceIds": ["LIGHT_001", "LIGHT_002"],
          "parameters": { "brightness": 80, "colorTemp": 4000 }
        }
      ],
      "enabled": true,
      "priority": 1
    },
    {
      "ruleId": "HVAC_AUTO_001",
      "name": "Adaptive Climate Control",
      "trigger": {
        "event": "occupancy_change",
        "conditions": [
          { "parameter": "dwellTime", "operator": ">", "value": 10 }
        ]
      },
      "actions": [
        {
          "type": "hvac_control",
          "deviceIds": ["HVAC_ZONE_B"],
          "parameters": {
            "temperature": 22,
            "mode": "auto",
            "fanSpeed": "auto"
          }
        }
      ],
      "enabled": true,
      "priority": 2
    }
  ],
  "energyImpact": {
    "baselineConsumption": 800, // watts without automation
    "currentConsumption": 480,  // watts with automation
    "dailySavings": 7.68,       // kWh saved today
    "automationEfficiency": 0.4 // 40% energy reduction
  },
  "privacySettings": {
    "dataAnonymization": true,
    "faceRecognition": false,
    "dataRetention": "7_days",
    "consentRequired": true,
    "gdprCompliant": true
  },
  "analytics": {
    "utilization": {
      "daily": 0.65,   // 65% of operating hours occupied
      "weekly": 0.72,  // 72% weekly utilization
      "monthly": 0.68  // 68% monthly utilization
    },
    "peakUsage": {
      "time": "14:00",
      "occupancy": 8,
      "frequency": 0.8 // 80% of days
    }
  },
  "createdAt": new Date(),
  "updatedAt": new Date()
}
```

### 🔄 Smart Automation Events Collection: `automationEvents`

```javascript
{
  "_id": ObjectId("..."),
  "buildingId": ObjectId("..."),
  "eventType": "zone_power_mode_change", // Event types for all smart features
  "sourceSystem": "smart_zoning", // "smart_zoning", "predictive_maintenance", "occupancy_automation"
  "sourceId": ObjectId("..."), // Reference to the triggering entity
  "eventData": {
    "zoneId": "ZONE_001",
    "oldPowerMode": "normal",
    "newPowerMode": "low_power",
    "trigger": "no_occupancy_15min",
    "energySavings": 350 // watts
  },
  "automationChain": [ // Cascading automation events
    {
      "system": "lighting",
      "action": "dim_to_30_percent",
      "result": "success"
    },
    {
      "system": "hvac",
      "action": "reduce_to_eco_mode",
      "result": "success"
    }
  ],
  "impactMetrics": {
    "energySaved": 350,    // watts
    "costSaved": 0.042,    // dollars per hour
    "co2Reduced": 0.175    // kg CO2
  },
  "timestamp": new Date(),
  "processed": true
}
```

### 📊 Smart Analytics Summary Collection: `smartAnalytics`

```javascript
{
  "_id": ObjectId("..."),
  "buildingId": ObjectId("..."),
  "date": new Date("2024-02-01"),
  "period": "daily", // "hourly", "daily", "weekly", "monthly"
  "smartZoning": {
    "totalZones": 15,
    "activeZones": 8,
    "lowPowerZones": 7,
    "energySaved": 45.2,     // kWh
    "costSaved": 6.78,       // dollars
    "efficiency": 0.78       // 78% efficiency improvement
  },
  "predictiveMaintenance": {
    "equipmentMonitored": 25,
    "alertsGenerated": 3,
    "predictionsAccurate": 0.92, // 92% accuracy
    "maintenanceCostSaved": 1200, // dollars
    "downtimePrevented": 4.5      // hours
  },
  "occupancyAutomation": {
    "roomsAutomated": 42,
    "occupancyAccuracy": 0.94,   // 94% detection accuracy
    "energySaved": 28.6,         // kWh
    "userSatisfaction": 0.89,    // 89% satisfaction score
    "responseTime": 1.2          // seconds average response
  },
  "overallImpact": {
    "totalEnergySaved": 73.8,    // kWh
    "totalCostSaved": 11.07,     // dollars
    "co2Reduction": 36.9,        // kg CO2
    "roi": 2.3,                  // Return on investment ratio
    "sustainabilityScore": 0.85  // 85% sustainability improvement
  },
  "createdAt": new Date()
}
```

### 🔧 Index Recommendations for Optimal Performance

```javascript
// Smart Zoning Indexes
db.smartZones.createIndex({ "buildingId": 1, "zoneId": 1 })
db.smartZones.createIndex({ "occupancyStatus.isOccupied": 1, "powerMode.currentMode": 1 })
db.smartZones.createIndex({ "updatedAt": -1 })

// Predictive Maintenance Indexes
db.predictiveMaintenance.createIndex({ "buildingId": 1, "equipmentId": 1 })
db.predictiveMaintenance.createIndex({ "healthStatus.overall": 1, "predictions.failureRisk.level": 1 })
db.predictiveMaintenance.createIndex({ "predictions.nextMaintenanceDate": 1 })

// Occupancy Automation Indexes
db.occupancyAutomation.createIndex({ "buildingId": 1, "roomId": 1 })
db.occupancyAutomation.createIndex({ "occupancyData.currentOccupancy.isOccupied": 1 })
db.occupancyAutomation.createIndex({ "occupancyData.currentOccupancy.detectedAt": -1 })

// Automation Events Indexes
db.automationEvents.createIndex({ "buildingId": 1, "eventType": 1, "timestamp": -1 })
db.automationEvents.createIndex({ "sourceSystem": 1, "sourceId": 1 })

// Smart Analytics Indexes
db.smartAnalytics.createIndex({ "buildingId": 1, "date": -1, "period": 1 })
```

### 📈 Data Retention Policies for Smart Features

- **Real-time occupancy data**: 24 hours (privacy compliance)
- **Sensor readings**: 1 year (predictive analytics)
- **Automation events**: 6 months (performance analysis)
- **Smart analytics summaries**: 5 years (trend analysis)
- **Predictive maintenance records**: Permanent (asset history)

This enhanced schema enables advanced smart building capabilities while maintaining privacy, performance, and regulatory compliance.

---

## 🎯 User Experience Enhancement Database Schema

### 📅 Room Booking & Access Control Collection: `roomBookings`

```javascript
{
  "_id": ObjectId("..."),
  "buildingId": ObjectId("..."),
  "roomId": ObjectId("..."),
  "roomName": "Conference Room A",
  "bookingId": "BOOK_001",
  "userId": ObjectId("..."),
  "userDetails": {
    "name": "John Doe",
    "email": "john.doe@company.com",
    "department": "Engineering",
    "employeeId": "EMP001",
    "accessLevel": "manager" // "employee", "manager", "admin", "guest"
  },
  "bookingDetails": {
    "title": "Weekly Team Standup",
    "description": "Engineering team weekly sync meeting",
    "startTime": new Date("2024-02-10T09:00:00Z"),
    "endTime": new Date("2024-02-10T10:00:00Z"),
    "duration": 60, // minutes
    "attendeesCount": 8,
    "roomCapacity": 12,
    "isRecurring": true,
    "recurrencePattern": {
      "frequency": "weekly", // "daily", "weekly", "monthly"
      "daysOfWeek": [1, 3, 5], // Monday, Wednesday, Friday
      "endDate": new Date("2024-12-31T00:00:00Z")
    }
  },
  "accessControl": {
    "requiresApproval": false,
    "approvedBy": ObjectId("..."),
    "accessCode": "ABC123",
    "qrCode": "data:image/png;base64,iVBOR...", // QR code for entry
    "allowedAccessMethods": ["badge", "qr_code", "biometric"],
    "accessGranted": true,
    "accessHistory": [
      {
        "timestamp": new Date(),
        "action": "room_entered",
        "method": "qr_code",
        "userId": ObjectId("..."),
        "deviceId": "READER_001"
      }
    ]
  },
  "roomPreferences": {
    "temperature": 22, // °C
    "lighting": {
      "brightness": 75, // percentage
      "colorTemperature": 4000 // Kelvin
    },
    "audioVisual": {
      "projectorEnabled": true,
      "microphoneEnabled": true,
      "cameraEnabled": false
    },
    "refreshments": {
      "coffeeRequested": true,
      "waterBottles": 8,
      "specialRequests": "Vegetarian snacks"
    }
  },
  "status": "confirmed", // "pending", "confirmed", "cancelled", "completed", "in_progress"
  "notifications": {
    "reminderSent": true,
    "confirmationSent": true,
    "cancellationNotice": false
  },
  "createdAt": new Date(),
  "updatedAt": new Date()
}
```

### 🚨 Live Alerts System Collection: `liveAlerts`

```javascript
{
  "_id": ObjectId("..."),
  "buildingId": ObjectId("..."),
  "alertId": "ALERT_001",
  "alertType": "maintenance", // "maintenance", "safety", "security", "environmental", "system"
  "severity": "high", // "low", "medium", "high", "critical"
  "category": "hvac_failure",
  "title": "HVAC System Malfunction Detected",
  "description": "Central HVAC unit showing irregular temperature patterns and increased power consumption",
  "location": {
    "buildingId": ObjectId("..."),
    "floor": 2,
    "room": "HVAC Room B",
    "coordinates": { "x": 150, "y": 75 },
    "affectedAreas": [
      { "floor": 2, "rooms": ["Conference A", "Conference B", "Office 201-210"] },
      { "floor": 3, "rooms": ["Executive Suite", "Board Room"] }
    ]
  },
  "sourceData": {
    "equipmentId": "HVAC_CENTRAL",
    "sensorReadings": [
      { "type": "temperature", "value": 28.5, "threshold": 25.0, "unit": "°C" },
      { "type": "current", "value": 18.2, "threshold": 15.0, "unit": "A" }
    ],
    "triggeredBy": "predictive_maintenance",
    "confidence": 0.89
  },
  "impact": {
    "affectedUsers": 45,
    "estimatedDowntime": "2-4 hours",
    "businessImpact": "medium",
    "energyWaste": 2.4, // kWh per hour
    "costImpact": 120 // dollars per hour
  },
  "actionRequired": {
    "immediateActions": [
      "Dispatch HVAC technician",
      "Activate backup cooling system",
      "Notify affected room occupants"
    ],
    "recommendations": [
      "Schedule preventive maintenance",
      "Consider system upgrade",
      "Implement monitoring enhancements"
    ],
    "assignedTo": [
      {
        "userId": ObjectId("..."),
        "name": "Mike Johnson",
        "role": "HVAC Technician",
        "contactInfo": "+1-555-0123",
        "estimatedArrival": new Date("2024-02-10T10:30:00Z")
      }
    ]
  },
  "timeline": [
    {
      "timestamp": new Date("2024-02-10T09:15:00Z"),
      "event": "alert_triggered",
      "description": "Anomaly detected by predictive maintenance system",
      "userId": "SYSTEM"
    },
    {
      "timestamp": new Date("2024-02-10T09:16:00Z"),
      "event": "notification_sent",
      "description": "Alerts sent to facility management team",
      "userId": "SYSTEM"
    },
    {
      "timestamp": new Date("2024-02-10T09:20:00Z"),
      "event": "acknowledged",
      "description": "Alert acknowledged by facility manager",
      "userId": ObjectId("...")
    }
  ],
  "notifications": {
    "channels": ["email", "sms", "push", "dashboard"],
    "recipients": [
      {
        "userId": ObjectId("..."),
        "method": "email",
        "status": "sent",
        "timestamp": new Date()
      }
    ],
    "escalation": {
      "level": 1,
      "nextEscalation": new Date("2024-02-10T09:45:00Z"),
      "escalationRules": ["facility_manager", "building_operations", "executive_team"]
    }
  },
  "resolution": {
    "status": "in_progress", // "pending", "in_progress", "resolved", "dismissed"
    "resolvedAt": null,
    "resolvedBy": null,
    "resolution": null,
    "followUpRequired": true,
    "preventiveMeasures": []
  },
  "createdAt": new Date(),
  "updatedAt": new Date()
}
```

### 🗣️ Voice & Chatbot Control Collection: `voiceInteractions`

```javascript
{
  "_id": ObjectId("..."),
  "buildingId": ObjectId("..."),
  "sessionId": "SESSION_001",
  "userId": ObjectId("..."),
  "interactionType": "voice", // "voice", "chat", "text"
  "platform": "alexa", // "alexa", "google", "custom_ai", "web_chat", "mobile_chat"
  "deviceInfo": {
    "deviceId": "ECHO_001",
    "deviceType": "amazon_echo",
    "location": {
      "roomId": ObjectId("..."),
      "roomName": "Conference Room A",
      "floor": 2
    },
    "capabilities": ["voice", "audio", "display"]
  },
  "conversation": [
    {
      "timestamp": new Date(),
      "speaker": "user",
      "message": "Turn on the lights in Conference Room A",
      "audioFile": "audio/recording_001.wav", // Optional audio storage
      "confidence": 0.95,
      "intent": "lighting_control",
      "entities": {
        "action": "turn_on",
        "device_type": "lights",
        "location": "Conference Room A"
      }
    },
    {
      "timestamp": new Date(),
      "speaker": "assistant",
      "message": "I've turned on the lights in Conference Room A. The brightness is set to 80%. Would you like me to adjust it?",
      "response_type": "success_with_suggestion",
      "actions_performed": [
        {
          "system": "lighting_control",
          "room": "Conference Room A",
          "action": "lights_on",
          "parameters": { "brightness": 80 },
          "result": "success"
        }
      ]
    }
  ],
  "commandsExecuted": [
    {
      "command": "lighting_control",
      "target": "LIGHT_CONF_A_001",
      "action": "set_brightness",
      "parameters": { "brightness": 80, "transition": "smooth" },
      "executedAt": new Date(),
      "result": "success",
      "responseTime": 1.2 // seconds
    }
  ],
  "userContext": {
    "userPreferences": {
      "preferredTemperature": 22,
      "preferredLighting": 75,
      "voiceLanguage": "en-US",
      "responseStyle": "friendly" // "formal", "friendly", "brief"
    },
    "currentLocation": {
      "roomId": ObjectId("..."),
      "detectedBy": "bluetooth_beacon",
      "confidence": 0.92
    },
    "accessPermissions": ["lighting", "temperature", "audio_visual"],
    "recentCommands": [
      { "command": "dim_lights", "timestamp": new Date(), "room": "Office 205" }
    ]
  },
  "aiAnalytics": {
    "intentRecognitionAccuracy": 0.95,
    "userSatisfactionScore": 0.89,
    "responseRelevance": 0.92,
    "learningData": {
      "newPatterns": ["morning_routine_lights"],
      "improvedCommands": ["conference_room_setup"],
      "userFeedback": "positive"
    }
  },
  "privacy": {
    "audioStored": false,
    "transcriptRetention": "7_days",
    "personalDataHandling": "anonymized",
    "consentGiven": true
  },
  "createdAt": new Date(),
  "updatedAt": new Date()
}
```

### 🏃‍♂️ Smart Visitor System Collection: `visitorManagement`

```javascript
{
  "_id": ObjectId("..."),
  "buildingId": ObjectId("..."),
  "visitorId": "VIS_001",
  "visitDetails": {
    "firstName": "Jane",
    "lastName": "Smith",
    "email": "jane.smith@client.com",
    "phoneNumber": "+1-555-0199",
    "company": "Tech Solutions Inc",
    "jobTitle": "Senior Consultant",
    "visitPurpose": "Business meeting with engineering team",
    "expectedDuration": 120, // minutes
    "visitType": "business", // "business", "delivery", "maintenance", "interview", "personal"
  },
  "hostInformation": {
    "hostUserId": ObjectId("..."),
    "hostName": "John Doe",
    "hostEmail": "john.doe@company.com",
    "hostDepartment": "Engineering",
    "hostPhoneNumber": "+1-555-0100",
    "meetingLocation": "Conference Room B",
    "alternateContact": {
      "name": "Sarah Wilson",
      "email": "sarah.wilson@company.com",
      "phone": "+1-555-0101"
    }
  },
  "scheduledVisit": {
    "scheduledArrival": new Date("2024-02-10T14:00:00Z"),
    "scheduledDeparture": new Date("2024-02-10T16:00:00Z"),
    "actualArrival": new Date("2024-02-10T13:55:00Z"),
    "actualDeparture": null,
    "status": "checked_in", // "scheduled", "arrived", "checked_in", "checked_out", "cancelled", "no_show"
    "preRegistered": true,
    "approvalRequired": true,
    "approvedBy": ObjectId("..."),
    "approvedAt": new Date("2024-02-09T16:30:00Z")
  },
  "accessControl": {
    "temporaryBadgeId": "TEMP_001",
    "qrCode": {
      "code": "VIS001-20240210-TEMP001",
      "imageData": "data:image/png;base64,iVBOR...",
      "expiresAt": new Date("2024-02-10T18:00:00Z"),
      "scanCount": 3,
      "lastScanned": new Date("2024-02-10T15:30:00Z")
    },
    "accessAreas": [
      "main_lobby",
      "elevator_bank_a",
      "floor_2_common",
      "conference_room_b",
      "floor_2_restrooms"
    ],
    "restrictedAreas": ["server_room", "executive_floor", "hr_department"],
    "accessLog": [
      {
        "timestamp": new Date("2024-02-10T13:55:00Z"),
        "location": "main_entrance",
        "action": "entry_granted",
        "method": "qr_scan",
        "deviceId": "SCANNER_MAIN_01"
      }
    ]
  },
  "biometricData": {
    "faceRecognition": {
      "enrolled": true,
      "faceId": "FACE_VIS001",
      "confidenceThreshold": 0.85,
      "enrollmentPhoto": "photos/visitor_face_001.jpg", // Encrypted storage
      "recognitionHistory": [
        {
          "timestamp": new Date(),
          "location": "main_entrance_camera_01",
          "confidence": 0.92,
          "verified": true
        }
      ],
      "dataRetention": "visit_duration", // Auto-delete after checkout
      "consentGiven": true,
      "gdprCompliant": true
    }
  },
  "documents": {
    "identification": {
      "type": "drivers_license", // "passport", "national_id", "corporate_id"
      "number": "D123456789",
      "verified": true,
      "verifiedBy": "reception_staff",
      "expirationDate": new Date("2028-05-15T00:00:00Z"),
      "documentPhoto": "docs/id_scan_001.jpg" // Encrypted, auto-delete
    },
    "nda": {
      "required": true,
      "signed": true,
      "documentId": "NDA_VIS001",
      "signedAt": new Date("2024-02-09T16:45:00Z"),
      "digitalSignature": "signature_hash_001"
    }
  },
  "notifications": {
    "hostNotified": {
      "arrival": true,
      "departure": false,
      "methods": ["email", "sms", "teams"]
    },
    "securityNotified": true,
    "receptionNotified": true,
    "automatedMessages": [
      {
        "type": "welcome_message",
        "sent": true,
        "timestamp": new Date("2024-02-10T13:56:00Z"),
        "method": "sms",
        "content": "Welcome to TechCorp! Your host John Doe will meet you at Conference Room B."
      }
    ]
  },
  "visitAnalytics": {
    "checkInDuration": 3, // minutes from arrival to check-in
    "visitSatisfaction": null, // Will be collected via post-visit survey
    "locationTrackingConsent": false,
    "visitFrequency": "first_time", // "first_time", "occasional", "regular"
    "securityIncidents": 0,
    "accessViolations": 0
  },
  "compliance": {
    "dataProcessingConsent": true,
    "photoConsent": true,
    "trackingConsent": false,
    "marketingConsent": false,
    "gdprRights": {
      "dataPortability": true,
      "rightToErasure": true,
      "dataAccess": true
    },
    "retentionPolicy": "30_days_post_visit"
  },
  "createdAt": new Date(),
  "updatedAt": new Date()
}
```

### 👤 Personalized Environments Collection: `userProfiles`

```javascript
{
  "_id": ObjectId("..."),
  "buildingId": ObjectId("..."),
  "userId": ObjectId("..."),
  "userDetails": {
    "employeeId": "EMP001",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@company.com",
    "department": "Engineering",
    "jobTitle": "Senior Developer",
    "accessLevel": "employee",
    "profilePhoto": "photos/employee_001.jpg"
  },
  "personalPreferences": {
    "environmental": {
      "temperature": {
        "preferred": 22, // °C
        "tolerance": { "min": 20, "max": 24 },
        "seasonalAdjustments": {
          "summer": 23,
          "winter": 21,
          "spring": 22,
          "autumn": 22
        }
      },
      "lighting": {
        "brightness": 75, // percentage
        "colorTemperature": 4000, // Kelvin (cool white)
        "automaticAdjustment": true,
        "circadianRhythm": true,
        "scheduleBasedLighting": [
          { "time": "09:00", "brightness": 85, "colorTemp": 5000 },
          { "time": "12:00", "brightness": 90, "colorTemp": 4500 },
          { "time": "15:00", "brightness": 80, "colorTemp": 4000 },
          { "time": "18:00", "brightness": 60, "colorTemp": 3000 }
        ]
      },
      "humidity": {
        "preferred": 45, // percentage
        "tolerance": { "min": 40, "max": 60 }
      },
      "airQuality": {
        "ventilationLevel": "medium",
        "allergenFiltering": true,
        "noiseLevel": "quiet" // "silent", "quiet", "normal", "ambient"
      }
    },
    "workspace": {
      "deskSetup": {
        "deskHeight": 75, // cm (standing desk)
        "monitorBrightness": 80,
        "keyboardBacklight": true,
        "ergonomicSettings": {
          "chairHeight": 45,
          "armrestHeight": 65,
          "monitorDistance": 60 // cm
        }
      },
      "audioVisual": {
        "defaultVolume": 65,
        "microphoneSensitivity": "medium",
        "cameraEnabled": true,
        "backgroundBlur": true,
        "preferredMeetingLayout": "gallery_view"
      },
      "personalDevices": [
        {
          "deviceType": "laptop",
          "deviceId": "LAPTOP_001",
          "autoConnect": true,
          "displaySettings": {
            "resolution": "2560x1440",
            "refreshRate": 60,
            "colorProfile": "sRGB"
          }
        },
        {
          "deviceType": "smartphone",
          "deviceId": "PHONE_001",
          "bluetoothAutoConnect": true,
          "notifications": {
            "calendar": true,
            "email": false,
            "teams": true
          }
        }
      ]
    },
    "behavioral": {
      "workingHours": {
        "start": "09:00",
        "end": "17:30",
        "lunchBreak": { "start": "12:30", "duration": 60 },
        "flexibleSchedule": true,
        "remoteWorkDays": ["wednesday"]
      },
      "meetingPreferences": {
        "roomTemperature": 21,
        "preferredSeating": "near_window",
        "refreshments": ["coffee", "water"],
        "notificationReminders": 15, // minutes before meeting
        "autoJoinMeetings": true
      },
      "focusMode": {
        "enabled": true,
        "quietHours": [
          { "start": "09:00", "end": "11:00" },
          { "start": "14:00", "end": "16:00" }
        ],
        "notificationFiltering": "urgent_only",
        "environmentalAdjustments": {
          "lighting": "focused", // Brighter, cooler light
          "noise": "minimal",
          "temperature": 21 // Slightly cooler for alertness
        }
      }
    }
  },
  "locationTracking": {
    "enabled": true,
    "currentLocation": {
      "roomId": ObjectId("..."),
      "roomName": "Office 205",
      "floor": 2,
      "lastSeen": new Date(),
      "detectionMethod": "bluetooth_beacon", // "wifi", "bluetooth_beacon", "badge_scan", "facial_recognition"
      "confidence": 0.92
    },
    "locationHistory": [
      {
        "roomId": ObjectId("..."),
        "entryTime": new Date("2024-02-10T09:00:00Z"),
        "exitTime": new Date("2024-02-10T12:30:00Z"),
        "duration": 210, // minutes
        "purpose": "work" // "work", "meeting", "break", "transit"
      }
    ],
    "frequentLocations": [
      {
        "roomId": ObjectId("..."),
        "roomName": "Office 205",
        "visitFrequency": 0.85, // 85% of work days
        "averageDuration": 420 // 7 hours average
      }
    ],
    "privacySettings": {
      "trackingConsent": true,
      "dataRetention": "90_days",
      "shareWithTeam": false,
      "anonymousAnalytics": true
    }
  },
  "automationRules": [
    {
      "ruleId": "AUTO_ARRIVAL",
      "name": "Morning Arrival Routine",
      "trigger": {
        "event": "user_detected",
        "conditions": [
          { "time": "08:00-10:00" },
          { "location": "office_205" },
          { "weekday": true }
        ]
      },
      "actions": [
        {
          "system": "lighting",
          "parameters": { "brightness": 85, "colorTemp": 5000, "transition": "gradual_5min" }
        },
        {
          "system": "hvac",
          "parameters": { "temperature": 22, "mode": "comfort" }
        },
        {
          "system": "desk",
          "parameters": { "height": 75, "monitor_on": true }
        },
        {
          "system": "computer",
          "parameters": { "wake_up": true, "auto_login": true }
        }
      ],
      "enabled": true,
      "lastTriggered": new Date("2024-02-10T09:05:00Z")
    },
    {
      "ruleId": "AUTO_DEPARTURE",
      "name": "End of Day Routine",
      "trigger": {
        "event": "user_away",
        "conditions": [
          { "duration": "30_minutes" },
          { "time": "after_16:00" }
        ]
      },
      "actions": [
        {
          "system": "lighting",
          "parameters": { "brightness": 0, "transition": "gradual_2min" }
        },
        {
          "system": "hvac",
          "parameters": { "mode": "eco" }
        },
        {
          "system": "desk",
          "parameters": { "height": "default", "monitor_off": true }
        },
        {
          "system": "security",
          "parameters": { "lock_workstation": true }
        }
      ],
      "enabled": true
    }
  ],
  "learningData": {
    "patternAnalysis": {
      "workPatterns": [
        { "pattern": "early_arrival", "frequency": 0.8, "confidence": 0.92 },
        { "pattern": "extended_lunch", "frequency": 0.3, "confidence": 0.75 }
      ],
      "environmentalPreferences": [
        { "condition": "rainy_weather", "preference": { "temperature": 23, "lighting": 90 } },
        { "condition": "meeting_heavy_day", "preference": { "focus_mode": true } }
      ]
    },
    "adaptiveSettings": {
      "temperatureAdjustments": [
        { "season": "winter", "adjustment": -1 }, // 1°C cooler in winter
        { "activity": "video_calls", "adjustment": -0.5 }
      ],
      "lightingAdjustments": [
        { "weather": "cloudy", "adjustment": 15 }, // 15% brighter on cloudy days
        { "task": "coding", "adjustment": { "brightness": 5, "colorTemp": 500 } }
      ]
    },
    "satisfactionFeedback": [
      {
        "date": new Date("2024-02-09"),
        "environmentRating": 4.5, // out of 5
        "comfortLevel": 4,
        "productivityRating": 5,
        "suggestions": "Lighting could be slightly cooler in the afternoon"
      }
    ]
  },
  "integrations": {
    "calendar": {
      "provider": "outlook",
      "syncEnabled": true,
      "autoAdjustEnvironment": true,
      "meetingRoomPreparation": true
    },
    "wearableDevices": [
      {
        "deviceType": "smartwatch",
        "brand": "apple_watch",
        "dataSync": ["heart_rate", "activity_level", "stress_indicators"],
        "privacyLevel": "aggregated_only"
      }
    ],
    "mobileApp": {
      "installed": true,
      "pushNotifications": true,
      "remoteControl": true,
      "geofencing": true
    }
  },
  "privacySettings": {
    "dataSharing": {
      "analytics": "anonymized",
      "research": false,
      "facilities_management": "summary_only",
      "team_insights": false
    },
    "retention": {
      "profileData": "employment_duration",
      "locationData": "90_days",
      "preferencesData": "permanent",
      "biometricData": "none_stored"
    },
    "rights": {
      "dataPortability": true,
      "dataCorrection": true,
      "dataErasure": true,
      "processingRestriction": true
    }
  },
  "createdAt": new Date(),
  "updatedAt": new Date()
}
```

### 📱 Mobile Dashboard Analytics Collection: `dashboardAnalytics`

```javascript
{
  "_id": ObjectId("..."),
  "buildingId": ObjectId("..."),
  "userId": ObjectId("..."),
  "sessionId": "SESSION_001",
  "deviceInfo": {
    "deviceType": "mobile", // "web", "mobile", "tablet"
    "platform": "ios", // "ios", "android", "web"
    "appVersion": "2.1.0",
    "screenSize": { "width": 375, "height": 812 },
    "userAgent": "SmartBuilding/2.1.0 (iPhone; iOS 17.0)",
    "location": "on_premise" // "on_premise", "remote"
  },
  "usageMetrics": {
    "sessionDuration": 420, // seconds
    "screenViews": [
      {
        "screen": "dashboard_overview",
        "timeSpent": 180,
        "interactions": 15,
        "lastViewed": new Date()
      },
      {
        "screen": "room_booking",
        "timeSpent": 120,
        "interactions": 8,
        "completedActions": ["book_room", "set_preferences"]
      }
    ],
    "featuresUsed": [
      { "feature": "voice_control", "usage_count": 5, "success_rate": 0.9 },
      { "feature": "room_booking", "usage_count": 2, "success_rate": 1.0 },
      { "feature": "environmental_control", "usage_count": 8, "success_rate": 0.95 }
    ],
    "realTimeMonitoring": {
      "temperature_checks": 12,
      "energy_monitoring": 8,
      "occupancy_views": 15,
      "alert_interactions": 2
    }
  },
  "performanceMetrics": {
    "loadTimes": {
      "initial_load": 2.3, // seconds
      "dashboard_refresh": 0.8,
      "api_response_avg": 1.1
    },
    "errorRate": 0.02, // 2% error rate
    "crashReports": [],
    "networkQuality": "excellent" // "poor", "fair", "good", "excellent"
  },
  "userSatisfaction": {
    "rating": 4.5, // out of 5
    "feedback": "Love the voice control feature!",
    "reportedIssues": [],
    "featureRequests": ["Dark mode", "Offline mode"]
  },
  "createdAt": new Date()
}
```

### 🔧 Index Recommendations for UX Features

```javascript
// Room Bookings
db.roomBookings.createIndex({ "buildingId": 1, "roomId": 1, "bookingDetails.startTime": 1 })
db.roomBookings.createIndex({ "userId": 1, "status": 1 })
db.roomBookings.createIndex({ "bookingDetails.startTime": 1, "bookingDetails.endTime": 1 })

// Live Alerts
db.liveAlerts.createIndex({ "buildingId": 1, "severity": 1, "status": 1 })
db.liveAlerts.createIndex({ "createdAt": -1 })
db.liveAlerts.createIndex({ "alertType": 1, "category": 1 })

// Voice Interactions
db.voiceInteractions.createIndex({ "userId": 1, "createdAt": -1 })
db.voiceInteractions.createIndex({ "buildingId": 1, "platform": 1 })

// Visitor Management
db.visitorManagement.createIndex({ "buildingId": 1, "scheduledVisit.scheduledArrival": 1 })
db.visitorManagement.createIndex({ "hostInformation.hostUserId": 1 })
db.visitorManagement.createIndex({ "scheduledVisit.status": 1 })

// User Profiles
db.userProfiles.createIndex({ "buildingId": 1, "userId": 1 })
db.userProfiles.createIndex({ "locationTracking.currentLocation.roomId": 1 })
db.userProfiles.createIndex({ "userDetails.employeeId": 1 })
```

### 📊 Data Retention Policies for UX Features

- **Room bookings**: 2 years (historical analytics)
- **Live alerts**: 1 year active, archive resolved alerts after 6 months
- **Voice interactions**: 30 days (privacy compliance)
- **Visitor data**: 30 days post-visit (security and compliance)
- **User profiles**: Duration of employment + 30 days
- **Dashboard analytics**: 1 year (performance optimization)

This comprehensive UX schema enables personalized, intelligent building management with privacy-first design and regulatory compliance.



