/**
 * MOCK SOCKET SERVICE - Placeholder pour nouvelle intégration backend
 * TODO: Remplacer par nouvelle implémentation avec nouvelle API
 */

class SocketService {
  constructor() {
    this.socket = null;
    this.connected = false;
    this.userId = null;
    this.deliveryCallbacks = new Map();
    this.notificationCallbacks = [];
  }

  // Connect to Socket.io server
  connect(token, userId) {
    return Promise.resolve({ userId });
  }

  // Disconnect from Socket.io server
  disconnect() {
    this.connected = false;
    this.userId = null;
  }

  // Setup event listeners for real-time updates
  setupEventListeners() {
  }

  // Join a delivery room for real-time tracking
  joinDelivery(deliveryId) {
  }

  // Leave a delivery room
  leaveDelivery(deliveryId) {
  }

  // Update driver location (for drivers)
  updateLocation(deliveryId, lat, lng) {
  }

  // Register callback for specific delivery updates
  onDeliveryUpdate(deliveryId, callback) {
    this.deliveryCallbacks.set(deliveryId, callback);
  }

  // Remove delivery callback
  offDeliveryUpdate(deliveryId) {
    this.deliveryCallbacks.delete(deliveryId);
  }

  // Register notification callback
  onNotification(callback) {
    this.notificationCallbacks.push(callback);
  }

  // Remove notification callback
  offNotification(callback) {
    const index = this.notificationCallbacks.indexOf(callback);
    if (index > -1) {
      this.notificationCallbacks.splice(index, 1);
    }
  }

  // Generic event emitter
  emit(event, data) {
    const customEvent = new CustomEvent(`socket:${event}`, { detail: data });
    window.dispatchEvent(customEvent);
  }

  // Generic event listener
  on(event, callback) {
    window.addEventListener(`socket:${event}`, (e) => callback(e.detail));
  }

  // Generic event remover
  off(event, callback) {
    window.removeEventListener(`socket:${event}`, (e) => callback(e.detail));
  }

  // Check if connected
  isConnected() {
    return false;
  }

  // Get current user ID
  getUserId() {
    return this.userId;
  }
}

// Create singleton instance
const socketService = new SocketService();

export default socketService;
