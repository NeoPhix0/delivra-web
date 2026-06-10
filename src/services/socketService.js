/**
 * Socket.io Service — Connexion temps réel avec l'API
 * Utilise socket.io-client pour communiquer avec le serveur Socket.io
 */

import { io } from 'socket.io-client';
import apiConfig from '../config/api';

// L'URL Socket.io est la base de l'API sans le /api
const SOCKET_URL = apiConfig.apiUrl.replace(/\/api\/?$/, '');

class SocketService {
  constructor() {
    this.socket = null;
    this.connected = false;
    this.userId = null;
    this.listeners = new Map();
  }

  /**
   * Connecte au serveur Socket.io avec le token JWT
   */
  connect(token, userId) {
    return new Promise((resolve, reject) => {
      if (this.socket && this.socket.connected) {
        resolve({ userId });
        return;
      }

      this.userId = userId;

      this.socket = io(SOCKET_URL, {
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
      });

      this.socket.on('connect', () => {
        this.connected = true;
        resolve({ userId });
      });

      this.socket.on('connect_error', (err) => {
        reject(err);
      });

      this.socket.on('disconnect', () => {
        this.connected = false;
      });

      // Ré-écouter les events enregistrés après reconnexion
      this.socket.on('connect', () => {
        this.listeners.forEach((callbacks, event) => {
          callbacks.forEach((cb) => {
            this.socket.on(event, cb);
          });
        });
      });
    });
  }

  /**
   * Déconnecte du serveur Socket.io
   */
  disconnect() {
    if (this.socket) {
      this.listeners.clear();
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
    this.connected = false;
    this.userId = null;
  }

  /**
   * Rejoint une room de livraison pour le suivi en temps réel
   */
  joinDelivery(deliveryId) {
    if (this.socket && this.socket.connected && deliveryId) {
      this.socket.emit('delivery:join', deliveryId);
    }
  }

  /**
   * Quitte une room de livraison
   */
  leaveDelivery(deliveryId) {
    if (this.socket && this.socket.connected && deliveryId) {
      this.socket.emit('delivery:leave', deliveryId);
    }
  }

  /**
   * Envoie la position du chauffeur (pour les conducteurs)
   */
  updateLocation(deliveryId, lat, lng) {
    if (this.socket && this.socket.connected && deliveryId) {
      this.socket.emit('driver:location', { deliveryId, lat, lng });
    }
  }

  /**
   * Écoute un événement spécifique
   */
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);

    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  /**
   * Arrête d'écouter un événement
   */
  off(event, callback) {
    if (this.listeners.has(event)) {
      const cbs = this.listeners.get(event).filter((cb) => cb !== callback);
      if (cbs.length === 0) {
        this.listeners.delete(event);
      } else {
        this.listeners.set(event, cbs);
      }
    }

    if (this.socket) {
      if (callback) {
        this.socket.off(event, callback);
      } else {
        this.socket.off(event);
      }
    }
  }

  /**
   * Émet un événement vers le serveur
   */
  emit(event, data) {
    if (this.socket && this.socket.connected) {
      this.socket.emit(event, data);
    }
  }

  /**
   * Vérifie si connecté
   */
  isConnected() {
    return this.connected;
  }

  /**
   * Récupère l'ID utilisateur
   */
  getUserId() {
    return this.userId;
  }

  /**
   * Enregistre un callback pour les mises à jour de livraison
   */
  onDeliveryUpdate(deliveryId, callback) {
    const eventKey = `delivery_update:${deliveryId}`;
    this.on(`delivery:status_updated`, (data) => {
      if (data && data.deliveryId === deliveryId) {
        callback(data);
      }
    });
  }

  /**
   * Supprime le callback de mise à jour de livraison
   */
  offDeliveryUpdate(deliveryId) {
    // On ne peut pas facilement retirer un callback spécifique avec cette pattern
    // Mais les listeners sont nettoyés lors du unmount
  }

  /**
   * Enregistre un callback pour les notifications
   */
  onNotification(callback) {
    this.on('notification:new', callback);
  }

  /**
   * Supprime un callback de notification
   */
  offNotification(callback) {
    this.off('notification:new', callback);
  }
}

// Créer une instance singleton
const socketService = new SocketService();

export default socketService;