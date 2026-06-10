# AntiGravity - Complete Internet Resilience Integration Guide

## Quick Start

### 1. Backend Setup

```bash
cd Social-Media-App/backend

# Copy env template
cp .env.example .env

# Install dependencies
npm install

# Start server with error handling
npm start
```

### 2. Frontend Setup

```bash
cd Social-Media-App/frontend

# Copy env template
cp .env.example .env

# Install dependencies
npm install

# Start dev server
npm run dev
```

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                   Frontend (React + Vite)                   │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ App.jsx (with Error Boundary & Network Monitoring)  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ NetworkStatusIndicator (Shows offline/slow 3G/etc)  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ ConnectivityManager (Queues failed requests)         │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ apiWithRetry (Axios with retry + error mapping)     │  │
│  │ - Exponential backoff                               │  │
│  │ - Error categorization                              │  │
│  │ - Automatic token refresh                           │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                          ↓ (HTTP/HTTPS)
┌─────────────────────────────────────────────────────────────┐
│                   Backend (Express.js)                       │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ requestTimeout Middleware (30s default)             │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Rate Limiting Middleware                            │  │
│  │ - API: 100/15min                                    │  │
│  │ - Auth: 5/15min                                     │  │
│  │ - Messages: 30/min                                  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Custom Error Handler (10+ error types)              │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Circuit Breaker (for external services)             │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Database Recovery (auto-reconnect)                  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Logging & Monitoring                                │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                          ↓ (TCP)
┌─────────────────────────────────────────────────────────────┐
│                     MongoDB                                  │
└─────────────────────────────────────────────────────────────┘
```

## Component Integration

### Frontend Components

#### ErrorBoundary
```javascript
// Catches all JavaScript errors in the component tree
// Shows error modal with retry option
// Prevents entire app from crashing

import ErrorBoundary from './components/ErrorBoundary';

<ErrorBoundary>
  <YourComponent />
</ErrorBoundary>
```

#### NetworkStatusIndicator
```javascript
// Displays connection status at top (offline) and bottom-right (speed)
// Shows different colors based on connection speed
// Auto-hides when online on fast connection

import NetworkStatusIndicator from './components/NetworkStatusIndicator';

<NetworkStatusIndicator /> // Add to App.jsx
```

#### ConnectivityManager
```javascript
// Manages offline request queue
// Shows pending request count
// Warns about slow connections
// Retries failed requests when back online

import ConnectivityManager from './components/ConnectivityManager';

<ConnectivityManager /> // Add to App.jsx
```

### API Service Integration

```javascript
// Use apiWithRetry instead of regular axios

import api from './services/apiWithRetry';

// Automatic retry on failure
const response = await api.get('/users');

// Manual retry with custom config
const result = await api.get('/posts', {
  retry: 5, // override default 3
  timeout: 20000, // override default 10000
});

// Error handling
try {
  await api.post('/messages', data);
} catch (error) {
  // Error is already categorized
  console.log(error.errorType); // 'timeout', 'network', 'server', etc
  console.log(error.message); // User-friendly message
}
```

## Backend Integration

### In server.js

```javascript
import express from 'express';
import DatabaseRecovery from './utils/databaseRecovery.js';
import { errorHandler, notFoundHandler, asyncHandler } from './utils/errorHandler.js';
import { requestLogger, PerformanceMonitor } from './utils/monitoring.js';
import {
  apiLimiter,
  authLimiter,
  requestTimeout,
  healthCheck,
} from './middleware/resilience.js';

const app = express();
const dbRecovery = new DatabaseRecovery();

// Middleware
app.use(requestLogger);
app.use(requestTimeout(30000));
app.use('/api/', apiLimiter);

// Health check
app.get('/health', healthCheck);

// Routes
app.use('/api/auth', authLimiter, authRoutes);
// ... other routes

// Error handling (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

// Database connection with auto-recovery
await dbRecovery.connect(process.env.MONGODB_URI);
dbRecovery.setupAutoReconnect();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

### In Route Handlers

```javascript
import { asyncHandler, ValidationError } from '../utils/errorHandler.js';
import { authLimiter } from '../middleware/resilience.js';

// Use asyncHandler to catch async errors
router.post('/login', authLimiter, asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validation throws automatically caught
  if (!email || !password) {
    throw new ValidationError('Email and password required');
  }

  const user = await User.findOne({ email });
  if (!user) {
    throw new AuthenticationError('Invalid credentials');
  }

  // ... rest of logic
  res.json({ token: generateToken(user) });
}));
```

## Error Handling Flow

```
User Action
    ↓
[Frontend API Call]
    ↓
apiWithRetry with backoff retry logic
    ↓
[Success] → Return data → UI Update
    ↓
[Failure after retries] → Categorize error → User gets friendly message
    ↓
[Offline] → Queue request → Show pending badge
    ↓
[Back Online] → Retry queued requests → Show completion
```

## Network Issue Scenarios

### Scenario 1: Offline (No Internet)

```
1. Window.offline event fires
2. NetworkStatusIndicator shows red offline banner
3. User attempts to load posts
4. apiWithRetry detects offline → queues request
5. ConnectivityManager shows "1 pending request"
6. User gets back online
7. Window.online event fires
8. ConnectivityManager auto-retries queued request
9. Post data loads successfully
```

### Scenario 2: Slow 3G Connection

