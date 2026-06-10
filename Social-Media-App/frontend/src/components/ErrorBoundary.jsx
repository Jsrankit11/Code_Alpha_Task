import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, RefreshCw, X } from 'lucide-react';

const ErrorBoundary = ({ children }) => {
  const [error, setError] = useState(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleError = (event) => {
      setError({
        message: event.message,
        stack: event.error?.stack,
        timestamp: new Date(),
      });
      setIsVisible(true);
    };

    window.addEventListener('error', handleError);

    return () => window.removeEventListener('error', handleError);
  }, []);

  const handleRetry = () => {
    setError(null);
    setIsVisible(false);
    window.location.reload();
  };

  const handleDismiss = () => {
    setIsVisible(false);
  };

  return (
    <>
      {children}
      <AnimatePresence>
        {isVisible && error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          >
            <div className="bg-white dark:bg-slate-800 rounded-lg p-6 max-w-md shadow-xl">
              <div className="flex items-start gap-4 mb-4">
                <AlertCircle className="text-red-500 mt-1" size={24} />
                <div>
                  <h3 className="font-bold text-lg">Something went wrong</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{error.message}</p>
                </div>
              </div>

              {process.env.NODE_ENV === 'development' && (
                <div className="bg-slate-100 dark:bg-slate-900 p-3 rounded mb-4 max-h-32 overflow-y-auto">
                  <pre className="text-xs text-slate-600 dark:text-slate-400">{error.stack}</pre>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={handleRetry}
                  className="flex-1 bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition flex items-center justify-center gap-2"
                >
                  <RefreshCw size={16} />
                  Retry
                </button>
                <button
                  onClick={handleDismiss}
                  className="flex-1 bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white py-2 rounded hover:bg-slate-300 dark:hover:bg-slate-600 transition flex items-center justify-center gap-2"
                >
                  <X size={16} />
                  Dismiss
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ErrorBoundary;
