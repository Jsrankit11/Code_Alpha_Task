# Backend Error Handling & Resilience Guide

## Overview

The AntiGravity Social Media App includes comprehensive backend error handling and resilience features to ensure reliable service delivery even under challenging network conditions.

## Error Classes

### Available Error Types

```javascript
import {
  APIError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  ServerError,
  RateLimitError,
  TimeoutError,
  DatabaseError,
  ExternalServiceError,
} from './utils/errorHandler.js';
```

### Usage Examples

```javascript
// Validation error
if (!email.includes('@')) {
  throw new ValidationError('Invalid email format');
}

// Authentication error
if (!token) {
  throw new AuthenticationError('Token missing');
}

// Not found error
const user = await User.findById(userId);
if (!user) {
  throw new NotFoundError('User not found');
}

// Rate limit error
if (requestCount > limit) {
  throw new RateLimitError('Too many requests');
}
```

## Middleware Integration

### In server.js

```javascript
import { errorHandler, notFoundHandler, asyncHandler } from './middleware/error.js';
import { requestLogger } from './utils/monitoring.js';
import { apiLimiter, requestTimeout } from './middleware/resilience.js';

// Apply middleware
app.use(requestLogger); // Logging
app.use(requestTimeout(30000)); // 30s timeout
app.use('/api/', apiLimiter); // Rate limiting

// Your routes here

// Error handlers (must be last)
app.use(notFoundHandler);
app.use(errorHandler);
```

### Using asyncHandler

```javascript
import { asyncHandler } from './middleware/error.js';

router.get('/users/:id', asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new NotFoundError('User not found');
  res.json(user);
}));
```

## Rate Limiting

### Configure Rate Limiters

```javascript
import {
  apiLimiter,
  authLimiter,
  searchLimiter,
  uploadLimiter,
  messageLimiter,
} from './middleware/resilience.js';

// Apply to specific routes
app.post('/login', authLimiter, loginController);
app.get('/search', searchLimiter, searchController);
app.post('/upload', uploadLimiter, uploadController);
app.post('/messages', messageLimiter, sendMessageController);
```

## Circuit Breaker Pattern

### For External Services

```javascript
import { CircuitBreaker } from './middleware/resilience.js';

// Example: Cloudinary service
const cloudinaryUpload = new CircuitBreaker(
  async (file) => {
    // Cloudinary upload logic
    return cloudinary.uploader.upload(file);
  },
  {
    failureThreshold: 5,
    successThreshold: 2,
    timeout: 60000,
  }
);

// Usage
try {
  const result = await cloudinaryUpload.call(file);
} catch (error) {
  console.error('Service unavailable:', error.message);
}
```

## Retry Mechanism

### Automatic Retry

```javascript
import { retryWithBackoff } from './middleware/resilience.js';

// Example: Database operation
const result = await retryWithBackoff(
  async () => {
    return await User.find({ active: true });
  },
  3, // max retries
  1000 // base delay (ms)
);
```

### Connection Retry Handler

```javascript
import { connectionRetryHandler } from './middleware/resilience.js';

// Example
const user = await connectionRetryHandler(
  async () => {
    return await User.findById(userId);
  },
  3 // max retries
);
```

## Database Recovery

### Auto-Reconnection

```javascript
import DatabaseRecovery from './utils/databaseRecovery.js';

const dbRecovery = new DatabaseRecovery();

// Connect with automatic retries
await dbRecovery.connect(process.env.MONGODB_URI);

// Setup auto-reconnect on disconnect
dbRecovery.setupAutoReconnect();
```

### Health Checks

```javascript
// Endpoint
app.get('/health', healthCheck);

// Manual check
const health = await dbRecovery.checkHealth();
console.log(health);
// Output:
// {
//   status: 'healthy',
//   database: 'connected',
//   timestamp: Date,
//   ping: { ok: 1 }
// }
```

## Logging & Monitoring

### Error Logging

