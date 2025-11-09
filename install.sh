#!/bin/bash

# Smart Building Management System - Installation Script
# This script automates the installation and setup process

set -e

echo "🏗️  Smart Building Management System - Installation Script"
echo "========================================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Node.js is installed
check_nodejs() {
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js v18 or higher."
        echo "Visit: https://nodejs.org/"
        exit 1
    fi
    
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        print_error "Node.js version must be 18 or higher. Current version: $(node -v)"
        exit 1
    fi
    
    print_status "Node.js version: $(node -v) ✓"
}

# Check if npm is installed
check_npm() {
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed. Please install npm."
        exit 1
    fi
    
    print_status "npm version: $(npm -v) ✓"
}

# Check if MongoDB is running
check_mongodb() {
    if ! pgrep -x "mongod" > /dev/null; then
        print_warning "MongoDB is not running. Please start MongoDB."
        echo "Ubuntu/Debian: sudo systemctl start mongod"
        echo "macOS: brew services start mongodb/brew/mongodb-community"
        read -p "Press Enter when MongoDB is running..."
    fi
    
    # Try to connect to MongoDB
    if command -v mongosh &> /dev/null; then
        if mongosh --eval "db.adminCommand('ping')" --quiet > /dev/null 2>&1; then
            print_status "MongoDB connection: ✓"
        else
            print_error "Cannot connect to MongoDB. Please check if it's running on localhost:27017"
            exit 1
        fi
    else
        print_warning "mongosh not found. Assuming MongoDB is running..."
    fi
}

# Check if Redis is running
check_redis() {
    if ! pgrep -x "redis-server" > /dev/null; then
        print_warning "Redis is not running. Please start Redis."
        echo "Ubuntu/Debian: sudo systemctl start redis-server"
        echo "macOS: brew services start redis"
        read -p "Press Enter when Redis is running..."
    fi
    
    # Try to connect to Redis
    if command -v redis-cli &> /dev/null; then
        if redis-cli ping > /dev/null 2>&1; then
            print_status "Redis connection: ✓"
        else
            print_error "Cannot connect to Redis. Please check if it's running on localhost:6379"
            exit 1
        fi
    else
        print_warning "redis-cli not found. Assuming Redis is running..."
    fi
}

# Install backend dependencies
install_backend() {
    print_status "Installing backend dependencies..."
    
    cd backend
    
    # Copy environment file if it doesn't exist
    if [ ! -f .env ]; then
        if [ -f env.example ]; then
            cp env.example .env
            print_status "Created .env file from env.example"
        else
            print_warning ".env file not found. Please create one manually."
        fi
    fi
    
    # Create logs directory
    mkdir -p logs
    
    # Install dependencies
    npm install
    
    print_status "Backend dependencies installed ✓"
    
    cd ..
}

# Install frontend dependencies
install_frontend() {
    print_status "Installing frontend dependencies..."
    
    cd frontend
    
    # Copy environment file if it doesn't exist
    if [ ! -f .env ]; then
        if [ -f env.example ]; then
            cp env.example .env
            print_status "Created .env file from env.example"
        else
            print_warning ".env file not found. Please create one manually."
        fi
    fi
    
    # Install dependencies
    npm install
    
    print_status "Frontend dependencies installed ✓"
    
    cd ..
}

# Install PM2 globally
install_pm2() {
    if ! command -v pm2 &> /dev/null; then
        print_status "Installing PM2 process manager..."
        npm install -g pm2
        print_status "PM2 installed ✓"
    else
        print_status "PM2 already installed ✓"
    fi
}

# Create necessary directories
create_directories() {
    print_status "Creating necessary directories..."
    
    mkdir -p logs
    mkdir -p backend/logs
    mkdir -p backend/uploads
    mkdir -p backend/temp
    
    print_status "Directories created ✓"
}

# Build applications
build_apps() {
    print_status "Building applications..."
    
    # Build backend
    cd backend
    npm run build
    cd ..
    
    print_status "Applications built ✓"
}

# Main installation process
main() {
    echo "Starting installation process..."
    echo ""
    
    # Pre-flight checks
    print_status "Performing pre-flight checks..."
    check_nodejs
    check_npm
    check_mongodb
    check_redis
    
    echo ""
    
    # Installation steps
    create_directories
    install_backend
    install_frontend
    install_pm2
    build_apps
    
    echo ""
    print_status "Installation completed successfully! 🎉"
    echo ""
    echo "Next steps:"
    echo "1. Configure environment variables in backend/.env and frontend/.env"
    echo "2. Start development servers:"
    echo "   Backend:  cd backend && npm run dev"
    echo "   Frontend: cd frontend && npm run dev"
    echo ""
    echo "3. For production deployment:"
    echo "   pm2 start ecosystem.config.js --env production"
    echo ""
    echo "Access your application:"
    echo "- Frontend: http://localhost:5173"
    echo "- Backend API: http://localhost:3000"
    echo "- API Documentation: http://localhost:3000/api/docs"
}

# Run the installation
main "$@"



