import logger from './logger.js';

// Network error logger
export const logNetworkError = (error, context = {}) => {
  const errorData = {
    timestamp: new Date(),
    message: error.message,
    stack: error.stack,
    type: error.errorType || 'NETWORK_ERROR',
    context: {
      path: context.path,
      method: context.method,
      userId: context.userId,
      ...context,
    },
    ...(!process.env.NODE_ENV === 'production' && { fullError: error }),
  };

  logger.error('Network Error:', errorData);
};

// Request logger
export const requestLogger = (req, res, next) => {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const log = {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      timestamp: new Date(),
    };

    if (res.statusCode >= 400) {
      logger.warn('Request Error:', log);
    } else {
      logger.info('Request:', log);
    }
  });

  next();
};

// Error alerting system
export const alertOnCriticalError = (error, context = {}) => {
  const criticalErrors = ['DATABASE_ERROR', 'SERVER_ERROR', 'EXTERNAL_SERVICE_ERROR'];

  if (criticalErrors.includes(error.errorType)) {
    logger.error('CRITICAL ERROR - ALERT REQUIRED', {
      error: error.message,
      type: error.errorType,
      context,
      timestamp: new Date(),
    });

    // Send alert (email, Slack, etc.)
    // sendAlert(`Critical Error: ${error.message}`);
  }
};

// Performance monitoring
export class PerformanceMonitor {
  constructor() {
    this.metrics = {};
  }

  startTimer(label) {
    this.metrics[label] = {
      startTime: Date.now(),
      name: label,
    };
  }

  endTimer(label) {
    if (!this.metrics[label]) {
      logger.warn(`No timer found for label: ${label}`);
      return;
    }

    const duration = Date.now() - this.metrics[label].startTime;
    this.metrics[label].duration = duration;

    if (duration > 5000) {
      logger.warn(`Slow operation detected: ${label} took ${duration}ms`);
    }

    return duration;
  }

  getMetrics() {
    return this.metrics;
  }
}

export default logger;
