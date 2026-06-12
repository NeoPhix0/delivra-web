/**
 * Driver Service — Appels API réels pour l'espace chauffeur
 * Utilise httpClient pour communiquer avec delivra-api
 * Toutes les réponses snake_case sont converties en camelCase via adaptKeys()
 */

import httpClient from './httpClient';
import { adaptKeys } from '../utils/formatters';

const driverService = {
  async getProfile() {
    const data = await httpClient.get('/driver/profile');
    return adaptKeys(data);
  },

  async updateProfile(profileData) {
    const payload = {};
    if (profileData.vehicle_type) payload.vehicle_type = profileData.vehicle_type;
    if (profileData.license_number) payload.license_number = profileData.license_number;
    if (profileData.experience_years) payload.experience_years = profileData.experience_years;
    if (profileData.languages) payload.languages = profileData.languages;

    const data = await httpClient.put('/driver/profile', payload);
    return adaptKeys(data);
  },

  async updateOnlineStatus(isOnline) {
    const data = await httpClient.put('/driver/online-status', { is_online: isOnline });
    return data;
  },

  async updateLocation(lat, lng) {
    const data = await httpClient.put('/driver/location', { lat, lng });
    return data;
  },

  async getAvailableDeliveries() {
    const data = await httpClient.get('/driver/available-deliveries');
    if (Array.isArray(data)) return adaptKeys(data);
    if (data.deliveries) {
      data.deliveries = adaptKeys(data.deliveries);
    }
    return adaptKeys(data);
  },

  async acceptDelivery(deliveryId) {
    const data = await httpClient.post(`/driver/deliveries/${deliveryId}/accept`);
    return adaptKeys(data);
  },

  async rejectDelivery(deliveryId) {
    const data = await httpClient.post(`/driver/deliveries/${deliveryId}/reject`);
    return adaptKeys(data);
  },

  async getMyDeliveries(params = {}) {
    const data = await httpClient.get('/driver/deliveries', { params });
    if (data.deliveries) {
      data.deliveries = adaptKeys(data.deliveries);
    }
    return adaptKeys(data);
  },

  async updateDeliveryStatus(deliveryId, status) {
    const data = await httpClient.patch(`/driver/deliveries/${deliveryId}/status`, { status });
    return adaptKeys(data);
  },

  async getEarnings(params = {}) {
    const data = await httpClient.get('/driver/earnings', { params });
    return adaptKeys(data);
  },

  async getEarningsStats() {
    const data = await httpClient.get('/driver/earnings/stats');
    return adaptKeys(data);
  },
};

export default driverService;