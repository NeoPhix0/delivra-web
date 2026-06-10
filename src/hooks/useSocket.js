/**
 * Hooks Socket.io — Connexion temps réel
 * Utilise le socketService pour les events en temps réel
 */

import { useEffect, useState, useCallback } from 'react';
import socketService from '../services/socketService';

/**
 * Hook principal de connexion Socket.io
 * Se connecte automatiquement avec le token JWT
 */
export const useSocket = (token, userId) => {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);

  const connect = useCallback(async () => {
    if (!token || !userId) return;
    try {
      setError(null);
      await socketService.connect(token, userId);
      setIsConnected(true);
    } catch (err) {
      setError(err.message);
      setIsConnected(false);
    }
  }, [token, userId]);

  const disconnect = useCallback(() => {
    socketService.disconnect();
    setIsConnected(false);
  }, []);

  const joinDelivery = useCallback((deliveryId) => {
    socketService.joinDelivery(deliveryId);
  }, []);

  const leaveDelivery = useCallback((deliveryId) => {
    socketService.leaveDelivery(deliveryId);
  }, []);

  const updateLocation = useCallback((deliveryId, lat, lng) => {
    socketService.updateLocation(deliveryId, lat, lng);
  }, []);

  useEffect(() => {
    if (token && userId) connect();
    return () => disconnect();
  }, [token, userId, connect, disconnect]);

  return {
    isConnected,
    error,
    connect,
    disconnect,
    joinDelivery,
    leaveDelivery,
    updateLocation,
  };
};

/**
 * Hook de suivi de livraison en temps réel
 * Rejoint la room delivery:{deliveryId} et écoute les events
 */
export const useDeliveryTracking = (deliveryId) => {
  const [deliveryStatus, setDeliveryStatus] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [driverInfo, setDriverInfo] = useState(null);

  useEffect(() => {
    if (!deliveryId) return;

    const handleStatusUpdate = (data) => {
      if (data.deliveryId === deliveryId) {
        setDeliveryStatus({
          status: data.status,
          timestamp: data.timestamp,
        });
      }
    };

    const handleLocationUpdate = (data) => {
      if (data.deliveryId === deliveryId) {
        setDriverLocation({
          lat: data.lat,
          lng: data.lng,
          timestamp: data.timestamp,
        });
      }
    };

    const handleDriverAssigned = (data) => {
      if (data.deliveryId === deliveryId) {
        setDriverInfo(data.driverInfo || null);
        setDeliveryStatus(prev => ({
          ...(prev || {}),
          driverId: data.driverId,
        }));
      }
    };

    // Enregistrer les listeners
    socketService.on('delivery:status_updated', handleStatusUpdate);
    socketService.on('driver:location_updated', handleLocationUpdate);
    socketService.on('delivery:assigned', handleDriverAssigned);

    // Rejoindre la room
    socketService.joinDelivery(deliveryId);

    return () => {
      socketService.off('delivery:status_updated', handleStatusUpdate);
      socketService.off('driver:location_updated', handleLocationUpdate);
      socketService.off('delivery:assigned', handleDriverAssigned);
      socketService.leaveDelivery(deliveryId);
    };
  }, [deliveryId]);

  return { deliveryStatus, driverLocation, driverInfo };
};

/**
 * Hook pour les chauffeurs — recevoir les nouvelles demandes
 */
export const useDriverDeliveryRequests = () => {
  const [deliveryRequests, setDeliveryRequests] = useState([]);
  const [removedIds, setRemovedIds] = useState([]);

  useEffect(() => {
    const handleNewRequest = (data) => {
      if (data && data.delivery) {
        setDeliveryRequests(prev => [data.delivery, ...prev]);
      }
    };

    const handleCancelled = (data) => {
      if (data && data.deliveryId) {
        setRemovedIds(prev => [...prev, data.deliveryId]);
      }
    };

    socketService.on('delivery:new_request', handleNewRequest);
    socketService.on('delivery:cancelled', handleCancelled);

    return () => {
      socketService.off('delivery:new_request', handleNewRequest);
      socketService.off('delivery:cancelled', handleCancelled);
    };
  }, []);

  const removeRequest = useCallback((id) => {
    setRemovedIds(prev => [...prev, id]);
  }, []);

  return {
    deliveryRequests: deliveryRequests.filter(r => !removedIds.includes(r.id)),
    removeRequest,
  };
};

/**
 * Hook pour les notifications en temps réel
 */
export const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const handleNewNotification = (data) => {
      if (data && data.notification) {
        setNotifications(prev => [data.notification, ...prev]);
        setUnreadCount(prev => prev + 1);
      }
    };

    socketService.on('notification:new', handleNewNotification);

    return () => {
      socketService.off('notification:new', handleNewNotification);
    };
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
    setUnreadCount(0);
  }, []);

  return { notifications, unreadCount, clearNotifications };
};

export default useSocket;