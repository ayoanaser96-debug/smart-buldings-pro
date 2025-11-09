# Smart Building Management System

A comprehensive, cloud-first Smart Building Management System that combines IoT sensors, AI-driven energy optimization, security & access control, and tenant/manager portals. Built to reduce operating costs, improve occupant comfort, and simplify facility operations.

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Cloud Platform                           │
├─────────────────────────────────────────────────────────────────┤
│  Frontend (React + TypeScript + Tailwind + shadcn/ui)          │
│  ├── Dashboard & Analytics                                      │
│  ├── Energy Monitoring                                          │
│  ├── Access Control                                             │
│  ├── Alerts & Notifications                                     │
│  └── Admin & User Management                                    │
├─────────────────────────────────────────────────────────────────┤
│  Backend API (Node.js + TypeScript + Express)                  │
│  ├── Authentication & RBAC                                      │
│  ├── Device Management                                          │
│  ├── Telemetry Processing                                       │
│  ├── Energy Analytics                                           │
│  ├── Alert Engine                                               │
│  └── Notification Service                                       │
├─────────────────────────────────────────────────────────────────┤
│  Database Layer                                                 │
│  ├── MongoDB (Primary Data Store)                              │
│  ├── Redis (Caching & Real-time)                               │
│  └── Time Series Data                                           │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Edge Layer (On-Site)                       │
├─────────────────────────────────────────────────────────────────┤
│  IoT Gateway (Raspberry Pi / Industrial PC)                    │
│  ├── MQTT/HTTP Client                                          │
│  ├── Protocol Adapters                                         │
│  │   ├── Modbus TCP/RTU                                        │
│  │   ├── BACnet IP                                             │
│  │   └── Custom Protocols                                      │
│  ├── Local Data Processing                                      │
│  ├── Offline Buffering                                         │
│  └── Edge Security                                             │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Device Layer (Sensors)                      │
├─────────────────────────────────────────────────────────────────┤
│  Environmental Sensors                                          │
│  ├── Temperature & Humidity                                     │
│  ├── CO2 & Air Quality                                         │
│  ├── Light & Occupancy                                         │
│  └── Noise Level                                               │
├─────────────────────────────────────────────────────────────────┤
│  Energy Monitoring                                              │
│  ├── Smart Meters                                              │
│  ├── Sub-metering                                              │
│  ├── Power Quality                                             │
│  └── HVAC Monitoring                                           │
├─────────────────────────────────────────────────────────────────┤
│  Security & Access                                              │
│  ├── Card Readers                                              │
│  ├── Motion Detectors                                          │
│  ├── Door Sensors                                              │
│  └── Camera Systems                                            │
└─────────────────────────────────────────────────────────────────┘
```

## 🎯 Target Customers

- **Commercial Building Owners & Property Managers**
- **Hotels and Serviced Apartments**
- **Retail Malls & Shopping Centers**
- **Hospitals and Educational Campuses**
- **Real Estate Developers & Smart City Projects**

## 🚀 Core Features

### MVP Modules (Essential Features)

#### 📊 Device & Sensor Management
- Device registration and discovery
- Real-time telemetry collection
- Device health monitoring
- Configuration management
- Firmware updates

#### ⚡ Energy Monitoring & Dashboard
- Real-time consumption tracking
- Historical usage analytics
- Baseline establishment
- Peak demand analysis
- Cost optimization recommendations
- Automated scheduling

#### 🔐 Access Control & Visitor Management
- Digital access cards
- Temporary access provisioning
- Access logs and audit trails
- Visitor registration
- Integration with existing systems

#### 🚨 Alarms & Notifications
- Configurable threshold alerts
- Multi-channel notifications (Email/SMS/Push)
- Escalation rules
- Alert acknowledgment and resolution
- Root cause analysis

#### 👥 Tenant/Manager Web Portal
- Interactive dashboards
- Maintenance request workflow
- Billing overview and reports
- Energy usage insights
- Custom reporting

#### 🛡️ Admin & Role Management
- Role-based access control (RBAC)
- Multi-site support
- User management
- Organization settings
- Audit logging

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: Redux Toolkit + RTK Query
- **Charts**: Recharts
- **Routing**: React Router v6
- **Testing**: Jest + React Testing Library

### Backend
- **Runtime**: Node.js + TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Cache**: Redis
- **Authentication**: JWT + bcrypt
- **Validation**: express-validator
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest + Supertest
- **Logging**: Winston

### IoT & Edge Computing
- **Protocols**: MQTT, HTTP/HTTPS, WebSocket
- **Industrial Protocols**: Modbus TCP/RTU, BACnet IP
- **Edge Runtime**: Node.js on Raspberry Pi/Industrial PC
- **Message Queuing**: MQTT Broker
- **Data Buffering**: Local SQLite + Redis

### DevOps & Deployment
- **Process Management**: PM2
- **Reverse Proxy**: Nginx
- **SSL**: Let's Encrypt / Certbot
- **Monitoring**: System monitoring with PM2
- **Logging**: Winston + File rotation

## 📋 Prerequisites

- **Node.js**: v18.0.0 or higher
- **npm**: v8.0.0 or higher
- **MongoDB**: v6.0 or higher
- **Redis**: v6.0 or higher
- **Git**: Latest version

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd "Smart Property & Building"
```

