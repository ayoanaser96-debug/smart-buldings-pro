# Smart Building Management System - API Documentation

## Overview

The Smart Building Management System provides a comprehensive RESTful API for managing IoT devices, monitoring energy consumption, controlling access, and handling alerts in commercial buildings. All endpoints require authentication unless otherwise specified.

**Base URL**: `https://api.smartbuilding.com/v1` (Production)  
**Development URL**: `http://localhost:3000/api/v1`

## Authentication

The API uses JWT (JSON Web Token) based authentication. Include the token in the Authorization header for all protected endpoints.

```
Authorization: Bearer <jwt_token>
```

### Authentication Endpoints

#### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "firstName": "John",
  "lastName": "Doe",
  "organizationId": "60f3b3b3b3b3b3b3b3b3b3b3",
  "role": "facility_manager"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "60f3b3b3b3b3b3b3b3b3b3b3",
      "email": "user@example.com",
      "role": "facility_manager",
      "profile": {
        "firstName": "John",
        "lastName": "Doe"
      }
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### POST /auth/login
Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "60f3b3b3b3b3b3b3b3b3b3b3",
      "email": "user@example.com",
      "role": "facility_manager",
      "organizationId": "60f3b3b3b3b3b3b3b3b3b3b3"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### GET /auth/profile
Get current user profile (requires authentication).

**Response:**
```json
{
  "message": "Profile retrieved successfully",
  "data": {
    "user": {
      "_id": "60f3b3b3b3b3b3b3b3b3b3b3",
      "email": "user@example.com",
      "role": "facility_manager",
      "profile": {
        "firstName": "John",
        "lastName": "Doe",
        "phone": "+1234567890",
        "jobTitle": "Facility Manager"
      },
      "preferences": {
        "notifications": {
          "email": true,
          "sms": false,
          "push": true
        }
      }
    }
  }
}
```

## Device Management

### GET /devices
Retrieve list of devices with filtering and pagination.

**Query Parameters:**
- `siteId` (string): Filter by site ID
- `type` (string): Filter by device type
- `status` (string): Filter by device status (online, offline, error, maintenance)
- `search` (string): Search device names and descriptions
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 20, max: 100)

**Response:**
```json
{
  "message": "Devices retrieved successfully",
  "data": {
    "devices": [
      {
        "_id": "60f3b3b3b3b3b3b3b3b3b3b3",
        "name": "Temperature Sensor - Floor 1",
        "type": "temperature_sensor",
        "manufacturer": "Honeywell",
        "model": "T6Pro",
        "status": "online",
        "location": {
          "building": "Main Building",
          "floor": 1,
          "room": "Conference Room A"
        },
        "lastSeen": "2024-01-15T10:30:00Z",
        "createdAt": "2024-01-01T00:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "totalCount": 1,
      "totalPages": 1,
      "hasNextPage": false,
      "hasPrevPage": false
    }
  }
}
```

### POST /devices
Register a new device.

**Request Body:**
```json
{
  "siteId": "60f3b3b3b3b3b3b3b3b3b3b3",
  "name": "Temperature Sensor - Floor 2",
  "type": "temperature_sensor",
  "manufacturer": "Honeywell",
  "model": "T6Pro",
  "serialNumber": "HW-T6-001234",
  "location": {
    "building": "Main Building",
    "floor": 2,
    "room": "Office 201",
    "zone": "North Wing"
  },
  "connectivity": {
    "protocol": "mqtt",
    "address": "192.168.1.100",
    "settings": {
      "topic": "sensors/temperature/floor2/office201",
      "pollInterval": 60000
    }
  }
}
```

### GET /devices/:id
Get specific device details.

**Response:**
```json
{
  "message": "Device retrieved successfully",
  "data": {
    "device": {
      "_id": "60f3b3b3b3b3b3b3b3b3b3b3",
      "name": "Temperature Sensor - Floor 1",
      "type": "temperature_sensor",
      "status": "online",
      "configuration": {
        "pollInterval": 60000,
        "thresholds": {
          "temperature": {
            "min": 18,
            "max": 26,
            "unit": "celsius"
          }
        }
      },
      "telemetry": {
        "latest": {
          "temperature": 22.5,
          "humidity": 45.2,
          "timestamp": "2024-01-15T10:30:00Z"
        }
      }
    }
  }
}
```

