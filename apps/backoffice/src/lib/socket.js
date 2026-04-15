import { io } from 'socket.io-client';

const WS_URL = import.meta.env.VITE_WS_URL || '';

const socket = io(WS_URL, { autoConnect: false });

export function connectSocket() { socket.connect(); }
export function disconnectSocket() { socket.disconnect(); }
export function joinBranch(branchId) { socket.emit('join:branch', branchId); }
export function joinResource(resourceId) { socket.emit('join:resource', resourceId); }

export default socket;
