import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

interface DatabaseConfig {
  MONGODB_URI: string;
  options: mongoose.ConnectOptions;
}

export const databaseConfig: DatabaseConfig = {
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/smart_building_dev',
  options: {
    maxPoolSize: 10, // Maintain up to 10 socket connections
    serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
    socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    bufferMaxEntries: 0, // Disable mongoose buffering
    bufferCommands: false, // Disable mongoose buffering
    maxIdleTimeMS: 30000, // Close connections after 30 seconds of inactivity
  },
};

// Database connection function
export const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(databaseConfig.MONGODB_URI, databaseConfig.options);
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    // Don't exit in development - allow the app to continue without DB
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};

// MongoDB connection event handlers
mongoose.connection.on('connected', () => {
  console.log('MongoDB connected successfully');
});

mongoose.connection.on('error', (error) => {
  console.error('MongoDB connection error:', error);
});

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('MongoDB connection closed through app termination');
  process.exit(0);
});

export default databaseConfig;
