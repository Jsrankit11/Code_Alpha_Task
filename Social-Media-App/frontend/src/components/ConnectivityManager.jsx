import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { useRetryWithBackoff } from '../hooks/useNetworkStatus';

const ConnectivityManager = ({ children }) => {
  const { isOnline, connectionSpeed } = useNetworkStatus();
  const { retry } = useRetryWithBackoff();
  const [requestQueue, setRequestQueue] = useState([]);
  const [failedRequests, setFailedRequests] = useState({});

  const queueFailedRequest = (id, request) => {
    setFailedRequests((prev) => ({
      ...prev,
      [id]: {
        ...request,
        failedAt: new Date(),
        attempts: (prev[id]?.attempts || 0) + 1,
      },
    }));
  };

  const processQueuedRequests = async () => {
    if (!isOnline) return;

    const entries = Object.entries(failedRequests);
    for (const [id, request] of entries) {
      try {
        await retry(() => request.execute());
        setFailedRequests((prev) => {
          const newState = { ...prev };
          delete newState[id];
          return newState;
        });
      } catch (error) {
        console.error(`Failed to process queued request ${id}:`, error);
      }
    }
  };

  // Process queued requests when back online
  React.useEffect(() => {
    if (isOnline && Object.keys(failedRequests).length > 0) {
      processQueuedRequests();
    }
  }, [isOnline]);

  return (
    <div>
      {/* Connection Status Bar */}
      {!isOnline && (
        <motion.div
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          className="sticky top-0 z-40 bg-red-500 text-white px-4 py-3 flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <WifiOff size={20} />
            <span>You are offline. Some features may be limited.</span>
          </div>
          {Object.keys(failedRequests).length > 0 && (
            <span className="text-sm">{Object.keys(failedRequests).length} pending requests</span>
          )}
        </motion.div>
      )}

      {/* Slow Connection Warning */}
      {isOnline && connectionSpeed === '2g' && (
        <motion.div
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          className="sticky top-0 z-40 bg-orange-500 text-white px-4 py-2 flex items-center gap-2"
        >
          <AlertCircle size={18} />
          <span>You are on a slow connection. Some features may load slowly.</span>
        </motion.div>
      )}

      {/* Pending Requests Indicator */}
      {Object.keys(failedRequests).length > 0 && (
        <motion.div
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          className="fixed bottom-6 left-6 z-40 bg-white dark:bg-slate-800 rounded-lg shadow-lg p-4 max-w-sm"
        >
          <div className="flex items-start gap-3">
            <RefreshCw className="text-blue-500 animate-spin mt-1" size={20} />
            <div>
              <p className="font-semibold">Syncing Data</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {Object.keys(failedRequests).length} pending {Object.keys(failedRequests).length === 1 ? 'request' : 'requests'}
              </p>
              {!isOnline && (
                <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">Will retry when online</p>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {children}
    </div>
  );
};

export default ConnectivityManager;