```
1. navigator.connection reports 3g
2. NetworkStatusIndicator shows yellow "3G" indicator
3. User loads reels (video heavy)
4. Backend enforces 30s timeout
5. Video takes 25s to load
6. ConnectivityManager shows "Slow connection" warning
7. User can manually refresh or wait
8. Component handles graceful degradation
```

### Scenario 3: Server Error (500)

```
1. Frontend makes request to /api/users
2. Backend hits database error → throws DatabaseError
3. errorHandler catches it → logs to file
4. Returns 500 with error type 'DATABASE_ERROR'
5. Frontend apiWithRetry maps error → "Service unavailable"
6. NetworkErrorOverlay shows error with retry button
7. User clicks retry
8. Backend now has database recovered
9. Request succeeds on retry
```

### Scenario 4: Rate Limit Hit (429)

```
1. User spam-clicks send button (sends 31 messages in 60 sec)
2. 31st request hits messageLimiter (max 30/min)
3. Handler throws RateLimitError
4. Frontend gets 429 response
5. apiWithRetry does NOT retry 429
6. NetworkErrorOverlay shows "Too many requests, try again in 45s"
7. User waits or refreshes page
```

## Monitoring & Debugging

### Check Application Health

```bash
# Frontend health
curl http://localhost:3000/

# Backend health
curl http://localhost:5001/health

# Response:
# {
#   "status": "OK",
#   "timestamp": "2024-01-15T10:30:00Z",
#   "uptime": 3600,
#   "environment": "development",
#   "services": {
#     "database": "OK"
#   }
# }
```

### View Backend Logs

```bash
# Watch error logs
tail -f logs/error-*.log

# Watch info logs
tail -f logs/info-*.log

# Search logs
grep "DatabaseError" logs/error-*.log
```

### Browser DevTools

```javascript
// In Console:

// Check network status
console.log(navigator.onLine); // true/false

// Check connection speed
console.log(navigator.connection.effectiveType); // 4g, 3g, 2g, slow-4g

// Check service worker
navigator.serviceWorker.getRegistrations()
```

### Performance Monitoring

```javascript
// In backend route:
const monitor = new PerformanceMonitor();
monitor.startTimer('db-query');
const users = await User.find();
monitor.endTimer('db-query');
// Logs: "Slow operation detected: db-query took 6234ms"
```

## Best Practices Checklist

### Frontend
- [ ] Use `apiWithRetry` for all API calls
- [ ] Wrap components in ErrorBoundary
- [ ] Include NetworkStatusIndicator and ConnectivityManager
- [ ] Handle error responses appropriately
- [ ] Show loading states during requests
- [ ] Queue requests when offline
- [ ] Test with DevTools throttling (Slow 3G, Offline)

### Backend
- [ ] Use `asyncHandler` for all async routes
- [ ] Apply rate limiting to sensitive endpoints
- [ ] Throw custom error classes
- [ ] Log all errors with context
- [ ] Setup database auto-reconnect
- [ ] Use circuit breaker for external services
- [ ] Test with health check endpoint
- [ ] Monitor logs regularly

## Testing Resilience

### Test Offline Scenario

```javascript
// In Chrome DevTools → Network tab
// 1. Set throttling to "Offline"
// 2. Perform actions (click like, send message, etc.)
// 3. Verify error handling
// 4. Set throttling to "Online"
// 5. Verify recovery
```

### Test Rate Limiting

```bash
# Send 31 messages in quick succession
for i in {1..31}; do
  curl -X POST http://localhost:5001/api/messages \
    -H "Content-Type: application/json" \
    -d '{"text": "Test"}' &
done

# Check 30th succeeds, 31st gets 429
```

### Test Database Failure

```bash
# Stop MongoDB
sudo systemctl stop mongod

# Attempt API call → Gets error
curl http://localhost:5001/api/users

# Start MongoDB
sudo systemctl start mongod

# Backend auto-reconnects (check logs)
# Next API call succeeds
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Offline banner always shown | Check `navigator.onLine` in DevTools console |
| Requests not retrying | Verify `apiWithRetry` is imported, check console for errors |
| Rate limiting too strict | Adjust limits in `middleware/resilience.js` |
| Database won't reconnect | Check MongoDB URI in `.env`, verify network |
| Errors not logged | Check `logs/` directory exists and is writable |
| Circuit breaker always open | Check external service health, reduce failure threshold |
| Timeouts too frequent | Increase timeout value, check network speed |

## Production Deployment

1. **Environment Variables**: Copy `.env.example` to `.env` and update all values
2. **Enable Monitoring**: Set up Sentry/Datadog integration
3. **Setup Alerts**: Configure email alerts for critical errors
4. **Database Backups**: Enable MongoDB backup strategy
5. **CDN**: Configure CloudFlare/AWS CloudFront for static assets
6. **Rate Limiting**: Adjust limits based on expected traffic
7. **SSL/TLS**: Ensure HTTPS is enabled
8. **Health Checks**: Setup automated health check monitoring
9. **Load Testing**: Test with 1000+ concurrent users
10. **Documentation**: Generate API docs with Swagger/OpenAPI

## Support Resources

- Frontend: [INTERNET_ISSUES.md](./INTERNET_ISSUES.md)
- Backend: [BACKEND_ERROR_HANDLING.md](./backend/BACKEND_ERROR_HANDLING.md)
- API: Check `/health` endpoint
- Logs: Check `logs/` directory
