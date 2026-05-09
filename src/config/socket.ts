import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const initSocket = (): Socket => {
  if (socket) {
    return socket;
  }

  const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3000';

  socket = io(socketUrl, {
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket?.id);
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected');
  });

  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });

  return socket;
};

export const getSocket = (): Socket | null => {
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

// Real-time event handlers
export const onTaskCreated = (callback: (task: any) => void) => {
  const socket = getSocket();
  if (socket) {
    socket.on('task:created', callback);
  }
};

export const onTaskUpdated = (callback: (task: any) => void) => {
  const socket = getSocket();
  if (socket) {
    socket.on('task:updated', callback);
  }
};

export const onTaskDeleted = (callback: (taskId: string) => void) => {
  const socket = getSocket();
  if (socket) {
    socket.on('task:deleted', callback);
  }
};

export const onUserPresence = (callback: (presence: any) => void) => {
  const socket = getSocket();
  if (socket) {
    socket.on('user:presence', callback);
  }
};

// Emit events
export const emitTaskCreate = (task: any) => {
  const socket = getSocket();
  if (socket) {
    socket.emit('task:create', task);
  }
};

export const emitTaskUpdate = (taskId: string, updates: any) => {
  const socket = getSocket();
  if (socket) {
    socket.emit('task:update', { taskId, updates });
  }
};

export const emitTaskDelete = (taskId: string) => {
  const socket = getSocket();
  if (socket) {
    socket.emit('task:delete', taskId);
  }
};

export const emitUserPresence = (presence: any) => {
  const socket = getSocket();
  if (socket) {
    socket.emit('user:presence', presence);
  }
};
