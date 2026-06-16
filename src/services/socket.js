import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socket = null;

export const getSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, { autoConnect: false });
  }
  return socket;
};

export const connectSocket = (tableNumber) => {
  const s = getSocket();
  if (!s.connected) s.connect();
  if (tableNumber) s.emit('join:table', tableNumber);
  return s;
};

export const disconnectSocket = () => {
  if (socket?.connected) socket.disconnect();
};
