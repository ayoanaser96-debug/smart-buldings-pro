import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

// Load environment variables first
dotenv.config();

// Simple error handler instead of complex import
const errorHandler = (err: any, req: any, res: any, next: any) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
};

const app = express();

// Basic middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

app.use(helmet());
app.use(morgan('combined'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    message: 'Smart Building Management System Backend',
    version: '1.0.0'
  });
});

// API status endpoint
app.get('/api/status', (req, res) => {
  res.json({
    message: 'Smart Building API is operational!',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      health: '/health',
      apiStatus: '/api/status',
      // Future endpoints will be listed here
    }
  });
});

// Test endpoint for development
app.get('/api/test', (req, res) => {
  res.json({
    message: 'Smart Building API test endpoint working!',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    nodeVersion: process.version,
    environment: process.env.NODE_ENV || 'development'
  });
});

// Future API routes can be added here when database is connected
// Example:
// app.use('/api/auth', authRoutes);
// app.use('/api/devices', deviceRoutes);
// app.use('/api/energy', energyRoutes);
// app.use('/api/access', accessRoutes);
// app.use('/api/alerts', alertRoutes);
// app.use('/api/admin', adminRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Smart Building Management System API',
    version: '1.0.0',
    status: 'operational',
    documentation: '/api/docs (coming soon)',
    health: '/health',
    timestamp: new Date().toISOString()
  });
});

// ===== SMART BUILDING FEATURES API ENDPOINTS =====

