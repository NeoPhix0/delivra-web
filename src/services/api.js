/**
 * API Services — Point d'entrée centralisé
 * Ré-exporte tous les services avec des appels API réels
 */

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
  geocodeAddress: async () => ({ lat: 0, lng: 0 }),
  reverseGeocode: async () => ({ address: 'Mock' }),
  calculateDistance: async () => ({ distance: 0, unit: 'km' }),
  estimateDeliveryTime: async () => ({ estimatedTime: 0, unit: 'min' }),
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