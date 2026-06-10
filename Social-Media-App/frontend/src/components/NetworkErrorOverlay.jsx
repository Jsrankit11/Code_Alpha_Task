import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Wifi, Zap, Server } from 'lucide-react';

const NetworkErrorOverlay = ({ error, onRetry, onDismiss }) => {
  const [autoRetry, setAutoRetry] = useState(false);
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (!autoRetry) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          onRetry();
          setAutoRetry(false);
          setCountdown(5);
          return 5;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [autoRetry, onRetry]);

  const getErrorIcon = () => {
    if (error.type === 'timeout') return <Zap className="text-orange-500" size={32} />;
    if (error.type === 'network') return <Wifi className="text-red-500" size={32} />;
    if (error.type === 'server') return <Server className="text-purple-500" size={32} />;
    return <AlertTriangle className="text-red-500" size={32} />;
  };

  const getErrorMessage = () => {
    switch (error.type) {
      case 'timeout':
        return 'Request took too long. Your connection might be slow.';
      case 'network':
        return 'Network connection failed. Check your internet.';
      case 'server':
        return 'Server is having issues. Please try again later.';
      case '404':
        return 'Resource not found.';
      case '403':
        return 'Access denied.';
      case '500':
        return 'Server error. Please try again.';
      default:
        return error.message || 'An error occurred. Please try again.';
    }
  };

  return (
    <AnimatePresence>
      {error && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        >
          <div className="bg-white dark:bg-slate-800 rounded-lg p-8 max-w-sm shadow-2xl">
            {/* Icon */}
            <div className="flex justify-center mb-4">{getErrorIcon()}</div>

            {/* Title */}
            <h3 className="text-xl font-bold text-center mb-2">
              {error.type === 'timeout' && 'Connection Timeout'}
              {error.type === 'network' && 'Network Error'}
              {error.type === 'server' && 'Server Error'}
              {!['timeout', 'network', 'server'].includes(error.type) && 'Error'}
            </h3>

            {/* Message */}
            <p className="text-slate-600 dark:text-slate-300 text-center mb-6">{getErrorMessage()}</p>

            {/* Status Code */}
            {error.statusCode && (
              <div className="bg-slate-100 dark:bg-slate-900 p-3 rounded mb-6 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400">Error Code: {error.statusCode}</p>
              </div>
            )}

            {/* Auto Retry Info */}
            {autoRetry && (
              <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 p-3 rounded mb-6 text-center">
                <p className="text-sm text-blue-700 dark:text-blue-300">Retrying in {countdown}s...</p>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onRetry}
                disabled={autoRetry}
                className="flex-1 bg-blue-500 text-white py-2 rounded font-semibold hover:bg-blue-600 transition disabled:opacity-50"
              >
                Retry Now
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setAutoRetry(!autoRetry)}
                className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white rounded font-semibold hover:bg-slate-300 dark:hover:bg-slate-600 transition"
              >
                {autoRetry ? 'Cancel' : 'Auto'}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onDismiss}
                className="flex-1 bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white py-2 rounded font-semibold hover:bg-slate-300 dark:hover:bg-slate-600 transition"
              >
                Dismiss
              </motion.button>
            </div>

            {/* Debug Info (Development) */}
            {process.env.NODE_ENV === 'development' && (
              <details className="mt-4 text-xs">
                <summary className="cursor-pointer text-slate-500 dark:text-slate-400">Debug Info</summary>
                <pre className="bg-slate-100 dark:bg-slate-900 p-2 mt-2 rounded overflow-auto max-h-32 text-slate-600 dark:text-slate-400">
                  {JSON.stringify(error, null, 2)}
                </pre>
              </details>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NetworkErrorOverlay;
