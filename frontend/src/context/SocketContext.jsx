import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const { token, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [videoProgress, setVideoProgress] = useState({});

  useEffect(() => {
    if (isAuthenticated && token) {
      const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
      const newSocket = io(socketUrl, {
        auth: { token },
        transports: ['websocket', 'polling']
      });

      newSocket.on('connect', () => {
        console.log('Socket connected');
      });

      newSocket.on('disconnect', () => {
        console.log('Socket disconnected');
      });

      // Listen for video processing progress
      newSocket.on('video-progress', (data) => {
        setVideoProgress((prev) => ({
          ...prev,
          [data.videoId]: data
        }));
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    } else {
      if (socket) {
        socket.close();
        setSocket(null);
      }
    }
  }, [isAuthenticated, token]);

  const subscribeToVideo = (videoId) => {
    if (socket) {
      socket.emit('subscribe-video', videoId);
    }
  };

  const unsubscribeFromVideo = (videoId) => {
    if (socket) {
      socket.emit('unsubscribe-video', videoId);
    }
  };

  const getVideoProgress = (videoId) => {
    return videoProgress[videoId] || null;
  };

  const value = {
    socket,
    videoProgress,
    subscribeToVideo,
    unsubscribeFromVideo,
    getVideoProgress
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};

