/**
 * Socket.io instance holder
 * This module holds the socket.io instance to avoid circular dependencies
 */
let ioInstance = null;

export const setIO = (io) => {
  ioInstance = io;
};

export const getIO = () => {
  return ioInstance;
};

