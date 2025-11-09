# Smart Building System - Quick Start Guide

## 🚀 Quick Fix for the Current Issue

The backend server is trying to start but can't connect to required services. Here's how to fix it:

### 1. Install and Start Required Services

#### MongoDB (Required)
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install -y mongodb
sudo systemctl start mongodb
sudo systemctl enable mongodb

# Check if MongoDB is running
sudo systemctl status mongodb
# OR
ps aux | grep mongod
```

#### Redis (Required)  
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install -y redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server

# Check if Redis is running
sudo systemctl status redis-server
# OR
redis-cli ping  # Should return PONG
```

#### Alternative: Use Docker for Services Only
If you don't want to install MongoDB/Redis directly:
```bash
# Start only the required services
docker run -d --name mongodb -p 27017:27017 mongo:6.0
docker run -d --name redis -p 6379:6379 redis:7-alpine

# Check if running
docker ps
```

### 2. Configure Backend Environment

```bash
cd backend

# Make sure .env exists
cp env.example .env

# Edit the .env file - key settings:
nano .env
```

**Important .env settings:**
```env
# Database (use these if MongoDB/Redis are running locally)
MONGODB_URI=mongodb://localhost:27017/smart_building_dev
REDIS_URL=redis://localhost:6379

# Basic settings
NODE_ENV=development
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# CORS (for frontend connection)
CORS_ORIGIN=http://localhost:5173
```

### 3. Start the Backend

```bash
# From the backend directory
cd backend
npm run start:dev

# OR from the root directory  
npm run dev:backend
```

### 4. Test the Backend

```bash
# Test health endpoint
curl http://localhost:3000/health

# OR use our test script
node test-backend.js
```

### 5. Expected Output

When working correctly, you should see:
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 123.45,
  "environment": "development"
}
```

## 🛠️ Troubleshooting

### Backend Won't Start
1. **Check MongoDB**: `sudo systemctl status mongodb`
2. **Check Redis**: `redis-cli ping`
3. **Check Port**: `lsof -i :3000` (kill any other processes using port 3000)
4. **Check Logs**: Look at `backend/logs/app.log` if it exists

### "ECONNREFUSED" Error
- MongoDB or Redis is not running
- Wrong connection URLs in .env file
- Firewall blocking connections

### "Module Not Found" Errors
```bash
cd backend
rm -rf node_modules package-lock.json
npm install
```

### Port Already in Use
```bash
# Find process using port 3000
lsof -i :3000

# Kill the process (replace PID with actual number)
kill -9 <PID>
```

## 🎯 Quick Commands Reference

```bash
# Full setup (run these in order)
sudo systemctl start mongodb redis-server
cd backend && npm install
cp env.example .env
npm run start:dev

# Test everything is working
curl http://localhost:3000/health
```

## 📝 Next Steps After Backend is Running

1. **Install Frontend Dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Start Frontend**:
   ```bash
   npm run dev
   ```

3. **Access the Application**:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000
   - API Docs: http://localhost:3000/api/docs

The system should now be fully operational! 🎉



