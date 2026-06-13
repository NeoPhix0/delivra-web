/**
 * Delivery Service — Appels API réels pour les livraisons
 * Utilise httpClient pour communiquer avec delivra-api
 * Toutes les réponses snake_case sont converties en camelCase via adaptKeys()
 */

import httpClient from './httpClient';
import { adaptKeys } from '../utils/formatters';

const deliveryService = {
  /**
   * Récupère les livraisons de l'utilisateur connecté
   * GET /deliveries — le backend filtre par rôle via JWT
   * Réponse : { deliveries: [...], total, page, totalPages, limit }
   */
  async getMyDeliveries() {
    const response = await httpClient.get('/deliveries');
    if (response.deliveries) {
      response.deliveries = adaptKeys(response.deliveries);
    }
    return adaptKeys(response);
  },

  /**
   * Récupère les détails d'une livraison
   * GET /deliveries/:id
   * Réponse : { delivery: {...} }
   */
  async getDeliveryById(id) {
    const response = await httpClient.get(`/deliveries/${id}`);
    const data = response.delivery || response;
    return adaptKeys(data);
  },

  /**
   * Crée une nouvelle livraison
   * POST /deliveries (CLIENT uniquement)
   */
  async createDelivery(data) {
    const payload = {
      pickupAddress: data.pickupAddress || data.pickup_address,
      deliveryAddress: data.deliveryAddress || data.delivery_address,
      pickupLat: data.pickupLat || data.pickup_lat,
      pickupLng: data.pickupLng || data.pickup_lng,
      deliveryLat: data.deliveryLat || data.delivery_lat,
      deliveryLng: data.deliveryLng || data.delivery_lng,
      notes: data.notes || data.description,
      categoryId: data.categoryId,
    };
    console.log('Create delivery payload:', JSON.stringify(payload, null, 2));
    const response = await httpClient.post('/deliveries', payload);
    return adaptKeys(response);
  },

  /**
   * Upload d'image de livraison
   * POST /deliveries/:id/image
   */
  async uploadDeliveryImage(file, deliveryId) {
    if (!deliveryId) {
      throw new Error('Delivery ID required for image upload');
    }
    const formData = new FormData();
    formData.append('image', file);
    const response = await httpClient.post(`/deliveries/${deliveryId}/image`, formData, {
      isFormData: true,
    });
    return response;
  },

  /**
   * Met à jour une livraison (générique)
   * PATCH /deliveries/:id
   */
  async updateDelivery(id, data) {
    const response = await httpClient.patch(`/deliveries/${id}`, data);
    return adaptKeys(response);
  },

  /**
   * Annule une livraison
   * PATCH /deliveries/:id/cancel (CLIENT uniquement)
   */
  async cancelDelivery(id) {
    const response = await httpClient.patch(`/deliveries/${id}/cancel`);
    return adaptKeys(response);
  },

  /**
   * Assigne un chauffeur à une livraison
   * PATCH /deliveries/:id/assign (ADMIN uniquement)
   */
  async assignDriver(driverId, deliveryId) {
    const response = await httpClient.patch(`/deliveries/${deliveryId}/assign`, { driverId });
    return adaptKeys(response);
  },

  /**
   * Récupère les chauffeurs disponibles
   * GET /drivers/available
   */
  async getAvailableDrivers() {
    const response = await httpClient.get('/drivers/available');
    if (Array.isArray(response)) return adaptKeys(response);
    return response;
  },

  /**
   * Récupère le profil d'un chauffeur
   * GET /drivers/:id
   */
  async getDriverProfile(id) {
    const response = await httpClient.get(`/drivers/${id}`);
    return adaptKeys(response);
  },

  /**
   * Récupère l'historique des livraisons
   * GET /deliveries/history
   * Réponse : { deliveries: [...], pagination: {...} }
   */
  async getDeliveryHistory() {
    const response = await httpClient.get('/deliveries/history');
    if (response.deliveries) {
      response.deliveries = adaptKeys(response.deliveries);
    }
    return adaptKeys(response);
  },

  /**
   * Récupère la position du chauffeur pour une livraison
   * GET /deliveries/:id/location
   * Réponse : { success: true, data: { driver: { currentLat, currentLng } } }
   */
  async getDeliveryLocation(id) {
    const response = await httpClient.get(`/deliveries/${id}/location`);
    const data = response.data ?? response;
    return adaptKeys(data);
  },
};

export default deliveryService;