// Smart Zoning API Endpoints
app.get('/api/smart-zoning/zones', (req, res) => {
  res.json({
    success: true,
    data: {
      totalZones: 15,
      activeZones: 8,
      lowPowerZones: 7,
      energyEfficiency: 0.73,
      dailySavings: 847,
      monthlySavings: 25410,
      co2Reduced: 428,
      zones: [
        {
          zoneId: 'ZONE_001',
          zoneName: 'Conference Room A',
          floor: 2,
          occupancy: { isOccupied: true, occupantCount: 4, maxCapacity: 8 },
          powerMode: 'normal',
          energyUsage: 2.4,
          energySavings: 12.50
        },
        {
          zoneId: 'ZONE_002',
          zoneName: 'Office Wing B',
          floor: 2,
          occupancy: { isOccupied: false, occupantCount: 0, maxCapacity: 12 },
          powerMode: 'low_power',
          energyUsage: 0.8,
          energySavings: 42.30
        },
        {
          zoneId: 'ZONE_003',
          zoneName: 'Lobby & Reception',
          floor: 1,
          occupancy: { isOccupied: true, occupantCount: 2, maxCapacity: 4 },
          powerMode: 'normal',
          energyUsage: 1.8,
          energySavings: 3.80
        }
      ]
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/smart-zoning/zones/:zoneId/power-mode', (req, res) => {
  const { zoneId } = req.params;
  const { powerMode } = req.body;
  
  res.json({
    success: true,
    message: `Zone ${zoneId} power mode updated to ${powerMode}`,
    data: { zoneId, newPowerMode: powerMode },
    timestamp: new Date().toISOString()
  });
});

// Predictive Maintenance API Endpoints
app.get('/api/predictive-maintenance/equipment', (req, res) => {
  res.json({
    success: true,
    data: {
      summary: {
        totalEquipment: 23,
        healthyEquipment: 18,
        warningEquipment: 4,
        criticalEquipment: 1,
        costSaved: 12400,
        predictionsAccurate: 0.92
      },
      equipment: [
        {
          equipmentId: 'ELEV_A',
          equipmentName: 'Main Elevator A',
          equipmentType: 'elevator',
          healthStatus: { overall: 'critical', score: 0.65, trend: 'declining' },
          sensorReadings: [
            { type: 'vibration', value: 4.8, unit: 'mm/s', status: 'critical' },
            { type: 'temperature', value: 68, unit: '°C', status: 'warning' },
            { type: 'current', value: 14.2, unit: 'A', status: 'normal' }
          ],
          predictions: {
            failureRisk: { level: 'high', probability: 0.85, timeframe: '5-7 days' },
            nextMaintenance: '2024-02-10',
            recommendedActions: ['Emergency cable replacement', 'Bearing inspection']
          }
        },
        {
          equipmentId: 'HVAC_CENTRAL',
          equipmentName: 'HVAC Central Unit',
          equipmentType: 'hvac',
          healthStatus: { overall: 'fair', score: 0.78, trend: 'stable' },
          sensorReadings: [
            { type: 'vibration', value: 2.1, unit: 'mm/s', status: 'normal' },
            { type: 'temperature', value: 55, unit: '°C', status: 'warning' },
            { type: 'current', value: 16.8, unit: 'A', status: 'warning' }
          ],
          predictions: {
            failureRisk: { level: 'medium', probability: 0.35, timeframe: '30 days' },
            nextMaintenance: '2024-02-22',
            recommendedActions: ['Filter replacement', 'Bearing lubrication']
          }
        }
      ]
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/predictive-maintenance/alerts/:alertId/acknowledge', (req, res) => {
  const { alertId } = req.params;
  
  res.json({
    success: true,
    message: `Alert ${alertId} acknowledged successfully`,
    data: { alertId, acknowledgedAt: new Date().toISOString() },
    timestamp: new Date().toISOString()
  });
});

// Occupancy Automation API Endpoints
app.get('/api/occupancy-automation/status', (req, res) => {
  res.json({
    success: true,
    data: {
      summary: {
        totalRooms: 42,
        occupiedRooms: 28,
        totalPeople: 142,
        buildingUtilization: 0.67,
        energyReduction: 0.34,
        detectionAccuracy: 0.947,
        averageResponseTime: 1.2
      },
      detectionMethods: {
        cameras: { total: 24, active: 24, accuracy: 0.95 },
        bleBeacons: { total: 18, active: 18, accuracy: 0.85 },
        motionSensors: { total: 36, active: 36, accuracy: 0.88 },
        doorSensors: { total: 12, active: 12, accuracy: 0.99 }
      },
      roomStatus: [
        {
          roomId: 'MEET_A',
          roomName: 'Meeting Room A',
          roomType: 'meeting_room',
          occupancy: { isOccupied: true, count: 6, capacity: 8, confidence: 0.92 },
          automation: { lighting: true, hvac: true, security: true }
        },
        {
          roomId: 'MEET_B',
          roomName: 'Meeting Room B',
          roomType: 'meeting_room',
          occupancy: { isOccupied: false, count: 0, capacity: 12, confidence: 0.98 },
          automation: { lighting: true, hvac: true, security: true }
        }
      ],
      energyImpact: {
        dailySavings: 428,
        costSaved: 64.20,
        co2Reduced: 214,
        automationEfficiency: 0.89
      }
    },
    timestamp: new Date().toISOString()
  });
});

app.get('/api/occupancy-automation/rooms/:roomId', (req, res) => {
  const { roomId } = req.params;
  
  res.json({
    success: true,
    data: {
      roomId,
      roomName: 'Conference Room A',
      roomType: 'meeting_room',
      currentOccupancy: {
        isOccupied: true,
        occupantCount: 4,
        detectedAt: new Date().toISOString(),
        confidence: 0.92
      },
      detectionMethods: [
        { type: 'camera', deviceId: 'CAM_001', accuracy: 0.95 },
        { type: 'ble_beacon', deviceId: 'BLE_001', accuracy: 0.85 }
      ],
      automationRules: [
        {
          ruleId: 'LIGHT_AUTO_001',
          name: 'Smart Lighting Control',
          enabled: true,
          triggered: 127,
          successRate: 0.94
        }
      ],
      analytics: {
        utilization: { daily: 0.65, weekly: 0.72, monthly: 0.68 },
        peakUsage: { time: '14:00', occupancy: 8, frequency: 0.8 }
      }
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/occupancy-automation/rules', (req, res) => {
  const { name, trigger, actions, enabled } = req.body;
  
  res.json({
    success: true,
    message: 'Automation rule created successfully',
    data: {
      ruleId: `RULE_${Date.now()}`,
      name,
      trigger,
      actions,
      enabled: enabled ?? true,
      createdAt: new Date().toISOString()
    },
    timestamp: new Date().toISOString()
  });
});

// Smart Features Analytics Endpoint
app.get('/api/smart-features/analytics', (req, res) => {
  res.json({
    success: true,
    data: {
      smartZoning: {
        totalZones: 15,
        activeZones: 8,
        lowPowerZones: 7,
        energySaved: 45.2,
        costSaved: 678,
        efficiency: 0.78
      },
      predictiveMaintenance: {
        equipmentMonitored: 25,
        alertsGenerated: 3,
        predictionsAccurate: 0.92,
        maintenanceCostSaved: 1200,
        downtimePrevented: 4.5
      },
      occupancyAutomation: {
        roomsAutomated: 42,
        occupancyAccuracy: 0.94,
        energySaved: 28.6,
        userSatisfaction: 0.89,
        responseTime: 1.2
      },
      overallImpact: {
        totalEnergySaved: 73.8,
        totalCostSaved: 1107,
        co2Reduction: 36.9,
        roi: 2.3,
        sustainabilityScore: 0.85
      }
    },
    timestamp: new Date().toISOString()
  });
});

// ===== USER EXPERIENCE ENHANCEMENT API ENDPOINTS =====

// Room Booking & Access Control API Endpoints
app.get('/api/room-booking/rooms', (req, res) => {
  const { date, floor, capacity } = req.query;
  
  res.json({
    success: true,
    data: {
      availableRooms: [
        {
          roomId: 'ROOM_001',
          roomName: 'Conference Room A',
          floor: 2,
          capacity: 12,
          currentCapacity: 0,
          isAvailable: true,
          amenities: ['projector', 'whiteboard', 'video_conference', 'coffee_machine'],
          nextBooking: '2024-02-10T14:00:00Z',
          bookingGap: 120, // minutes until next booking
          hourlyRate: 25
        },
        {
          roomId: 'ROOM_002',
          roomName: 'Meeting Room B',
          floor: 2,
          capacity: 8,
          currentCapacity: 0,
          isAvailable: true,
          amenities: ['tv_screen', 'whiteboard', 'phone_conference'],
          nextBooking: null,
          bookingGap: null,
          hourlyRate: 15
        },
        {
          roomId: 'ROOM_003',
          roomName: 'Executive Board Room',
          floor: 3,
          capacity: 16,
          currentCapacity: 0,
          isAvailable: false,
          amenities: ['smart_board', 'video_conference', 'catering_setup', 'executive_seating'],
          nextBooking: '2024-02-10T13:00:00Z',
          bookingGap: 0,
          hourlyRate: 50,
          currentBooking: {
            title: 'Board Meeting',
            endTime: '2024-02-10T17:00:00Z',
            isRecurring: true
          }
        }
      ],
      totalRooms: 15,
      availableCount: 12,
      occupiedCount: 3,
      filters: {
        date: date || new Date().toISOString().split('T')[0],
        floor: floor ? parseInt(floor) : null,
        capacity: capacity ? parseInt(capacity) : null
      }
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/room-booking/book', (req, res) => {
  const { roomId, userId, startTime, endTime, title, attendeesCount, preferences } = req.body;
  
  const bookingId = `BOOK_${Date.now()}`;
  const accessCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  
  res.json({
    success: true,
    message: 'Room booked successfully',
    data: {
      bookingId,
      roomId,
      roomName: 'Conference Room A',
      userId,
      bookingDetails: {
        title: title || 'Meeting',
        startTime,
        endTime,
        duration: Math.floor((new Date(endTime) - new Date(startTime)) / (1000 * 60)),
        attendeesCount: attendeesCount || 1
      },
      accessControl: {
        accessCode,
        qrCode: `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==`, // Sample QR code
        expiresAt: endTime,
        allowedMethods: ['qr_code', 'access_code', 'badge']
      },
      roomPreferences: preferences || {
        temperature: 22,
        lighting: { brightness: 75, colorTemperature: 4000 },
        audioVisual: { projectorEnabled: true }
      },
      notifications: {
        confirmationSent: true,
        reminderScheduled: true
      }
    },
    timestamp: new Date().toISOString()
  });
});

app.get('/api/room-booking/bookings/:userId', (req, res) => {
  const { userId } = req.params;
  
  res.json({
    success: true,
    data: {
      upcomingBookings: [
        {
          bookingId: 'BOOK_001',
          roomName: 'Conference Room A',
          title: 'Weekly Team Standup',
          startTime: '2024-02-10T10:00:00Z',
          endTime: '2024-02-10T11:00:00Z',
          status: 'confirmed',
          accessCode: 'ABC123',
          attendeesCount: 8
        },
        {
          bookingId: 'BOOK_002',
          roomName: 'Meeting Room B',
          title: 'Client Presentation',
          startTime: '2024-02-10T15:00:00Z',
          endTime: '2024-02-10T16:30:00Z',
          status: 'confirmed',
          accessCode: 'XYZ789',
          attendeesCount: 4
        }
      ],
      pastBookings: [
        {
          bookingId: 'BOOK_003',
          roomName: 'Conference Room A',
          title: 'Project Planning',
          startTime: '2024-02-09T14:00:00Z',
          endTime: '2024-02-09T15:30:00Z',
          status: 'completed',
          feedback: { rating: 5, comments: 'Great room setup!' }
        }
      ]
    },
    timestamp: new Date().toISOString()
  });
});

// Live Alerts System API Endpoints
app.get('/api/live-alerts', (req, res) => {
  const { severity, alertType, status } = req.query;
  
  res.json({
    success: true,
    data: {
      alerts: [
        {
          alertId: 'ALERT_001',
          alertType: 'maintenance',
          severity: 'high',
          title: 'HVAC System Malfunction',
          description: 'Central HVAC unit showing irregular temperature patterns',
          location: { floor: 2, room: 'HVAC Room B', affectedAreas: ['Conference A', 'Conference B'] },
          impact: {
            affectedUsers: 45,
            estimatedDowntime: '2-4 hours',
            costImpact: 120
          },
          timeline: [
            { timestamp: '2024-02-10T09:15:00Z', event: 'alert_triggered', description: 'Anomaly detected' },
            { timestamp: '2024-02-10T09:20:00Z', event: 'acknowledged', description: 'Alert acknowledged by facility manager' }
          ],
          assignedTo: {
            name: 'Mike Johnson',
            role: 'HVAC Technician',
            estimatedArrival: '2024-02-10T10:30:00Z'
          },
          status: 'in_progress',
          createdAt: '2024-02-10T09:15:00Z'
        },
        {
          alertId: 'ALERT_002',
          alertType: 'security',
          severity: 'medium',
          title: 'Unauthorized Access Attempt',
          description: 'Multiple failed badge scans detected at Server Room entrance',
          location: { floor: 1, room: 'Server Room', coordinates: { x: 200, y: 150 } },
          impact: {
            affectedUsers: 2,
            securityRisk: 'medium',
            immediateAction: 'Security patrol dispatched'
          },
          timeline: [
            { timestamp: '2024-02-10T11:45:00Z', event: 'security_breach_detected', description: '3 failed access attempts' },
            { timestamp: '2024-02-10T11:46:00Z', event: 'security_notified', description: 'Security team alerted' }
          ],
          assignedTo: {
            name: 'Security Team',
            role: 'Security Personnel',
            estimatedArrival: '2024-02-10T11:50:00Z'
          },
          status: 'pending',
          createdAt: '2024-02-10T11:45:00Z'
        }
      ],
      summary: {
        totalAlerts: 8,
        criticalAlerts: 1,
        highPriorityAlerts: 2,
        mediumPriorityAlerts: 3,
        lowPriorityAlerts: 2,
        resolvedToday: 12,
        averageResolutionTime: 45 // minutes
      }
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/live-alerts/:alertId/acknowledge', (req, res) => {
  const { alertId } = req.params;
  const { userId, notes } = req.body;
  
  res.json({
    success: true,
    message: `Alert ${alertId} acknowledged successfully`,
    data: {
      alertId,
      acknowledgedBy: userId,
      acknowledgedAt: new Date().toISOString(),
      notes: notes || '',
      nextStep: 'Technician dispatched, ETA 15 minutes'
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/live-alerts/:alertId/resolve', (req, res) => {
  const { alertId } = req.params;
  const { userId, resolution, preventiveMeasures } = req.body;
  
  res.json({
    success: true,
    message: `Alert ${alertId} resolved successfully`,
    data: {
      alertId,
      resolvedBy: userId,
      resolvedAt: new Date().toISOString(),
      resolution: resolution || 'Issue resolved',
      preventiveMeasures: preventiveMeasures || [],
      followUpRequired: false
    },
    timestamp: new Date().toISOString()
  });
});

// Voice & Chatbot Control API Endpoints
app.post('/api/voice-control/command', (req, res) => {
  const { userId, command, location, parameters, platform } = req.body;
  
  const sessionId = `SESSION_${Date.now()}`;
  
  // Process voice command
  let response = '';
  let actionsPerformed = [];
  
  if (command.includes('lights')) {
    if (command.includes('on') || command.includes('turn on')) {
      response = `I've turned on the lights in ${location || 'your current room'}. The brightness is set to 80%.`;
      actionsPerformed.push({
        system: 'lighting_control',
        action: 'lights_on',
        parameters: { brightness: 80 },
        result: 'success'
      });
    } else if (command.includes('off') || command.includes('turn off')) {
      response = `I've turned off the lights in ${location || 'your current room'}.`;
      actionsPerformed.push({
        system: 'lighting_control',
        action: 'lights_off',
        result: 'success'
      });
    } else if (command.includes('dim')) {
      response = `I've dimmed the lights to 30% in ${location || 'your current room'}.`;
      actionsPerformed.push({
        system: 'lighting_control',
        action: 'set_brightness',
        parameters: { brightness: 30 },
        result: 'success'
      });
    }
  } else if (command.includes('temperature')) {
    if (command.includes('increase') || command.includes('warmer')) {
      response = `I've increased the temperature to 24°C in ${location || 'your current room'}.`;
      actionsPerformed.push({
        system: 'hvac_control',
        action: 'set_temperature',
        parameters: { temperature: 24 },
        result: 'success'
      });
    } else if (command.includes('decrease') || command.includes('cooler')) {
      response = `I've decreased the temperature to 20°C in ${location || 'your current room'}.`;
      actionsPerformed.push({
        system: 'hvac_control',
        action: 'set_temperature',
        parameters: { temperature: 20 },
        result: 'success'
      });
    }
  } else if (command.includes('security') || command.includes('lock')) {
    response = `Security system activated. All doors are now locked in ${location || 'the building'}.`;
    actionsPerformed.push({
      system: 'security_control',
      action: 'lock_doors',
      result: 'success'
    });
  } else {
    response = "I'm sorry, I didn't understand that command. Could you please try again?";
  }
  
  res.json({
    success: true,
    data: {
      sessionId,
      userId,
      command,
      response,
      actionsPerformed,
      confidence: 0.92,
      responseTime: 1.2,
      platform: platform || 'web_app'
    },
    timestamp: new Date().toISOString()
  });
});

app.get('/api/voice-control/history/:userId', (req, res) => {
  const { userId } = req.params;
  
  res.json({
    success: true,
    data: {
      recentCommands: [
        {
          command: 'Turn on the lights in Conference Room A',
          timestamp: '2024-02-10T10:15:00Z',
          result: 'success',
          response: 'Lights turned on, brightness set to 80%'
        },
        {
          command: 'Set temperature to 22 degrees',
          timestamp: '2024-02-10T09:30:00Z',
          result: 'success',
          response: 'Temperature adjusted to 22°C'
        },
        {
          command: 'Dim the lights',
          timestamp: '2024-02-10T09:15:00Z',
          result: 'success',
          response: 'Lights dimmed to 30%'
        }
      ],
      usage_statistics: {
        totalCommands: 156,
        successRate: 0.94,
        mostUsedCommands: ['lighting_control', 'temperature_control', 'room_booking'],
        averageResponseTime: 1.1
      }
    },
    timestamp: new Date().toISOString()
  });
});

// Smart Visitor System API Endpoints
app.get('/api/visitor-management/visitors', (req, res) => {
  const { status, date } = req.query;
  
  res.json({
    success: true,
    data: {
      todaysVisitors: [
        {
          visitorId: 'VIS_001',
          visitorName: 'Jane Smith',
          company: 'Tech Solutions Inc',
          hostName: 'John Doe',
          visitPurpose: 'Business meeting',
          scheduledArrival: '2024-02-10T14:00:00Z',
          actualArrival: '2024-02-10T13:55:00Z',
          status: 'checked_in',
          location: 'Conference Room B',
          accessAreas: ['main_lobby', 'elevator_bank_a', 'floor_2_common', 'conference_room_b'],
          qrCode: 'VIS001-20240210-TEMP001',
          biometricEnrolled: true
        },
        {
          visitorId: 'VIS_002',
          visitorName: 'Robert Johnson',
          company: 'Consulting Partners',
          hostName: 'Sarah Wilson',
          visitPurpose: 'Project consultation',
          scheduledArrival: '2024-02-10T16:00:00Z',
          actualArrival: null,
          status: 'scheduled',
          location: 'Meeting Room C',
          accessAreas: ['main_lobby', 'elevator_bank_b', 'floor_3_common', 'meeting_room_c'],
          qrCode: 'VIS002-20240210-TEMP002',
          biometricEnrolled: false
        }
      ],
      statistics: {
        totalVisitorsToday: 8,
        checkedIn: 5,
        expectedArrivals: 3,
        averageCheckInTime: 3.2, // minutes
        securityIncidents: 0,
        accessViolations: 0
      }
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/visitor-management/register', (req, res) => {
  const { 
    firstName, lastName, email, company, 
    hostUserId, visitPurpose, scheduledArrival, scheduledDeparture 
  } = req.body;
  
  const visitorId = `VIS_${Date.now()}`;
  const qrCode = `${visitorId}-${new Date().toISOString().split('T')[0]}-TEMP${Math.floor(Math.random() * 1000)}`;
  
  res.json({
    success: true,
    message: 'Visitor registered successfully',
    data: {
      visitorId,
      visitorName: `${firstName} ${lastName}`,
      email,
      company,
      visitDetails: {
        hostUserId,
        visitPurpose,
        scheduledArrival,
        scheduledDeparture
      },
      accessControl: {
        qrCode,
        temporaryBadgeId: `TEMP_${Math.floor(Math.random() * 1000)}`,
        accessAreas: ['main_lobby', 'elevator_bank_a', 'floor_2_common'],
        expiresAt: scheduledDeparture
      },
      notifications: {
        hostNotified: true,
        welcomeMessageSent: true,
        instructions: 'Show QR code at reception for entry'
      }
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/visitor-management/:visitorId/checkin', (req, res) => {
  const { visitorId } = req.params;
  const { location, method } = req.body;
  
  res.json({
    success: true,
    message: 'Visitor checked in successfully',
    data: {
      visitorId,
      checkedInAt: new Date().toISOString(),
      location: location || 'main_entrance',
      method: method || 'qr_scan',
      status: 'checked_in',
      hostNotified: true,
      accessGranted: true
    },
    timestamp: new Date().toISOString()
  });
});

// Personalized Environments API Endpoints
app.get('/api/user-profiles/:userId', (req, res) => {
  const { userId } = req.params;
  
  res.json({
    success: true,
    data: {
      userId,
      userDetails: {
        employeeId: 'EMP001',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@company.com',
        department: 'Engineering',
        jobTitle: 'Senior Developer'
      },
      personalPreferences: {
        environmental: {
          temperature: { preferred: 22, tolerance: { min: 20, max: 24 } },
          lighting: { brightness: 75, colorTemperature: 4000, circadianRhythm: true },
          humidity: { preferred: 45, tolerance: { min: 40, max: 60 } }
        },
        workspace: {
          deskSetup: { deskHeight: 75, monitorBrightness: 80 },
          audioVisual: { defaultVolume: 65, cameraEnabled: true }
        },
        behavioral: {
          workingHours: { start: '09:00', end: '17:30' },
          focusMode: { enabled: true, quietHours: [{ start: '09:00', end: '11:00' }] }
        }
      },
      currentLocation: {
        roomId: 'ROOM_205',
        roomName: 'Office 205',
        floor: 2,
        detectedBy: 'bluetooth_beacon',
        confidence: 0.92,
        lastSeen: new Date().toISOString()
      },
      automationRules: [
        {
          ruleId: 'AUTO_ARRIVAL',
          name: 'Morning Arrival Routine',
          enabled: true,
          lastTriggered: '2024-02-10T09:05:00Z'
        }
      ]
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/user-profiles/:userId/preferences', (req, res) => {
  const { userId } = req.params;
  const { preferences } = req.body;
  
  res.json({
    success: true,
    message: 'User preferences updated successfully',
    data: {
      userId,
      updatedPreferences: preferences,
      environmentAdjusted: true,
      automationRulesUpdated: true
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/user-profiles/:userId/location', (req, res) => {
  const { userId } = req.params;
  const { roomId, detectionMethod, confidence } = req.body;
  
  res.json({
    success: true,
    message: 'User location updated',
    data: {
      userId,
      newLocation: roomId,
      detectionMethod: detectionMethod || 'bluetooth_beacon',
      confidence: confidence || 0.95,
      environmentAdjusted: true,
      personalSettingsApplied: true,
      automationTriggered: ['lighting_adjustment', 'temperature_control']
    },
    timestamp: new Date().toISOString()
  });
});

// Mobile Dashboard API Endpoints
app.get('/api/dashboard/mobile/:userId', (req, res) => {
  const { userId } = req.params;
  
  res.json({
    success: true,
    data: {
      realTimeMonitoring: {
        currentLocation: { room: 'Office 205', temperature: 22, humidity: 45 },
        energyUsage: { current: 2.4, daily: 18.6, status: 'optimal' },
        occupancyStatus: { totalPeople: 142, myFloor: 28, utilizationRate: 0.67 },
        alertsCount: { critical: 0, high: 2, medium: 3, total: 5 }
      },
      quickActions: [
        { action: 'book_room', label: 'Book Meeting Room', available: true },
        { action: 'adjust_temperature', label: 'Adjust Temperature', current: 22 },
        { action: 'control_lighting', label: 'Control Lighting', current: 75 },
        { action: 'voice_assistant', label: 'Voice Assistant', enabled: true }
      ],
      upcomingEvents: [
        {
          type: 'meeting',
          title: 'Team Standup',
          time: '2024-02-10T10:00:00Z',
          location: 'Conference Room A',
          duration: 60
        },
        {
          type: 'booking',
          title: 'Client Presentation',
          time: '2024-02-10T15:00:00Z',
          location: 'Meeting Room B',
          duration: 90
        }
      ],
      personalizedInsights: {
        energySavings: { today: 12.4, thisWeek: 67.8, percentage: 15 },
        comfortScore: 4.2,
        productivityInsights: 'Your most productive hours are 9-11 AM and 2-4 PM',
        suggestions: ['Consider taking a break', 'Room temperature is optimal']
      }
    },
    timestamp: new Date().toISOString()
  });
});

// ===== ENHANCED SYSTEM CONTROL API ENDPOINTS =====

// Energy Management System Controls
app.post('/api/energy-management/optimize', (req, res) => {
  const { currentUsage, targetEfficiency, buildingId } = req.body;
  
  res.json({
    success: true,
    message: 'Energy optimization completed successfully',
    data: {
      previousUsage: currentUsage,
      newUsage: Math.max(1.8, currentUsage - (0.2 + Math.random() * 0.3)),
      energySaved: 0.2 + Math.random() * 0.3,
      efficiencyGain: Math.floor(Math.random() * 5) + 1,
      estimatedCostSavings: Math.floor(Math.random() * 500) + 100,
      optimizationId: `OPT_${Date.now()}`
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/energy-management/peak-mode', (req, res) => {
  const { enabled, buildingId } = req.body;
  
  res.json({
    success: true,
    message: `Peak hour management ${enabled ? 'enabled' : 'disabled'} successfully`,
    data: {
      peakModeEnabled: enabled,
      estimatedSavings: enabled ? '15-25%' : '0%',
      nextPeakHours: enabled ? ['09:00-11:00', '17:00-19:00'] : [],
      buildingId
    },
    timestamp: new Date().toISOString()
  });
});

app.put('/api/energy-management/efficiency-target', (req, res) => {
  const { target, buildingId } = req.body;
  
  res.json({
    success: true,
    message: `Efficiency target updated to ${target}%`,
    data: {
      newTarget: target,
      previousTarget: Math.floor(Math.random() * 10) + 85,
      estimatedTimeToReach: '2-4 hours',
      buildingId
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/energy-management/report', (req, res) => {
  const { buildingId, reportType, timeframe } = req.body;
  
  res.json({
    success: true,
    message: 'Energy report generated successfully',
    data: {
      reportId: `RPT_${Date.now()}`,
      reportType,
      timeframe,
      summary: {
        totalConsumption: '2,456 kWh',
        averageEfficiency: '92.3%',
        costSavings: '$1,247',
        co2Reduction: '1.2 tons'
      },
      deliveryMethod: 'email',
      estimatedDelivery: '5-10 minutes'
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/energy-management/schedule-optimization', (req, res) => {
  const { buildingId, frequency, time, enabled } = req.body;
  
  res.json({
    success: true,
    message: `Automatic optimization scheduled for ${frequency} at ${time}`,
    data: {
      scheduleId: `SCH_${Date.now()}`,
      frequency,
      time,
      enabled,
      nextExecution: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      buildingId
    },
    timestamp: new Date().toISOString()
  });
});

// HVAC Control System API Endpoints
app.put('/api/hvac-control/temperature', (req, res) => {
  const { temperature, buildingId, zone } = req.body;
  
  res.json({
    success: true,
    message: `Temperature adjusted to ${temperature}°C for ${zone === 'all' ? 'entire building' : zone}`,
    data: {
      newTemperature: temperature,
      zone,
      estimatedTime: '5-10 minutes',
      energyImpact: temperature > 22 ? 'increased' : 'reduced',
      buildingId
    },
    timestamp: new Date().toISOString()
  });
});

app.put('/api/hvac-control/fan-speed', (req, res) => {
  const { speed, buildingId, zone } = req.body;
  
  res.json({
    success: true,
    message: `Fan speed adjusted to ${speed}% for ${zone === 'all' ? 'entire building' : zone}`,
    data: {
      newFanSpeed: speed,
      zone,
      airflowRate: `${Math.floor(speed * 0.8)} CFM`,
      noiseLevel: speed > 80 ? 'moderate' : 'low',
      buildingId
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/hvac-control/auto-mode', (req, res) => {
  const { enabled, buildingId } = req.body;
  
  res.json({
    success: true,
    message: `HVAC auto mode ${enabled ? 'enabled' : 'disabled'}`,
    data: {
      autoModeEnabled: enabled,
      features: enabled ? ['Smart scheduling', 'Occupancy detection', 'Weather adaptation'] : [],
      estimatedSavings: enabled ? '10-20%' : '0%',
      buildingId
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/hvac-control/optimize-airflow', (req, res) => {
  const { buildingId, algorithm } = req.body;
  
  res.json({
    success: true,
    message: 'Airflow optimization completed',
    data: {
      algorithm,
      optimizationResults: {
        efficiencyGain: `${Math.floor(Math.random() * 15) + 5}%`,
        energySavings: `${Math.floor(Math.random() * 10) + 5}%`,
        comfortImprovement: 'Significant'
      },
      duration: '3 minutes',
      buildingId
    },
    timestamp: new Date().toISOString()
  });
});

app.put('/api/hvac-control/zone/:zone', (req, res) => {
  const { zone } = req.params;
  const { enabled, buildingId } = req.body;
  
  res.json({
    success: true,
    message: `${zone.charAt(0).toUpperCase() + zone.slice(1)} HVAC ${enabled ? 'activated' : 'deactivated'}`,
    data: {
      zone,
      enabled,
      affectedAreas: zone === 'floor1' ? ['Lobby', 'Reception', 'Ground offices'] :
                     zone === 'floor2' ? ['Conference rooms', 'Management offices'] :
                     ['Executive suites', 'Board room'],
      energyImpact: enabled ? 'increased' : 'reduced',
      buildingId
    },
    timestamp: new Date().toISOString()
  });
});

// Security Control System API Endpoints
app.post('/api/security-control/door/:door/:action', (req, res) => {
  const { door, action } = req.params;
  const { buildingId } = req.body;
  
  res.json({
    success: true,
    message: `${door.charAt(0).toUpperCase() + door.slice(1)} door ${action}ed successfully`,
    data: {
      door,
      action,
      newStatus: action === 'lock' ? 'secured' : 'accessible',
      accessLevel: door === 'main' ? 'public' : door === 'side' ? 'staff' : 'restricted',
      securityLog: {
        timestamp: new Date().toISOString(),
        initiatedBy: 'dashboard_user',
        method: 'remote_control'
      },
      buildingId
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/security-control/scan', (req, res) => {
  const { buildingId, scanType } = req.body;
  
  res.json({
    success: true,
    message: 'Security scan initiated successfully',
    data: {
      scanId: `SCAN_${Date.now()}`,
      scanType,
      estimatedDuration: '4-6 minutes',
      checkpoints: [
        'Entry points security',
        'Camera system status',
        'Alarm system verification',
        'Access control validation',
        'Network security check'
      ],
      buildingId
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/security-control/fire-alarm/test', (req, res) => {
  const { buildingId, testType } = req.body;
  
  res.json({
    success: true,
    message: 'Fire alarm test initiated',
    data: {
      testId: `FIRE_TEST_${Date.now()}`,
      testType,
      estimatedDuration: '3 minutes',
      systemsToTest: ['Smoke detectors', 'Alarm speakers', 'Emergency lights', 'Sprinkler system'],
      safetyNotice: 'All occupants have been notified this is a test',
      buildingId
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/security-control/emergency-lockdown', (req, res) => {
  const { buildingId, initiatedBy } = req.body;
  
  res.json({
    success: true,
    message: 'EMERGENCY LOCKDOWN ACTIVATED',
    data: {
      lockdownId: `EMERGENCY_${Date.now()}`,
      initiatedBy,
      activatedSystems: [
        'All door locks engaged',
        'Security cameras recording',
        'Emergency services notified',
        'Facility management alerted'
      ],
      overrideCode: 'ADMIN_OVERRIDE_' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      buildingId
    },
    timestamp: new Date().toISOString()
  });
});

// Lighting Control System API Endpoints
app.put('/api/lighting-control/brightness', (req, res) => {
  const { brightness, buildingId, zone } = req.body;
  
  res.json({
    success: true,
    message: `Lighting brightness set to ${brightness}% for ${zone === 'all' ? 'entire building' : zone}`,
    data: {
      newBrightness: brightness,
      zone,
      energyConsumption: `${Math.floor(brightness * 0.02)} kW`,
      lightingQuality: brightness > 80 ? 'excellent' : brightness > 50 ? 'good' : 'ambient',
      buildingId
    },
    timestamp: new Date().toISOString()
  });
});

app.put('/api/lighting-control/color-temperature', (req, res) => {
  const { colorTemperature, buildingId, zone } = req.body;
  
  const tempDescription = colorTemperature < 3500 ? 'Warm White' : 
                         colorTemperature < 5000 ? 'Cool White' : 'Daylight';
  
  res.json({
    success: true,
    message: `Color temperature set to ${colorTemperature}K (${tempDescription})`,
    data: {
      newColorTemperature: colorTemperature,
      description: tempDescription,
      zone,
      circadianBenefit: colorTemperature > 4000 ? 'Alertness enhanced' : 'Relaxation promoted',
      buildingId
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/lighting-control/scene', (req, res) => {
  const { scene, configuration, buildingId } = req.body;
  
  res.json({
    success: true,
    message: `${scene.charAt(0).toUpperCase() + scene.slice(1)} lighting scene activated`,
    data: {
      activeScene: scene,
      configuration,
      affectedZones: 'All public areas',
      energyEfficiency: scene === 'evening' ? 'High' : scene === 'work' ? 'Standard' : 'Optimized',
      userComfort: 'Enhanced',
      buildingId
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/lighting-control/optimize', (req, res) => {
  const { buildingId, factors } = req.body;
  
  res.json({
    success: true,
    message: 'Lighting optimization completed',
    data: {
      optimizationFactors: factors,
      results: {
        brightnessAdjustment: '+5%',
        energySavings: '12%',
        comfortScore: '4.7/5',
        productivityImpact: '+8%'
      },
      recommendations: [
        'Automatic dimming during lunch hours',
        'Natural light sensor integration',
        'Occupancy-based control'
      ],
      buildingId
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/lighting-control/natural-light-mode', (req, res) => {
  const { buildingId, enabled, sensors } = req.body;
  
  res.json({
    success: true,
    message: 'Natural light adaptation mode enabled',
    data: {
      enabled,
      activeSensors: sensors,
      features: [
        'Automatic brightness adjustment',
        'Color temperature matching',
        'Energy optimization',
        'Circadian rhythm support'
      ],
      estimatedSavings: '20-30%',
      buildingId
    },
    timestamp: new Date().toISOString()
  });
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    error: 'API endpoint not found',
    message: `The requested endpoint ${req.method} ${req.originalUrl} does not exist.`,
    availableEndpoints: [
      'GET /health',
      'GET /api/status',
      'GET /api/test',
      // Smart Building Core Features
      'GET /api/smart-zoning/zones',
      'POST /api/smart-zoning/zones/:zoneId/power-mode',
      'GET /api/predictive-maintenance/equipment',
      'POST /api/predictive-maintenance/alerts/:alertId/acknowledge',
      'GET /api/occupancy-automation/status',
      'GET /api/occupancy-automation/rooms/:roomId',
      'POST /api/occupancy-automation/rules',
      'GET /api/smart-features/analytics',
      // User Experience Enhancement APIs
      'GET /api/room-booking/rooms',
      'POST /api/room-booking/book',
      'GET /api/room-booking/bookings/:userId',
      'GET /api/live-alerts',
      'POST /api/live-alerts/:alertId/acknowledge',
      'POST /api/live-alerts/:alertId/resolve',
      'POST /api/voice-control/command',
      'GET /api/voice-control/history/:userId',
      'GET /api/visitor-management/visitors',
      'POST /api/visitor-management/register',
      'POST /api/visitor-management/:visitorId/checkin',
      'GET /api/user-profiles/:userId',
      'POST /api/user-profiles/:userId/preferences',
      'POST /api/user-profiles/:userId/location',
      'GET /api/dashboard/mobile/:userId',
      // Enhanced System Control APIs
      'POST /api/energy-management/optimize',
      'POST /api/energy-management/peak-mode',
      'PUT /api/energy-management/efficiency-target',
      'POST /api/energy-management/report',
      'POST /api/energy-management/schedule-optimization',
      'PUT /api/hvac-control/temperature',
      'PUT /api/hvac-control/fan-speed',
      'POST /api/hvac-control/auto-mode',
      'POST /api/hvac-control/optimize-airflow',
      'PUT /api/hvac-control/zone/:zone',
      'POST /api/security-control/door/:door/:action',
      'POST /api/security-control/scan',
      'POST /api/security-control/fire-alarm/test',
      'POST /api/security-control/emergency-lockdown',
      'PUT /api/lighting-control/brightness',
      'PUT /api/lighting-control/color-temperature',
      'POST /api/lighting-control/scene',
      'POST /api/lighting-control/optimize',
      'POST /api/lighting-control/natural-light-mode'
    ]
  });
});

// Global 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    message: `Route ${req.method} ${req.originalUrl} not found`,
    suggestion: 'Try /health or /api/status'
  });
});

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('🚀 Smart Building Management System API');
  console.log('=' .repeat(50));
  console.log(`📊 Server: http://localhost:${PORT}`);
  console.log(`💚 Health: http://localhost:${PORT}/health`);
  console.log(`🔌 API Status: http://localhost:${PORT}/api/status`);
  console.log(`🧪 Test: http://localhost:${PORT}/api/test`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`⚡ Ready for development!`);
  console.log('=' .repeat(50));
});

export default app;