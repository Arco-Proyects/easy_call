import { io } from 'socket.io-client';

const WS_URL = import.meta.env.VITE_WS_URL || '';
const socket = io(WS_URL, { autoConnect: false });

export function connectDisplay(branchId, sectorId) {
  socket.connect();
  socket.emit('join:display', { branchId, sectorId });
}

export default socket;