### PUT /devices/:id
Update device configuration.

**Request Body:**
```json
{
  "name": "Updated Temperature Sensor",
  "location": {
    "room": "Conference Room B"
  },
  "configuration": {
    "thresholds": {
      "temperature": {
        "min": 20,
        "max": 24
      }
    }
  }
}
```

### DELETE /devices/:id
Remove device from system.

## Energy Monitoring

### GET /energy/consumption
Get energy consumption data with analytics.

**Query Parameters:**
- `siteId` (string): Filter by site ID
- `deviceId` (string): Filter by specific device
- `startDate` (ISO date): Start date for data range
- `endDate` (ISO date): End date for data range
- `interval` (string): Data aggregation interval (hour, day, week, month)
- `metrics` (array): Metrics to include (consumption, cost, demand, efficiency)

**Response:**
```json
{
  "message": "Energy consumption data retrieved successfully",
  "data": {
    "consumption": [
      {
        "timestamp": "2024-01-15T00:00:00Z",
        "totalConsumption": 1250.5,
        "peakDemand": 85.2,
        "cost": 187.58,
        "efficiency": 0.85,
        "breakdown": {
          "hvac": 60.2,
          "lighting": 20.1,
          "equipment": 19.7
        }
      }
    ],
    "summary": {
      "totalConsumption": 37515.0,
      "averageDailyUsage": 1250.5,
      "costSavings": 2340.50,
      "efficiencyImprovement": 0.12,
      "carbonFootprint": {
        "total": 18.75,
        "unit": "tons_co2"
      }
    }
  }
}
```

### POST /energy/readings
Add energy consumption reading.

**Request Body:**
```json
{
  "deviceId": "60f3b3b3b3b3b3b3b3b3b3b3",
  "timestamp": "2024-01-15T10:30:00Z",
  "consumption": 125.5,
  "demand": 8.2,
  "voltage": 240.1,
  "current": 34.2,
  "powerFactor": 0.95,
  "metadata": {
    "source": "smart_meter",
    "quality": "high"
  }
}
```

### GET /energy/analytics
Get advanced energy analytics and insights.

**Response:**
```json
{
  "message": "Energy analytics retrieved successfully",
  "data": {
    "trends": {
      "consumptionTrend": "decreasing",
      "efficiencyTrend": "improving",
      "costTrend": "stable"
    },
    "forecasts": {
      "nextMonth": {
        "estimatedConsumption": 38000.0,
        "estimatedCost": 5700.0,
        "confidence": 0.85
      }
    },
    "recommendations": [
      {
        "type": "efficiency",
        "title": "HVAC Schedule Optimization",
        "description": "Adjust HVAC schedule during off-peak hours",
        "potentialSavings": 450.0,
        "priority": "high"
      }
    ]
  }
}
```

## Access Control

### GET /access/cards
List access cards with filtering.

**Query Parameters:**
- `siteId` (string): Filter by site ID
- `userId` (string): Filter by card holder
- `status` (string): Filter by card status (active, inactive, expired, revoked)
- `cardType` (string): Filter by card type (employee, visitor, contractor, service)

**Response:**
```json
{
  "message": "Access cards retrieved successfully",
  "data": {
    "cards": [
      {
        "_id": "60f3b3b3b3b3b3b3b3b3b3b3",
        "cardNumber": "CARD-001234",
        "cardType": "employee",
        "status": "active",
        "holder": {
          "name": "John Doe",
          "email": "john.doe@company.com",
          "department": "IT"
        },
        "permissions": {
          "areas": ["lobby", "office_floor_1", "conference_rooms"],
          "timeRestrictions": {
            "monday": {"start": "07:00", "end": "19:00"},
            "tuesday": {"start": "07:00", "end": "19:00"}
          }
        },
        "validFrom": "2024-01-01T00:00:00Z",
        "validUntil": "2024-12-31T23:59:59Z"
      }
    ]
  }
}
```

### POST /access/cards
Create new access card.

