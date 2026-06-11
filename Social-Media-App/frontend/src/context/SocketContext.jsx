import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { AuthContext } from './AuthContext';
import { toast } from 'react-hot-toast';

export const SocketContext = createContext(null);

export const useSocket = () => {
  return useContext(SocketContext);
};

export const SocketProvider = ({ children }) => {
  const { userInfo } = useContext(AuthContext);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (userInfo && userInfo._id) {
      // Setup websocket connection
      // We point to the backend server (development runs on 5001 or window.location.origin)
      const socketUrl = process.env.NODE_ENV === 'production' 
        ? window.location.origin 
        : 'http://localhost:5001';

      const socketInstance = io(socketUrl, {
        transports: ['websocket'],
      });

      socketInstance.on('connect', () => {
        console.log('Socket connected client-side:', socketInstance.id);
        socketInstance.emit('register', userInfo._id);
      });

      socketInstance.on('notification', (data) => {
        toast(data.message || 'New notification!', {
          icon: data.type === 'achievement' ? '🏆' : '🔔',
          style: {
            background: '#1e1b4b',
            color: '#fff',
            border: '1px solid #6366f1',
          },
        });
      });

      setSocket(socketInstance);

      return () => {
        socketInstance.disconnect();
      };
    } else {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    }
  }, [userInfo]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};
