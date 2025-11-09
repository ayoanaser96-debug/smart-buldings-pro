import { Request, Response, NextFunction } from 'express';
import { ValidationError } from 'express-validator';
import mongoose from 'mongoose';
import { logger } from '../utils/logger';
import { environmentConfig } from '../config/environment';

interface CustomError extends Error {
  statusCode?: number;
  code?: string | number;
  errors?: any;
  keyPattern?: any;
  keyValue?: any;
}

interface ErrorResponse {
  error: string;
  message: string;
  details?: any;
  stack?: string;
  requestId?: string;
}

/**
 * Global error handling middleware
 * Catches all errors and returns appropriate HTTP responses
 */
export const errorHandler = (
  err: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  logger.error({
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user?.id,
  });

  // Mongoose bad ObjectId
  if (err.name === 'CastError' && (err as any).kind === 'ObjectId') {
    const message = 'Resource not found';
    error = createError(message, 404);
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    const message = `Duplicate field value for ${field}`;
    error = createError(message, 400);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values((err as mongoose.Error.ValidationError).errors)
      .map((val: any) => val.message)
      .join(', ');
    error = createError(message, 400);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error = createError(message, 401);
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = createError(message, 401);
  }

  // Express validator errors
  if (err.name === 'ValidationError' && Array.isArray(err.errors)) {
    const message = 'Validation failed';
    const details = err.errors.map((error: ValidationError) => ({
      field: error.param,
      message: error.msg,
      value: error.value,
    }));
    error = createError(message, 400, details);
  }

  // MongoDB connection errors
  if (err.name === 'MongoError' || err.name === 'MongooseError') {
    const message = 'Database connection error';
    error = createError(message, 500);
  }

  // Redis connection errors
  if (err.message?.includes('Redis') || err.message?.includes('ECONNREFUSED')) {
    const message = 'Cache service unavailable';
    error = createError(message, 503);
  }

  // File upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    const message = 'File too large';
    error = createError(message, 413);
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    const message = 'Too many files';
    error = createError(message, 413);
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    const message = 'Unexpected file field';
    error = createError(message, 400);
  }

  // Rate limiting errors
  if (err.name === 'TooManyRequestsError') {
    const message = 'Too many requests';
    error = createError(message, 429);
  }

  // Default to 500 server error
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal server error';

  const errorResponse: ErrorResponse = {
    error: getErrorType(statusCode),
    message,
  };

  // Add error details in development
  if (environmentConfig.NODE_ENV === 'development') {
    errorResponse.stack = err.stack;
    if (error.errors) {
      errorResponse.details = error.errors;
    }
  }

  // Add request ID for tracking
  if (req.headers['x-request-id']) {
    errorResponse.requestId = req.headers['x-request-id'] as string;
  }

  res.status(statusCode).json(errorResponse);
};

/**
 * Create a standardized error object
 */
function createError(message: string, statusCode: number, details?: any): CustomError {
  const error: CustomError = new Error(message);
  error.statusCode = statusCode;
  if (details) {
    error.errors = details;
  }
  return error;
}

/**
 * Get error type based on status code
 */
function getErrorType(statusCode: number): string {
  const errorTypes: { [key: number]: string } = {
    400: 'Bad Request',
    401: 'Unauthorized',
    403: 'Forbidden',
    404: 'Not Found',
    405: 'Method Not Allowed',
    409: 'Conflict',
    413: 'Payload Too Large',
    415: 'Unsupported Media Type',
    422: 'Unprocessable Entity',
    429: 'Too Many Requests',
    500: 'Internal Server Error',
    501: 'Not Implemented',
    502: 'Bad Gateway',
    503: 'Service Unavailable',
    504: 'Gateway Timeout',
  };

  return errorTypes[statusCode] || 'Error';
}

/**
 * Async error wrapper for route handlers
 * Automatically catches async errors and passes them to error handler
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * 404 error handler for unmatched routes
 */
export const notFoundHandler = (req: Request, res: Response, next: NextFunction): void => {
  const message = `Route ${req.originalUrl} not found`;
  const error = createError(message, 404);
  next(error);
};

/**
 * Validation error formatter
 */
export const formatValidationErrors = (errors: ValidationError[]): any[] => {
  return errors.map(error => ({
    field: error.param,
    message: error.msg,
    value: error.value,
    location: error.location,
  }));
};

/**
 * HTTP error classes for specific error types
 */
export class BadRequestError extends Error {
  statusCode = 400;
  constructor(message: string) {
    super(message);
    this.name = 'BadRequestError';
  }
}

export class UnauthorizedError extends Error {
  statusCode = 401;
  constructor(message: string = 'Unauthorized') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends Error {
  statusCode = 403;
  constructor(message: string = 'Forbidden') {
    super(message);
    this.name = 'ForbiddenError';
  }
}

export class NotFoundError extends Error {
  statusCode = 404;
  constructor(message: string = 'Not found') {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends Error {
  statusCode = 409;
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

export class ValidationError extends Error {
  statusCode = 422;
  errors: any;
  constructor(message: string, errors?: any) {
    super(message);
    this.name = 'ValidationError';
    this.errors = errors;
  }
}

export class InternalServerError extends Error {
  statusCode = 500;
  constructor(message: string = 'Internal server error') {
    super(message);
    this.name = 'InternalServerError';
  }
}

export default errorHandler;