**Request Body:**
```json
{
  "siteId": "60f3b3b3b3b3b3b3b3b3b3b3",
  "cardType": "employee",
  "holder": {
    "name": "Jane Smith",
    "email": "jane.smith@company.com",
    "phone": "+1234567890",
    "department": "Marketing"
  },
  "permissions": {
    "areas": ["lobby", "office_floor_2"],
    "timeRestrictions": {
      "weekdays": {"start": "08:00", "end": "18:00"}
    }
  },
  "validFrom": "2024-01-15T00:00:00Z",
  "validUntil": "2024-12-31T23:59:59Z"
}
```

### GET /access/events
Retrieve access control events and logs.

**Query Parameters:**
- `siteId` (string): Filter by site ID
- `cardId` (string): Filter by access card
- `area` (string): Filter by access area
- `eventType` (string): Filter by event type (granted, denied, tailgating)
- `startDate` (ISO date): Start date for events
- `endDate` (ISO date): End date for events

**Response:**
```json
{
  "message": "Access events retrieved successfully",
  "data": {
    "events": [
      {
        "_id": "60f3b3b3b3b3b3b3b3b3b3b3",
        "timestamp": "2024-01-15T09:15:30Z",
        "eventType": "access_granted",
        "cardNumber": "CARD-001234",
        "area": "office_floor_1",
        "reader": "Reader-Floor1-Main",
        "holder": {
          "name": "John Doe",
          "department": "IT"
        },
        "metadata": {
          "source": "card_reader",
          "duration": 0.2
        }
      }
    ],
    "summary": {
      "totalEvents": 1250,
      "successfulAccess": 1195,
      "deniedAccess": 55,
      "securityAlerts": 3
    }
  }
}
```

## Alerts & Notifications

### GET /alerts
Retrieve alerts with filtering and pagination.

**Query Parameters:**
- `siteId` (string): Filter by site ID
- `severity` (string): Filter by severity (info, warning, critical, emergency)
- `status` (string): Filter by status (active, acknowledged, resolved, suppressed)
- `type` (string): Filter by alert type
- `assignedTo` (string): Filter by assigned user
- `page` (number): Page number
- `limit` (number): Items per page

**Response:**
```json
{
  "message": "Alerts retrieved successfully",
  "data": {
    "alerts": [
      {
        "_id": "60f3b3b3b3b3b3b3b3b3b3b3",
        "title": "Temperature Threshold Exceeded",
        "description": "Temperature in Conference Room A has exceeded the critical threshold",
        "severity": "critical",
        "status": "active",
        "type": "threshold_exceeded",
        "details": {
          "currentValue": 28.5,
          "threshold": 26.0,
          "unit": "°C",
          "duration": 15
        },
        "location": {
          "building": "Main Building",
          "floor": 1,
          "room": "Conference Room A"
        },
        "createdAt": "2024-01-15T10:30:00Z",
        "notifications": {
          "email": {
            "sent": true,
            "sentAt": "2024-01-15T10:31:00Z"
          }
        }
      }
    ],
    "summary": {
      "criticalAlerts": 2,
      "warningAlerts": 5,
      "totalActiveAlerts": 7
    }
  }
}
```

### POST /alerts
Create new alert.

**Request Body:**
```json
{
  "siteId": "60f3b3b3b3b3b3b3b3b3b3b3",
  "deviceId": "60f3b3b3b3b3b3b3b3b3b3b3",
  "type": "threshold_exceeded",
  "severity": "warning",
  "title": "High Humidity Detected",
  "description": "Humidity levels in Server Room have exceeded normal range",
  "location": {
    "building": "Data Center",
    "floor": 1,
    "room": "Server Room 1"
  },
  "details": {
    "currentValue": 75.2,
    "threshold": 70.0,
    "unit": "%"
  }
}
```

### POST /alerts/:id/acknowledge
Acknowledge an alert.

**Request Body:**
```json
{
  "notes": "Alert acknowledged. Investigating the issue."
}
```

### POST /alerts/:id/resolve
Resolve an alert.

**Request Body:**
```json
{
  "resolutionNotes": "Issue resolved by adjusting HVAC settings",
  "rootCause": "HVAC system malfunction"
}
```

## Admin Functions

### GET /admin/users
Manage users (Admin only).

