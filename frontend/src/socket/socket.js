import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

const socket = io(SOCKET_URL, {
  autoConnect: false, // Connect only when user is logged in
  withCredentials: true,
  transports: ['websocket'],
});

/**
 * Joins the user's personal notification room.
 * Call this right after connecting, with the logged-in user's id.
 */
export const joinUserRoom = (userId) => {
  if (userId) {
    socket.emit('join_user', userId);
  }
};

export default socket;
