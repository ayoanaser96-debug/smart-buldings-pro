# Smart Building Management System - Setup Guide

This guide will help you set up the Smart Building Management System on your local development environment or production server without using Docker.

## 📋 System Requirements

### Hardware Requirements
- **Minimum**: 4 GB RAM, 2 CPU cores, 20 GB storage
- **Recommended**: 8 GB RAM, 4 CPU cores, 50 GB storage

### Software Requirements
- **Operating System**: Ubuntu 20.04+, macOS 10.15+, or Windows 10+ (with WSL2)
- **Node.js**: v18.0.0 or higher
- **npm**: v8.0.0 or higher
- **MongoDB**: v6.0 or higher
- **Redis**: v6.0 or higher
- **Git**: Latest version

## 🚀 Automated Installation

The easiest way to set up the system is using our automated installation script:

```bash
# Make the script executable (if not already)
chmod +x install.sh

# Run the installation script
./install.sh
```

The script will:
- Check all prerequisites
- Install backend and frontend dependencies
- Set up environment files
- Create necessary directories
- Install PM2 process manager
- Build the applications

## 📦 Manual Installation

If you prefer to install manually or the automated script doesn't work for your system:

### Step 1: Install System Dependencies

#### Install Node.js

**Ubuntu/Debian:**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**macOS (using Homebrew):**
```bash
brew install node@18
```