**Query Parameters:**
- `organizationId` (string): Filter by organization
- `role` (string): Filter by user role
- `status` (string): Filter by user status
- `page` (number): Page number
- `limit` (number): Items per page

**Response:**
```json
{
  "message": "Users retrieved successfully",
  "data": {
    "users": [
      {
        "_id": "60f3b3b3b3b3b3b3b3b3b3b3",
        "email": "user@example.com",
        "role": "facility_manager",
        "status": "active",
        "profile": {
          "firstName": "John",
          "lastName": "Doe"
        },
        "lastLogin": "2024-01-15T09:00:00Z",
        "createdAt": "2024-01-01T00:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "totalCount": 1,
      "totalPages": 1
    }
  }
}
```

### POST /admin/users
Create new user (Admin only).

**Request Body:**
```json
{
  "email": "newuser@example.com",
  "password": "securePassword123",
  "firstName": "Jane",
  "lastName": "Smith",
  "organizationId": "60f3b3b3b3b3b3b3b3b3b3b3",
  "role": "technician",
  "sites": ["60f3b3b3b3b3b3b3b3b3b3b3"]
}
```

### GET /admin/system/stats
Get system statistics (Super Admin only).

**Response:**
```json
{
  "message": "System statistics retrieved successfully",
  "data": {
    "stats": {
      "totals": {
        "organizations": 25,
        "users": 340,
        "sites": 78,
        "devices": 2450
      },
      "usersByRole": {
        "super_admin": 2,
        "org_admin": 15,
        "facility_manager": 85,
        "technician": 180,
        "tenant": 58
      },
      "organizationsByPlan": {
        "basic": 10,
        "professional": 12,
        "enterprise": 3
      }
    }
  }
}
```

## Error Handling

The API uses conventional HTTP response codes to indicate success or failure of requests.

### HTTP Status Codes
- `200 OK` - Request successful
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource conflict (e.g., duplicate email)
- `422 Unprocessable Entity` - Validation errors
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server error

### Error Response Format
```json
{
  "error": "Validation failed",
  "message": "The request data is invalid",
  "details": [
    {
      "field": "email",
      "message": "Valid email is required"
    }
  ],
  "timestamp": "2024-01-15T10:30:00Z",
  "path": "/api/v1/auth/register"
}
```

## Rate Limiting

API requests are rate-limited to prevent abuse:
- **General endpoints**: 100 requests per 15 minutes per IP
- **Authentication endpoints**: 5 requests per 15 minutes per IP
- **Telemetry endpoints**: 1000 requests per minute per device

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1642248600
```

## Webhooks

The system supports webhooks for real-time notifications of important events.

### Webhook Events
- `device.online` - Device comes online
- `device.offline` - Device goes offline
- `alert.created` - New alert created
- `alert.critical` - Critical alert triggered
- `access.denied` - Access attempt denied
- `energy.threshold` - Energy threshold exceeded

### Webhook Payload Example
```json
{
  "event": "alert.created",
  "timestamp": "2024-01-15T10:30:00Z",
  "data": {
    "alertId": "60f3b3b3b3b3b3b3b3b3b3b3",
    "severity": "critical",
    "title": "Temperature Threshold Exceeded",
    "siteId": "60f3b3b3b3b3b3b3b3b3b3b3"
  },
  "signature": "sha256=abc123..."
}
```

## SDKs and Libraries

Official SDKs are available for popular programming languages:
- **JavaScript/Node.js**: `npm install smart-building-sdk`
- **Python**: `pip install smart-building-sdk`
- **Java**: Maven/Gradle dependency available
- **C#**: NuGet package available

### JavaScript SDK Example
```javascript
import SmartBuildingSDK from 'smart-building-sdk';

const client = new SmartBuildingSDK({
  apiKey: 'your-api-key',
  baseURL: 'https://api.smartbuilding.com/v1'
});

// Get devices
const devices = await client.devices.list({
  siteId: 'site-123',
  status: 'online'
});

// Create alert
const alert = await client.alerts.create({
  siteId: 'site-123',
  title: 'Test Alert',
  severity: 'warning'
});
```

For complete API reference and interactive testing, visit the [API Documentation](https://docs.smartbuilding.com/api) portal.



