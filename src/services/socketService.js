/**
 * Socket.io Service — Real-time notification client
 * Connects to the backend Socket.io server for live notifications
 */

import { io } from 'socket.io-client';

const API_URL = process.env.REACT_APP_API_URL || 'https://delivra-api.onrender.com';

let socket = null;

function connect(token) {
  if (socket?.connected) return socket;
  socket = io(API_URL, {
    auth: { token },
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });
  socket.on('connect', () => console.log('Socket connected'));
  socket.on('disconnect', () => console.log('Socket disconnected'));
  socket.on('connect_error', (err) => console.error('Socket error:', err.message));
  return socket;
}

function disconnect() {
  if (socket) { socket.disconnect(); socket = null; }
}

function isConnected() {
  return socket?.connected ?? false;
}

function joinUserRoom(userId) {
  if (socket?.connected) socket.emit('user:join', userId);
}

function onNotification(callback) {
  if (socket) socket.on('notification:new', callback);
}

function offNotification() {
  if (socket) socket.off('notification:new');
}

function joinDelivery(deliveryId) {
  if (socket?.connected) socket.emit('delivery:join', { deliveryId });
}

function leaveDelivery(deliveryId) {
  if (socket?.connected) socket.emit('delivery:leave', { deliveryId });
}

function onDeliveryUpdate(deliveryId, callback) {
  if (socket) socket.on('delivery:status', callback);
}

function offDeliveryUpdate(deliveryId) {
  if (socket) socket.off('delivery:status');
}

function updateLocation(deliveryId, lat, lng) {
  if (socket?.connected) socket.emit('driver:location_update', { deliveryId, lat, lng });
}

function on(event, callback) {
  if (socket) socket.on(event, callback);
}

function off(event, callback) {
  if (socket) socket.off(event, callback);
}

const socketService = {
  connect,
  disconnect,
  isConnected,
  joinUserRoom,
  joinDelivery,
  leaveDelivery,
  onDeliveryUpdate,
  offDeliveryUpdate,
  updateLocation,
  onNotification,
  offNotification,
  on,
  off,
};

export default socketService;