**Windows:**
Download and install from [Node.js official website](https://nodejs.org/)

#### Install MongoDB

**Ubuntu/Debian:**
```bash
# Import MongoDB public GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Update package list and install MongoDB
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start and enable MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

**macOS (using Homebrew):**
```bash
# Tap MongoDB Homebrew repository
brew tap mongodb/brew

# Install MongoDB Community Edition
brew install mongodb-community@6.0

# Start MongoDB as a service
brew services start mongodb/brew/mongodb-community
```

**Windows:**
1. Download MongoDB Community Server from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
2. Run the installer and follow the installation wizard
3. Install as a Windows Service

#### Install Redis

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install redis-server

# Start and enable Redis
sudo systemctl start redis-server
sudo systemctl enable redis-server

# Test Redis installation
redis-cli ping  # Should return PONG
```

**macOS (using Homebrew):**
```bash
brew install redis
brew services start redis

# Test Redis installation
redis-cli ping  # Should return PONG
```

**Windows:**
1. Download Redis from [Redis Download Page](https://redis.io/download)
2. Or use Windows Subsystem for Linux (WSL) and install Redis in WSL

### Step 2: Clone and Setup Project

```bash
# Clone the repository
git clone <repository-url>
cd "Smart Property & Building"

# Create logs directory
mkdir -p logs
mkdir -p backend/logs
mkdir -p backend/uploads
mkdir -p backend/temp
```

### Step 3: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment configuration
cp env.example .env

# Edit environment variables (IMPORTANT!)
nano .env
```

**Important Environment Variables to Configure:**
```env
# Update these required fields:
MONGODB_URI=mongodb://localhost:27017/smart_building_dev
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-jwt-key-at-least-32-characters
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

### Step 4: Frontend Setup

```bash
# Open a new terminal and navigate to frontend
cd frontend

# Install dependencies
npm install

# Copy environment configuration
cp env.example .env

# Edit if needed (usually defaults are fine for development)
nano .env
```

### Step 5: Install PM2 (for Production)

```bash
# Install PM2 globally
sudo npm install -g pm2

# Verify installation
pm2 --version
```

### Step 6: Build Applications

```bash
# Build backend
cd backend
npm run build

# Build frontend (for production)
cd ../frontend
npm run build
```

## 🏃‍♂️ Running the Application

### Development Mode

**Start Backend (Terminal 1):**
```bash
cd backend
npm run dev
```

**Start Frontend (Terminal 2):**
```bash
cd frontend
npm run dev
```

### Production Mode

```bash
# Start with PM2
pm2 start ecosystem.config.js --env production

# Save PM2 configuration
pm2 save

# Set PM2 to start on boot
pm2 startup
```

## 🔧 Configuration Details

### Backend Environment Variables

Create `backend/.env` file with these configurations:

```env
# Server Configuration
NODE_ENV=development
PORT=3000
API_BASE_URL=http://localhost:3000

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/smart_building_dev
REDIS_URL=redis://localhost:6379

# Authentication & Security
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRE=24h
BCRYPT_ROUNDS=12

# CORS Configuration
CORS_ORIGIN=http://localhost:5173

# Email Configuration (Gmail Example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-gmail-app-password
SMTP_FROM=Smart Building System <noreply@smartbuilding.com>

# SMS Configuration (Twilio - Optional)
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_FROM_NUMBER=+1234567890

# Push Notifications (Optional)
VAPID_PUBLIC_KEY=your-vapid-public-key
VAPID_PRIVATE_KEY=your-vapid-private-key
VAPID_SUBJECT=mailto:admin@smartbuilding.com

# IoT Gateway Configuration
MQTT_BROKER_URL=mqtt://localhost:1883
MQTT_USERNAME=gateway
MQTT_PASSWORD=gateway-password

# Logging Configuration
LOG_LEVEL=info
LOG_FILE=logs/app.log
```

### Frontend Environment Variables

Create `frontend/.env` file:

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

## 🔍 Verification

After setup, verify everything is working:

1. **Check Services:**
   ```bash
   # Check if MongoDB is running
   sudo systemctl status mongod
   
   # Check if Redis is running
   sudo systemctl status redis-server
   
   # Test database connections
   mongosh --eval "db.adminCommand('ping')"
   redis-cli ping
   ```

2. **Check Application:**
   - Backend API: http://localhost:3000/health
   - API Documentation: http://localhost:3000/api/docs
   - Frontend: http://localhost:5173

3. **Check Logs:**
   ```bash
   # Backend logs
   tail -f backend/logs/app.log
   
   # PM2 logs (if using PM2)
   pm2 logs smart-building-api
   ```

## 📊 Database Setup

### MongoDB Configuration

1. **Connect to MongoDB:**
   ```bash
   mongosh
   ```

2. **Create Database and User:**
   ```javascript
   use smart_building_dev
   
   db.createUser({
     user: "smartbuilding",
     pwd: "your-secure-password",
     roles: [
       { role: "readWrite", db: "smart_building_dev" }
     ]
   })
   ```

3. **Update connection string in .env:**
   ```env
   MONGODB_URI=mongodb://smartbuilding:your-secure-password@localhost:27017/smart_building_dev
   ```

### Redis Configuration

1. **Secure Redis (Optional):**
   ```bash
   sudo nano /etc/redis/redis.conf
   ```

2. **Add password protection:**
   ```
   requirepass your-redis-password
   ```

3. **Restart Redis:**
   ```bash
   sudo systemctl restart redis-server
   ```

4. **Update connection string:**
   ```env
   REDIS_URL=redis://:your-redis-password@localhost:6379
   ```

## 🚀 Production Deployment

### Using PM2

1. **Configure ecosystem.config.js:**
   ```javascript
   module.exports = {
     apps: [{
       name: 'smart-building-api',
       script: './backend/dist/app.js',
       instances: 'max',
       exec_mode: 'cluster',
       env_production: {
         NODE_ENV: 'production'
       }
     }]
   };
   ```

2. **Deploy:**
   ```bash
   # Build applications
   npm run build:backend
   npm run build:frontend
   
   # Start with PM2
   pm2 start ecosystem.config.js --env production
   pm2 save
   pm2 startup
   ```

### Using Nginx (Frontend)

1. **Install Nginx:**
   ```bash
   sudo apt update
   sudo apt install nginx
   ```

2. **Configure site:**
   ```bash
   sudo nano /etc/nginx/sites-available/smart-building
   ```

3. **Nginx configuration:**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           root /var/www/smart-building;
           try_files $uri $uri/ /index.html;
       }
       
       location /api/ {
           proxy_pass http://localhost:3000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```

4. **Enable site:**
   ```bash
   sudo ln -s /etc/nginx/sites-available/smart-building /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   
   # Copy frontend files
   sudo mkdir -p /var/www/smart-building
   sudo cp -r frontend/dist/* /var/www/smart-building/
   ```

## 🛠️ Troubleshooting

### Common Issues

1. **Port already in use:**
   ```bash
   # Find process using port 3000
   lsof -i :3000
   
   # Kill process if needed
   kill -9 <PID>
   ```

2. **MongoDB connection failed:**
   ```bash
   # Check if MongoDB is running
   sudo systemctl status mongod
   
   # Start if not running
   sudo systemctl start mongod
   
   # Check logs
   sudo journalctl -u mongod
   ```

3. **Redis connection failed:**
   ```bash
   # Check if Redis is running
   sudo systemctl status redis-server
   
   # Start if not running
   sudo systemctl start redis-server
   
   # Test connection
   redis-cli ping
   ```

4. **Permission issues:**
   ```bash
   # Fix npm permissions
   sudo chown -R $(whoami) ~/.npm
   
   # Fix project permissions
   sudo chown -R $(whoami) .
   ```

5. **Build failures:**
   ```bash
   # Clear npm cache
   npm cache clean --force
   
   # Delete node_modules and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

### Getting Help

If you encounter issues:

1. Check the application logs
2. Verify all services are running
3. Ensure environment variables are correctly set
4. Check firewall settings if accessing remotely
5. Refer to the API documentation at http://localhost:3000/api/docs

For additional support, refer to the main README.md file or create an issue in the project repository.



