/**
 * MOCK SOCKET HOOKS - Placeholder pour nouvelle intégration backend
 * TODO: Remplacer par nouvelle implémentation avec nouvelle API
 */

import { useEffect, useState, useCallback } from 'react';
import socketService from '../services/socketService';
import deliveryService from '../services/deliveryService';

export const useSocket = (token, userId) => {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);
  const [notifications, setNotifications] = useState([]);

  // Connect to Socket.io server
  const connect = useCallback(async () => {
    if (!token || !userId) {
      console.warn('⚠️ Cannot connect: missing token or userId');
      return;
    }

    try {
      setError(null);
      await socketService.connect(token, userId);
      setIsConnected(true);
    } catch (err) {
      console.error('❌ Socket connection error:', err);
      setError(err.message);
      setIsConnected(false);
    }
  }, [token, userId]);

  // Disconnect from Socket.io server
  const disconnect = useCallback(() => {
    socketService.disconnect();
    setIsConnected(false);
  }, []);

  // Join delivery room for real-time tracking
  const joinDelivery = useCallback((deliveryId) => {
    socketService.joinDelivery(deliveryId);
  }, []);

  // Leave delivery room
  const leaveDelivery = useCallback((deliveryId) => {
    socketService.leaveDelivery(deliveryId);
  }, []);

  // Update driver location (for drivers)
  const updateLocation = useCallback((deliveryId, lat, lng) => {
    socketService.updateLocation(deliveryId, lat, lng);
  }, []);

  // Listen for notifications
  useEffect(() => {
    const handleNotification = (data) => {
      setNotifications(prev => [data.notification, ...prev]);
    };

    const handlePendingNotifications = (data) => {
      setNotifications(prev => [...data.notifications, ...prev]);
    };

    socketService.onNotification(handleNotification);
    socketService.on('pending_notifications', handlePendingNotifications);

    return () => {
      socketService.offNotification(handleNotification);
      socketService.off('pending_notifications', handlePendingNotifications);
    };
  }, []);

  // Auto-connect when token or userId changes
  useEffect(() => {
    if (token && userId) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [token, userId, connect, disconnect]);

  return {
    isConnected,
    error,
    notifications,
    connect,
    disconnect,
    joinDelivery,
    leaveDelivery,
    updateLocation,
    clearNotifications: () => setNotifications([])
  };
};

// Hook for delivery tracking
export const useDeliveryTracking = (deliveryId) => {
  const [deliveryStatus, setDeliveryStatus] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [driverInfo, setDriverInfo] = useState(null);

  useEffect(() => {
    if (!deliveryId) return;

    // Poll driver location via REST every 15s as fallback
    const pollLocation = async () => {
      try {
        const data = await deliveryService.getDeliveryLocation(deliveryId);
        if (data?.driver?.currentLat && data?.driver?.currentLng) {
          setDriverLocation({
            lat: data.driver.currentLat,
            lng: data.driver.currentLng,
            timestamp: new Date().toISOString(),
          });
        }
      } catch (e) {}
    };
    const pollInterval = setInterval(pollLocation, 15000);

    // Listen for delivery status updates
    const handleStatusUpdate = (data) => {
      if (data.deliveryId === deliveryId) {
        setDeliveryStatus({
          status: data.status,
          timestamp: data.timestamp,
          driverId: data.driverId,
          driverInfo: data.driverInfo
        });

        if (data.driverInfo) {
          setDriverInfo(data.driverInfo);
        }
      }
    };

    // Listen for driver location updates
    const handleLocationUpdate = (data) => {
      if (data.deliveryId === deliveryId) {
        setDriverLocation({
          lat: data.lat,
          lng: data.lng,
          timestamp: data.timestamp
        });
      }
    };

    // Listen for driver assignment
    const handleDriverAssigned = (data) => {
      if (data.deliveryId === deliveryId) {
        setDriverInfo(data.driverInfo);
        setDeliveryStatus(prev => ({
          ...prev,
          driverId: data.driverId,
          driverInfo: data.driverInfo
        }));
      }
    };

    // Register callbacks
    socketService.onDeliveryUpdate(deliveryId, handleStatusUpdate);
    socketService.on('delivery:location', handleLocationUpdate);
    socketService.on('notification:new', handleDriverAssigned);

    // Join delivery room
    socketService.joinDelivery(deliveryId);

    return () => {
      clearInterval(pollInterval);
      socketService.offDeliveryUpdate(deliveryId);
      socketService.leaveDelivery(deliveryId);
    };
  }, [deliveryId]);

  return {
    deliveryStatus,
    driverLocation,
    driverInfo
  };
};

// Hook for drivers to receive new delivery requests
export const useDriverDeliveryRequests = () => {
  const [deliveryRequests, setDeliveryRequests] = useState([]);

  useEffect(() => {
    const handleNewDeliveryRequest = (data) => {
      setDeliveryRequests(prev => [data.delivery, ...prev]);
    };

    socketService.on('new_delivery_request', handleNewDeliveryRequest);

    return () => {
      socketService.off('new_delivery_request', handleNewDeliveryRequest);
    };
  }, []);

  const removeRequest = useCallback((deliveryId) => {
    setDeliveryRequests(prev => prev.filter(req => req.id !== deliveryId));
  }, []);

  return {
    deliveryRequests,
    removeRequest
  };
};

export default useSocket;
