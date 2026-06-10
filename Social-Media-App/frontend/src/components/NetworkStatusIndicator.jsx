import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wifi, WifiOff, AlertCircle, CheckCircle } from 'lucide-react';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

const NetworkStatusIndicator = () => {
  const { isOnline, connectionSpeed, lastOnlineTime } = useNetworkStatus();

  const getSpeedLabel = () => {
    switch (connectionSpeed) {
      case '4g':
        return 'Fast 4G';
      case '3g':
        return 'Medium 3G';
      case '2g':
        return 'Slow 2G';
      case 'slow-4g':
        return 'Slow 4G';
      default:
        return 'Unknown';
    }
  };

  const getSpeedColor = () => {
    switch (connectionSpeed) {
      case '4g':
        return 'text-green-500';
      case '3g':
        return 'text-yellow-500';
      case '2g':
        return 'text-red-500';
      case 'slow-4g':
        return 'text-orange-500';
      default:
        return 'text-gray-500';
    }
  };

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-0 left-0 right-0 z-50"
        >
          <div className="bg-red-500 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <WifiOff size={20} />
              <span className="font-semibold">No Internet Connection</span>
            </div>
            <span className="text-sm">Last online: {new Date(lastOnlineTime).toLocaleTimeString()}</span>
          </div>
        </motion.div>
      )}

      {isOnline && (
        <div className="fixed bottom-6 right-6 z-40">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="bg-white dark:bg-slate-800 rounded-full shadow-lg p-3 flex items-center gap-2"
          >
            <Wifi className={`${getSpeedColor()}`} size={20} />
            <span className="text-sm font-medium">{getSpeedLabel()}</span>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default NetworkStatusIndicator;