### 2. Install System Dependencies

#### Install MongoDB
**Ubuntu/Debian:**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

**macOS (using Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community@6.0
brew services start mongodb/brew/mongodb-community
```

**Windows:**
Download and install from [MongoDB Download Center](https://www.mongodb.com/try/download/community)

#### Install Redis
**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

**macOS (using Homebrew):**
```bash
brew install redis
brew services start redis
```

**Windows:**
Download from [Redis Download Page](https://redis.io/download) or use Windows Subsystem for Linux (WSL)

### 3. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env

# Edit environment variables (important!)
# Update database URLs, JWT secret, email settings, etc.
nano .env  # or use your preferred editor

# Create logs directory
mkdir -p logs

# Start development server
npm run dev
```

### 4. Frontend Setup
```bash
# Open a new terminal window
cd frontend

# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env

# Edit environment variables if needed
nano .env  # or use your preferred editor

# Start development server
npm run dev
```

### 5. Verify Installation
- **Backend API**: http://localhost:3000/health
- **API Documentation**: http://localhost:3000/api/docs
- **Frontend**: http://localhost:5173
- **MongoDB**: Check connection at mongodb://localhost:27017
- **Redis**: Check with `redis-cli ping` (should return PONG)

## 🔧 Configuration

### Backend Environment Variables

```env
# Server Configuration
NODE_ENV=development
PORT=3000
API_BASE_URL=http://localhost:3000

# Database
MONGODB_URI=mongodb://localhost:27017/smart-building
REDIS_URL=redis://localhost:6379

# Authentication
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=24h
BCRYPT_ROUNDS=12

# CORS
CORS_ORIGIN=http://localhost:5173

# Email Configuration (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM=Smart Building System <noreply@smartbuilding.com>

# SMS Configuration (Twilio)
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_FROM_NUMBER=+1234567890

# Push Notifications (Web Push)
VAPID_PUBLIC_KEY=your-vapid-public-key
VAPID_PRIVATE_KEY=your-vapid-private-key
VAPID_SUBJECT=mailto:admin@smartbuilding.com

# IoT Gateway
MQTT_BROKER_URL=mqtt://localhost:1883
MQTT_USERNAME=gateway
MQTT_PASSWORD=gateway-password

# Logging
LOG_LEVEL=info
LOG_FILE=logs/app.log
```

### Frontend Environment Variables

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:3000/api/v1
VITE_WS_BASE_URL=ws://localhost:3000

# Application Configuration
VITE_APP_NAME=Smart Building Management
VITE_APP_VERSION=1.0.0

# Feature Flags
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_NOTIFICATIONS=true
VITE_ENABLE_DEBUG=false
```

## 📚 API Documentation

The API documentation is automatically generated using Swagger/OpenAPI and is available at:

- **Development**: http://localhost:3000/api/docs
- **Production**: https://your-domain.com/api/docs

### Key API Endpoints

#### Authentication
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `GET /api/v1/auth/profile` - Get user profile
- `POST /api/v1/auth/refresh` - Refresh JWT token

#### Device Management
- `GET /api/v1/devices` - List all devices
- `POST /api/v1/devices` - Register new device
- `GET /api/v1/devices/:id` - Get device details
- `PUT /api/v1/devices/:id` - Update device
- `DELETE /api/v1/devices/:id` - Remove device

#### Energy Monitoring
- `GET /api/v1/energy/consumption` - Get consumption data
- `POST /api/v1/energy/readings` - Add energy reading
- `GET /api/v1/energy/analytics` - Get analytics data

#### Access Control
- `GET /api/v1/access/cards` - List access cards
- `POST /api/v1/access/cards` - Create access card
- `GET /api/v1/access/events` - Get access events
- `POST /api/v1/access/events` - Log access event

#### Alerts & Notifications
- `GET /api/v1/alerts` - List alerts
- `POST /api/v1/alerts` - Create alert
- `POST /api/v1/alerts/:id/acknowledge` - Acknowledge alert
- `POST /api/v1/alerts/:id/resolve` - Resolve alert

#### Admin Functions
- `GET /api/v1/admin/users` - Manage users
- `POST /api/v1/admin/users` - Create user
- `GET /api/v1/admin/organizations` - Manage organizations
- `GET /api/v1/admin/system/stats` - System statistics

## 📊 Database Schema

### Core Collections

#### Users
```javascript
{
  _id: ObjectId,
  email: String,
  password: String (hashed),
  role: String, // super_admin, org_admin, facility_manager, tenant, technician
  organizationId: ObjectId,
  sites: [ObjectId],
  profile: {
    firstName: String,
    lastName: String,
    phone: String,
    jobTitle: String,
    department: String,
    avatar: String
  },
  preferences: {
    notifications: {
      email: Boolean,
      sms: Boolean,
      push: Boolean
    },
    dashboard: {
      defaultSite: ObjectId,
      widgets: []
    }
  },
  lastLogin: Date,
  status: String, // active, inactive, suspended
  createdAt: Date,
  updatedAt: Date
}
```

#### Organizations
```javascript
{
  _id: ObjectId,
  name: String,
  type: String, // property_manager, building_owner, tenant_company
  subscription: {
    plan: String, // basic, professional, enterprise
    status: String, // active, suspended, cancelled
    maxSites: Number,
    maxDevices: Number,
    maxUsers: Number
  },
  settings: {
    timezone: String,
    currency: String,
    notifications: {
      email: Boolean,
      sms: Boolean,
      push: Boolean
    }
  },
  createdAt: Date,
  updatedAt: Date
}
```

#### Sites
```javascript
{
  _id: ObjectId,
  organizationId: ObjectId,
  name: String,
  type: String, // commercial_office, retail_mall, hotel, hospital
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  buildings: [{
    buildingId: ObjectId,
    name: String,
    floors: Number,
    totalArea: Number,
    usableArea: Number
  }],
  contact: {
    manager: {
      name: String,
      email: String,
      phone: String
    }
  },
  status: String, // active, inactive, maintenance
  createdAt: Date,
  updatedAt: Date
}
```

#### Devices
```javascript
{
  _id: ObjectId,
  siteId: ObjectId,
  name: String,
  type: String, // temperature_sensor, humidity_sensor, power_meter, etc.
  manufacturer: String,
  model: String,
  serialNumber: String,
  location: {
    building: String,
    floor: Number,
    room: String,
    zone: String,
    coordinates: { x: Number, y: Number }
  },
  configuration: {
    pollInterval: Number,
    thresholds: {},
    calibration: {}
  },
  connectivity: {
    protocol: String, // mqtt, modbus, bacnet, http
    address: String,
    port: Number,
    settings: {}
  },
  status: String, // online, offline, error, maintenance
  lastSeen: Date,
  createdAt: Date,
  updatedAt: Date
}
```

#### TelemetryData
```javascript
{
  _id: ObjectId,
  deviceId: ObjectId,
  timestamp: Date,
  data: {
    // Dynamic structure based on device type
    temperature: Number,
    humidity: Number,
    power: Number,
    // ... other sensor readings
  },
  metadata: {
    gatewayId: String,
    protocol: String,
    quality: Number,
    flags: []
  },
  createdAt: Date
}
```

#### Alerts
```javascript
{
  _id: ObjectId,
  siteId: ObjectId,
  deviceId: ObjectId,
  type: String, // threshold_exceeded, device_offline, etc.
  severity: String, // info, warning, critical, emergency
  title: String,
  description: String,
  details: {
    currentValue: Number,
    threshold: Number,
    unit: String,
    duration: Number
  },
  status: String, // active, acknowledged, resolved, suppressed
  assignedTo: ObjectId,
  notifications: {
    email: { sent: Boolean, recipients: [], sentAt: Date },
    sms: { sent: Boolean, recipients: [], sentAt: Date },
    push: { sent: Boolean, devices: [], sentAt: Date }
  },
  actions: [{
    timestamp: Date,
    userId: ObjectId,
    action: String,
    notes: String
  }],
  resolution: {
    resolvedAt: Date,
    resolvedBy: ObjectId,
    resolutionNotes: String,
    rootCause: String
  },
  createdAt: Date,
  updatedAt: Date
}
```

## 🚀 Deployment

### Production Deployment

1. **Prepare the Environment**
```bash
# Clone repository
git clone <repository-url>
cd "Smart Property & Building"

# Copy and configure environment files
cp backend/.env.example backend/.env.production
cp frontend/.env.example frontend/.env.production

# Edit production environment variables
nano backend/.env.production
nano frontend/.env.production
```

2. **Install PM2 Process Manager**
```bash
# Install PM2 globally
npm install -g pm2

# Create ecosystem file
cp ecosystem.config.example.js ecosystem.config.js
```

3. **Build and Deploy**
```bash
# Build backend
cd backend
npm ci --only=production
npm run build

# Build frontend
cd ../frontend
npm ci --only=production
npm run build

# Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

#### Set up PM2 Ecosystem Configuration
```bash
# Create ecosystem.config.js
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'smart-building-api',
      script: './backend/dist/app.js',
      cwd: './',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'development'
      },
      env_production: {
        NODE_ENV: 'production'
      },
      error_file: './logs/api-error.log',
      out_file: './logs/api-out.log',
      log_file: './logs/api-combined.log',
      time: true
    }
  ]
};
EOF
```

#### Set up Nginx for Frontend
```bash
# Install Nginx
sudo apt update
sudo apt install nginx

# Create site configuration
sudo tee /etc/nginx/sites-available/smart-building << 'EOF'
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        root /var/www/smart-building;
        try_files $uri $uri/ /index.html;
    }

    # API Proxy
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

# Enable site
sudo ln -s /etc/nginx/sites-available/smart-building /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Copy frontend files
sudo mkdir -p /var/www/smart-building
sudo cp -r frontend/dist/* /var/www/smart-building/
```

### SSL Configuration with Certbot

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com

# Test automatic renewal
sudo certbot renew --dry-run
```

### Complete Nginx Configuration

```nginx
server {
    listen 80;
    listen 443 ssl http2;
    server_name your-domain.com;

    # SSL Configuration
    ssl_certificate /etc/ssl/certs/your-domain.crt;
    ssl_certificate_key /etc/ssl/private/your-domain.key;

    # Frontend
    location / {
        root /var/www/smart-building;
        try_files $uri $uri/ /index.html;
    }

    # API Proxy
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket Proxy
    location /socket.io/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## 🧪 Testing

### Backend Testing
```bash
cd backend

# Unit tests
npm test

# Integration tests
npm run test:integration

# Coverage report
npm run test:coverage

# E2E tests
npm run test:e2e
```

### Frontend Testing
```bash
cd frontend

# Unit tests
npm test

# Component tests
npm run test:components

# E2E tests with Cypress
npm run test:e2e
```

## 📊 Monitoring & Management

### PM2 Process Management

```bash
# Monitor applications
pm2 status
pm2 monit

# View logs
pm2 logs smart-building-api
pm2 logs --lines 100

# Restart applications
pm2 restart smart-building-api
pm2 reload smart-building-api  # Zero downtime reload

# Stop applications
pm2 stop smart-building-api
pm2 delete smart-building-api
```

### Application Monitoring

```bash
# Check system resources
pm2 monit

# Memory usage
pm2 show smart-building-api

# Log management
pm2 flush  # Clear all logs
pm2 reloadLogs  # Reload log configuration
```

### Health Monitoring

The system includes built-in health checks:

- **Health Endpoint**: `GET /health`
- **API Status**: `GET /api/status` 
- **Database Health**: Automatic MongoDB connection monitoring
- **Redis Health**: Automatic Redis connection monitoring

### Log Management

```bash
# Application logs are stored in:
backend/logs/app.log          # Application logs
logs/api-error.log           # PM2 error logs
logs/api-out.log             # PM2 output logs
logs/api-combined.log        # Combined PM2 logs

# Log rotation is handled automatically by Winston
# Logs are rotated daily and compressed after 14 days
```

## 🔒 Security Considerations

### Authentication & Authorization
- **JWT tokens** with expiration
- **Role-based access control** (RBAC)
- **Multi-factor authentication** (MFA) support
- **API rate limiting**
- **Password policies** and **encryption**

### Data Protection
- **Encryption at rest** (MongoDB encryption)
- **Encryption in transit** (TLS/SSL)
- **PII data** anonymization
- **GDPR compliance** features
- **Audit logging** for compliance

### IoT Security
- **Device authentication** and **certificates**
- **Encrypted communication** (MQTT over TLS)
- **Network segmentation**
- **Firmware update** security
- **Anomaly detection** for device behavior

### Infrastructure Security
- **Container security** scanning
- **Vulnerability management**
- **Network security** (firewalls, VPN)
- **Backup encryption** and **recovery**
- **Security monitoring** and **alerting**

## 🤝 Contributing

1. **Fork** the repository
2. Create a **feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. Open a **Pull Request**

### Development Guidelines

- Follow **TypeScript** best practices
- Write **comprehensive tests**
- Update **documentation**
- Follow **conventional commits**
- Ensure **code coverage** > 80%

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@smartbuilding.com or create an issue in this repository.

## 🚀 Roadmap

### Phase 1: Core Platform (MVP) ✅
- [x] Device & Sensor Management
- [x] Energy Monitoring & Dashboard
- [x] Access Control & Visitor Management
- [x] Alarms & Notifications
- [x] Tenant/Manager Web Portals
- [x] Admin & Role Management

### Phase 2: Advanced Analytics (Q2 2024)
- [ ] AI-powered energy optimization
- [ ] Predictive maintenance
- [ ] Advanced reporting & analytics
- [ ] Mobile applications (iOS/Android)
- [ ] Third-party integrations

### Phase 3: Enterprise Features (Q3 2024)
- [ ] Multi-tenant SaaS platform
- [ ] Advanced workflow automation
- [ ] Custom dashboard builder
- [ ] RESTful webhook system
- [ ] Enterprise SSO integration

### Phase 4: AI & ML (Q4 2024)
- [ ] Anomaly detection algorithms
- [ ] Automated fault diagnosis
- [ ] Occupancy prediction models
- [ ] Energy consumption forecasting
- [ ] Smart scheduling optimization

## 📞 Contact

**Smart Building Team**
- **Email**: team@smartbuilding.com
- **Website**: https://smartbuilding.com
- **Documentation**: https://docs.smartbuilding.com
- **Status Page**: https://status.smartbuilding.com

---

## 🚀 Getting Started

### Quick Setup
1. **Run the installation script**: `./install.sh`
2. **Configure environment**: Edit `backend/.env` and `frontend/.env` 
3. **Start development**: `npm run dev`

### Manual Setup
See [SETUP.md](SETUP.md) for detailed installation instructions.

---

**Built with ❤️ for smarter, more efficient buildings worldwide.**