import winston from 'winston';
import path from 'path';
import { environmentConfig } from '../config/environment';

// Define log levels
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  verbose: 4,
  debug: 5,
  silly: 6
};

// Define colors for each level
const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  verbose: 'white',
  debug: 'cyan',
  silly: 'grey'
};

// Tell winston that you want to link the colors
winston.addColors(colors);

// Define log format
const format = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.colorize({ all: true }),
  winston.format.printf(
    (info) => `${info.timestamp} ${info.level}: ${info.message}`
  )
);

// Define which transports the logger must use to print out messages
const transports = [
  // Console transport
  new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  })
];

// Add file transport in production
if (environmentConfig.NODE_ENV === 'production') {
  // Create logs directory if it doesn't exist
  const logDir = path.dirname(environmentConfig.LOG_FILE);
  
  transports.push(
    // Error log file
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      ),
      maxsize: 5242880, // 5MB
      maxFiles: 5,
      handleExceptions: true
    }),
    
    // Combined log file
    new winston.transports.File({
      filename: environmentConfig.LOG_FILE,
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      ),
      maxsize: 5242880, // 5MB
      maxFiles: 5
    })
  );
}

// Create the logger instance
const logger = winston.createLogger({
  level: environmentConfig.LOG_LEVEL,
  levels,
  format,
  transports,
  exitOnError: false,
  handleExceptions: true,
  handleRejections: true
});

// Create stream for Morgan HTTP logging
logger.stream = {
  write: (message: string) => {
    logger.http(message.trim());
  }
} as any;

// HTTP request logger middleware
export const httpLogger = (req: any, res: any, next: any) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logData = {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: req.user?.id
    };
    
    if (res.statusCode >= 400) {
      logger.warn(`HTTP ${res.statusCode} ${req.method} ${req.originalUrl}`, logData);
    } else {
      logger.http(`HTTP ${res.statusCode} ${req.method} ${req.originalUrl}`, logData);
    }
  });
  
  next();
};

// Performance monitoring
export const performanceLogger = {
  start: (operation: string) => {
    const startTime = process.hrtime();
    return {
      end: () => {
        const [seconds, nanoseconds] = process.hrtime(startTime);
        const duration = seconds * 1000 + nanoseconds / 1000000; // Convert to milliseconds
        logger.debug(`Performance: ${operation} took ${duration.toFixed(2)}ms`);
        return duration;
      }
    };
  }
};

// Database query logger
export const dbLogger = {
  query: (collection: string, operation: string, duration?: number) => {
    const message = `DB Query: ${collection}.${operation}`;
    if (duration) {
      logger.debug(`${message} (${duration.toFixed(2)}ms)`);
    } else {
      logger.debug(message);
    }
  },
  
  error: (collection: string, operation: string, error: Error) => {
    logger.error(`DB Error: ${collection}.${operation}`, {
      error: error.message,
      stack: error.stack
    });
  }
};

// Security logger
export const securityLogger = {
  authAttempt: (email: string, success: boolean, ip: string, userAgent?: string) => {
    const level = success ? 'info' : 'warn';
    logger[level](`Auth attempt: ${email}`, {
      success,
      ip,
      userAgent,
      timestamp: new Date().toISOString()
    });
  },
  
  permissionDenied: (userId: string, resource: string, action: string, ip: string) => {
    logger.warn(`Permission denied: ${userId}`, {
      resource,
      action,
      ip,
      timestamp: new Date().toISOString()
    });
  },
  
  suspiciousActivity: (description: string, metadata: any) => {
    logger.warn(`Suspicious activity: ${description}`, {
      ...metadata,
      timestamp: new Date().toISOString()
    });
  }
};

// API logger
export const apiLogger = {
  request: (method: string, url: string, userId?: string, body?: any) => {
    logger.http(`API Request: ${method} ${url}`, {
      userId,
      body: environmentConfig.NODE_ENV === 'development' ? body : undefined
    });
  },
  
  response: (method: string, url: string, statusCode: number, duration: number, userId?: string) => {
    const level = statusCode >= 400 ? 'warn' : 'http';
    logger[level](`API Response: ${method} ${url} ${statusCode}`, {
      statusCode,
      duration: `${duration}ms`,
      userId
    });
  },
  
  error: (method: string, url: string, error: Error, userId?: string) => {
    logger.error(`API Error: ${method} ${url}`, {
      error: error.message,
      stack: error.stack,
      userId
    });
  }
};

// Business logic logger
export const businessLogger = {
  deviceEvent: (deviceId: string, event: string, data?: any) => {
    logger.info(`Device Event: ${deviceId} - ${event}`, data);
  },
  
  energyAlert: (siteId: string, alertType: string, value: number, threshold: number) => {
    logger.info(`Energy Alert: ${siteId} - ${alertType}`, {
      value,
      threshold,
      timestamp: new Date().toISOString()
    });
  },
  
  accessEvent: (userId: string, siteId: string, action: string, result: string) => {
    logger.info(`Access Event: ${userId} - ${action}`, {
      siteId,
      result,
      timestamp: new Date().toISOString()
    });
  },
  
  maintenanceEvent: (requestId: string, status: string, userId?: string) => {
    logger.info(`Maintenance Event: ${requestId} - ${status}`, {
      userId,
      timestamp: new Date().toISOString()
    });
  }
};

// System health logger
export const systemLogger = {
  startup: (port: number, environment: string) => {
    logger.info(`System startup on port ${port}`, {
      environment,
      nodeVersion: process.version,
      timestamp: new Date().toISOString()
    });
  },
  
  shutdown: (reason: string) => {
    logger.info(`System shutdown: ${reason}`, {
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    });
  },
  
  healthCheck: (status: 'healthy' | 'unhealthy', services: any) => {
    logger.info(`Health check: ${status}`, services);
  },
  
  memoryUsage: () => {
    const usage = process.memoryUsage();
    logger.debug('Memory usage', {
      rss: `${Math.round(usage.rss / 1024 / 1024)} MB`,
      heapTotal: `${Math.round(usage.heapTotal / 1024 / 1024)} MB`,
      heapUsed: `${Math.round(usage.heapUsed / 1024 / 1024)} MB`,
      external: `${Math.round(usage.external / 1024 / 1024)} MB`
    });
  }
};

export {
  logger,
  levels,
  colors,
  format,
  transports
};

export default logger;



