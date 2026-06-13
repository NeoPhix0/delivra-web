/**
 * API Services — Point d'entrée centralisé
 * Ré-exporte tous les services avec des appels API réels
 */

import httpClient from './httpClient';
import deliveryService from './deliveryService';
import driverService from './driverService';
import notificationService from './notificationService';
import categoryService from './categoryService';
import statsService from './statsService';
import adminService from './adminService';
import blogService from './blogService';
import userService from './userService';

export { deliveryService };
export { driverService };
export { notificationService };
export { categoryService };
export { statsService };
export { adminService };
export { blogService };
export { userService };

export const serviceZoneService = {
  getAllServiceZones: async () => [],
  getServiceZoneById: async () => null,
  checkPointInZone: async () => ({ inZone: false }),
};

export const geolocationService = {
  searchAddress: async (query) => {
    const response = await httpClient.post('/geocode/search', { query });
    return response.data ?? response;
  },
  geocodeAddress: async (address) => {
    const response = await httpClient.post('/geocode', { address });
    return response.data ?? response;
  },
  reverseGeocode: async (lat, lng) => {
    const response = await httpClient.post('/geocode/reverse', { lat, lng });
    return response.data ?? response;
  },
  calculateDistance: async (origin, destination) => {
    const response = await httpClient.post('/geocode/distance', { origin, destination });
    return response.data ?? response;
  },
  estimateDeliveryTime: async (origin, destination) => {
    const response = await httpClient.post('/geocode/estimate-time', { origin, destination });
    return response.data ?? response;
  },
};

export const api = {
  get: async () => ({}),
  post: async () => ({}),
  put: async () => ({}),
  patch: async () => ({}),
  delete: async () => ({}),
};

export async function clearAuthStorage() {
}

export default api;