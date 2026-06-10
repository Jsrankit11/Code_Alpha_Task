import { useState, useEffect } from 'react';

export const useNetworkStatus = () => {
  const [isOnline, setIsOnline] = useState(true);
  const [connectionSpeed, setConnectionSpeed] = useState('4g');
  const [lastOnlineTime, setLastOnlineTime] = useState(Date.now());

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setLastOnlineTime(Date.now());
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    // Check initial status
    setIsOnline(navigator.onLine);

    // Add event listeners
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Detect connection speed
    if ('connection' in navigator) {
      const connection = navigator.connection;
      const updateSpeed = () => {
        const effectiveType = connection.effectiveType;
        setConnectionSpeed(effectiveType);
      };

      updateSpeed();
      connection.addEventListener('change', updateSpeed);

      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
        connection.removeEventListener('change', updateSpeed);
      };
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return { isOnline, connectionSpeed, lastOnlineTime };
};

export const useRetryWithBackoff = () => {
  const retry = async (fn, maxRetries = 3, baseDelay = 1000) => {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        if (attempt === maxRetries) throw error;

        const delay = baseDelay * Math.pow(2, attempt - 1);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  };

  return { retry };
};

export const useOnlineQueue = () => {
  const [queue, setQueue] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const { isOnline } = useNetworkStatus();

  useEffect(() => {
    const processQueue = async () => {
      if (!isOnline || queue.length === 0 || isProcessing) return;

      setIsProcessing(true);
      const [item, ...rest] = queue;

      try {
        await item.execute();
        setQueue(rest);
      } catch (error) {
        console.error('Queue processing error:', error);
      } finally {
        setIsProcessing(false);
      }
    };

    const timer = setTimeout(processQueue, 500);
    return () => clearTimeout(timer);
  }, [isOnline, queue, isProcessing]);

  const addToQueue = (id, execute) => {
    setQueue((prev) => [...prev, { id, execute }]);
  };

  return { queue, addToQueue };
};
