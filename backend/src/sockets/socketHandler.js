import { requireAuth } from '../middleware/auth.js';

/**
 * Initialize Socket.io connection handling
 * Users join rooms based on their user ID for targeted updates
 */
export const initializeSocket = (io) => {
  // Socket.io middleware for authentication
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
      
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      // Verify token (simplified - in production use proper JWT verification)
      const jwt = await import('jsonwebtoken');
      const User = (await import('../models/User.js')).default;
      
      const decoded = jwt.default.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      socket.userId = user._id.toString();
      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`✅ User connected: ${socket.userId}`);

    // Join user-specific room for targeted updates
    socket.join(`user:${socket.userId}`);

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`❌ User disconnected: ${socket.userId}`);
    });

    // Optional: Handle custom events
    socket.on('subscribe-video', (videoId) => {
      socket.join(`video:${videoId}`);
      console.log(`User ${socket.userId} subscribed to video ${videoId}`);
    });

    socket.on('unsubscribe-video', (videoId) => {
      socket.leave(`video:${videoId}`);
    });
  });
};

