# Internet & Connectivity Issues - Troubleshooting Guide

## Frontend Issues

### 1. Network Status Detection
- **Hook**: `useNetworkStatus()`
- Detects online/offline status
- Monitors connection speed (2g, 3g, 4g, slow-4g)
- Tracks last online time

### 2. Automatic Retry Mechanism
- **Hook**: `useRetryWithBackoff()`
- Exponential backoff strategy
- Max 3 retries with increasing delays
- Configurable retry count and base delay

### 3. Request Queue Management
- **Hook**: `useOnlineQueue()`
- Queues failed requests when offline
- Processes queue when back online
- Prevents data loss

### 4. Components
- **NetworkStatusIndicator**: Shows connection status
- **NetworkErrorOverlay**: Error handling UI
- **ErrorBoundary**: Catches and displays errors
- **ConnectivityManager**: Manages offline state

### 5. Network Error Service
- **File**: `apiWithRetry.js`
- Axios instance with retry logic
- Error mapping utility
- Timeout configuration (10s)

## Backend Issues

### 1. Error Handling
- Custom error classes for different scenarios
- Centralized error handler middleware
- Proper HTTP status codes
- Detailed error messages

### 2. Rate Limiting
- API limiter: 100 requests/15 min
- Auth limiter: 5 attempts/15 min (stricter)
- Search limiter: 30/min
- Upload limiter: 50/hour
- Message limiter: 30/min

### 3. Circuit Breaker Pattern
- Protects against cascading failures
- States: CLOSED, OPEN, HALF_OPEN
- Auto-recovery mechanism
- Configurable thresholds

### 4. Request Timeout
- Configurable timeout (default 30s)
- Prevents hanging requests
- Proper cleanup

### 5. Health Check
- Endpoint: `GET /health`
- Database status
- Uptime monitoring
- Service status

## Common Issues & Solutions

### Issue: "No Internet Connection" Banner Shows Constantly
**Solution**:
```javascript
// Check if navigator.onLine is working
console.log(navigator.onLine);

// Clear browser cache
// Restart browser
// Check actual internet connection
```

### Issue: Requests Timeout
**Solution**:
```javascript
// Increase timeout in apiWithRetry.js
timeout: 20000, // 20 seconds

// Implement retry logic
const { retry } = useRetryWithBackoff();
const data = await retry(() => api.get('/endpoint'), 5);
```

### Issue: Queued Requests Not Processing
**Solution**:
```javascript
// Check if back online
console.log(isOnline);

// Manually trigger queue processing
handleRetry();

// Check browser console for errors
```

### Issue: Too Many Requests (429)
**Solution**:
```javascript
// Implement request throttling
// Check rate limit headers
// Add delay between requests
await new Promise(r => setTimeout(r, 1000));
```

### Issue: Database Connection Lost
**Solution**:
```javascript
// Backend will auto-retry
// Check MongoDB connection string
// Verify network connectivity
// Check MongoDB service status
```

## Best Practices

### Frontend
1. Always use `useNetworkStatus()` hook
2. Wrap API calls with `useRetryWithBackoff()`
3. Show user feedback for slow connections
4. Queue offline requests
5. Display clear error messages

### Backend
1. Use custom error classes
2. Implement circuit breaker for external services
3. Add request timeout handling
4. Log all errors with context
5. Monitor performance metrics
6. Implement health checks

## Testing Connectivity

### Simulate Network Issues
```javascript
// Chrome DevTools
// 1. Open DevTools (F12)
// 2. Go to Network tab
// 3. Set throttling to "Slow 3G" or "Offline"
// 4. Reload page

// Programmatically
navigator.onLine = false; // Doesn't actually work
// Use DevTools instead
```

### Test Rate Limiting
```bash
# Use curl to test
for i in {1..101}; do
  curl http://localhost:5001/api/endpoint
  echo "Request $i"
done
```

### Monitor Logs
```bash
# Watch backend logs
tail -f logs/error-*.log
tail -f logs/info-*.log
```

## Performance Monitoring

### Check Request Timing
```javascript
const performanceMonitor = new PerformanceMonitor();
performanceMonitor.startTimer('api-call');
// ... make request
performanceMonitor.endTimer('api-call');
```

### Connection Speed Test
```javascript
const { connectionSpeed } = useNetworkStatus();
console.log(`Current speed: ${connectionSpeed}`);
// Output: 4g, 3g, 2g, slow-4g
```

## Deployment Checklist

- [ ] Enable CORS properly
- [ ] Set appropriate timeouts
- [ ] Configure rate limiting
- [ ] Implement health checks
- [ ] Setup error logging
- [ ] Monitor database connections
- [ ] Test failover scenarios
- [ ] Document API errors
- [ ] Setup alerts for critical errors
- [ ] Test offline functionality

## Support

For issues, check:
1. Browser console for errors
2. Network tab in DevTools
3. Backend logs in `/logs` directory
4. Health check endpoint at `/health`