```javascript
import logger from './utils/logger.js';
import { logNetworkError, PerformanceMonitor } from './utils/monitoring.js';

// Log info
logger.info('User created', { userId: user._id });

// Log warnings
logger.warn('High memory usage', { memory: process.memoryUsage() });

// Log errors
logger.error('Database query failed', { query: 'findById', error: err });

// Log network errors
logNetworkError(error, { path: '/api/users', method: 'GET', userId });
```

### Performance Monitoring

```javascript
const monitor = new PerformanceMonitor();

// Start timer
monitor.startTimer('db-query');
const users = await User.find();
const duration = monitor.endTimer('db-query');

console.log(`Query took ${duration}ms`);
```

## Common Error Scenarios

### Scenario 1: Database Connection Lost

**Problem**: Database becomes unavailable during request

**Solution**:
```javascript
const dbRecovery = new DatabaseRecovery();
dbRecovery.setupAutoReconnect(); // Add to server startup

// Manual reconnect in route
router.post('/retry-connection', async (req, res, next) => {
  try {
    await dbRecovery.reconnect();
    res.json({ success: true, message: 'Reconnected' });
  } catch (error) {
    next(new ServerError('Failed to reconnect'));
  }
});
```

### Scenario 2: External Service Timeout

**Problem**: Cloudinary upload times out

**Solution**:
```javascript
const uploadWithRetry = new CircuitBreaker(
  cloudinaryUploadFn,
  { failureThreshold: 3, timeout: 30000 }
);

try {
  const result = await uploadWithRetry.call(file);
} catch (error) {
  throw new ExternalServiceError('Upload failed');
}
```

### Scenario 3: Rate Limit Hit

**Problem**: User makes too many requests

**Solution**:
```javascript
// Frontend handles 429 response
app.use(apiLimiter); // Apply rate limiting

// Custom response
app.use((err, req, res, next) => {
  if (err instanceof RateLimitError) {
    res.status(429).json({
      success: false,
      message: 'Too many requests',
      retryAfter: req.rateLimit.resetTime,
    });
  } else {
    next(err);
  }
});
```

## Best Practices

### 1. Always Use asyncHandler
```javascript
// ✓ Good
router.get('/users', asyncHandler(userController));

// ✗ Bad
router.get('/users', userController); // Unhandled rejections
```

### 2. Create Specific Error Messages
```javascript
// ✓ Good
throw new NotFoundError(`User with ID ${userId} not found`);

// ✗ Bad
throw new Error('Error');
```

### 3. Log Important Events
```javascript
logger.info('User logged in', { userId: user._id, ip: req.ip });
logger.error('Login failed', { email, error: err.message });
```

### 4. Use Circuit Breaker for External Services
```javascript
// ✓ Good - prevents cascading failures
const serviceCall = new CircuitBreaker(externalServiceFn);

// ✗ Bad - can cause cascading failures
const result = await externalServiceFn();
```

### 5. Set Appropriate Timeouts
```javascript
// ✓ Good
app.use(requestTimeout(30000)); // 30 seconds

// ✗ Bad
app.use(requestTimeout(1000)); // Too short, causes false failures
```

## Deployment Checklist

- [ ] All custom error classes imported
- [ ] asyncHandler used on all async routes
- [ ] Rate limiting applied to endpoints
- [ ] Circuit breaker configured for external services
- [ ] Database auto-reconnect setup
- [ ] Logging configured
- [ ] Error handler middleware last in chain
- [ ] Health check endpoint available
- [ ] Timeout values appropriate
- [ ] Monitoring and alerts configured

## Troubleshooting

### Errors Not Caught
- Ensure asyncHandler wraps async functions
- Verify error handler is last middleware

### Rate Limiting Not Working
- Check rate limit middleware order
- Verify Redis (if using persistent rate limits)

### Database Recovery Failing
- Check MongoDB URI
- Verify network connectivity
- Check firewall rules

### Slow Operations
- Check performance monitor logs
- Review database indexes
- Check external service latency
