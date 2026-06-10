import mongoose from 'mongoose';

// Custom error classes
export class APIError extends Error {
  constructor(message, statusCode = 500, errorType = 'ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.errorType = errorType;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends APIError {
  constructor(message) {
    super(message, 400, 'VALIDATION_ERROR');
  }
}

export class AuthenticationError extends APIError {
  constructor(message = 'Authentication failed') {
    super(message, 401, 'AUTHENTICATION_ERROR');
  }
}

export class AuthorizationError extends APIError {
  constructor(message = 'Not authorized') {
    super(message, 403, 'AUTHORIZATION_ERROR');
  }
}

export class NotFoundError extends APIError {
  constructor(message = 'Resource not found') {
    super(message, 404, 'NOT_FOUND_ERROR');
  }
}

export class ConflictError extends APIError {
  constructor(message) {
    super(message, 409, 'CONFLICT_ERROR');
  }
}

export class ServerError extends APIError {
  constructor(message = 'Internal server error') {
    super(message, 500, 'SERVER_ERROR');
  }
}

export class RateLimitError extends APIError {
  constructor(message = 'Too many requests') {
    super(message, 429, 'RATE_LIMIT_ERROR');
  }
}

export class TimeoutError extends APIError {
  constructor(message = 'Request timeout') {
    super(message, 408, 'TIMEOUT_ERROR');
  }
}

export class DatabaseError extends APIError {
  constructor(message = 'Database error') {
    super(message, 500, 'DATABASE_ERROR');
  }
}

export class ExternalServiceError extends APIError {
  constructor(message = 'External service unavailable') {
    super(message, 503, 'EXTERNAL_SERVICE_ERROR');
  }
}

// Error handler middleware
export const errorHandler = (err, req, res, next) => {
  console.error('Error:', {
    message: err.message,
    statusCode: err.statusCode || 500,
    errorType: err.errorType || 'UNKNOWN',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    path: req.path,
    method: req.method,
    timestamp: new Date(),
  });

  // Handle specific error types
  if (err instanceof mongoose.ValidationError) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errorType: 'VALIDATION_ERROR',
      details: Object.keys(err.errors).map((key) => ({
        field: key,
        message: err.errors[key].message,
      })),
    });
  }

  if (err instanceof mongoose.CastError) {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format',
      errorType: 'INVALID_ID',
    });
  }

  // Handle custom API errors
  if (err instanceof APIError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errorType: err.errorType,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token',
      errorType: 'INVALID_TOKEN',
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token expired',
      errorType: 'TOKEN_EXPIRED',
    });
  }

  // Handle generic errors
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    errorType: err.errorType || 'SERVER_ERROR',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

// Not found handler
export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    errorType: 'NOT_FOUND',
    path: req.path,
  });
};

// Async error wrapper
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
