/**
 * API SERVICES — Barrel file
 * Re-exporte tous les services réels pour les pages web
 *
 * Les pages web importent depuis ce fichier (ex: import { deliveryService } from '../../services/api')
 * Tous les exports restent identiques pour ne pas casser les imports existants.
 */

export { default as deliveryService } from './deliveryService';
export { default as userService } from './userService';
export { default as driverService } from './driverService';
export { default as notificationService } from './notificationService';
export { default as categoryService } from './categoryService';
export { default as statsService } from './statsService';
export { default as adminService } from './adminService';
export { default as blogService } from './blogService';

// Services optionnels (geolocation, service-zone) — peuvent être créés plus tard
// Pour l'instant, on garde des mocks minimalistes pour ne pas casser les imports
export const geolocationService = {
  geocodeAddress: async () => ({ lat: 0, lng: 0 }),
  reverseGeocode: async () => ({ address: 'Rue inconnue' }),
  calculateDistance: async () => ({ distance: 0, unit: 'km' }),
  estimateDeliveryTime: async () => ({ estimatedTime: 0, unit: 'min' }),
};

export const serviceZoneService = {
  getAllServiceZones: async () => [],
  getServiceZoneById: async () => null,
  checkPointInZone: async () => ({ inZone: false }),
};

// Alias pour la rétrocompatibilité — certains composants importent { api }
export const api = {
  get: async () => ({}),
  post: async () => ({}),
  put: async () => ({}),
  patch: async () => ({}),
  delete: async () => ({}),
};

export async function clearAuthStorage() {
  // Déprécié — utiliser unifiedAuthService.logout() à la place
  console.warn('[DEPRECATED] clearAuthStorage — utiliser unifiedAuthService.logout()');
}

export default api;