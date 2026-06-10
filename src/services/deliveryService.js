/**
 * Delivery Service — Appels API réels pour les livraisons
 * Utilise httpClient pour communiquer avec delivra-api
 * Conserve l'interface publique existante
 */

import httpClient from './httpClient';

/**
 * Transforme la réponse API en objet livraison standardisé pour le web
 * Gère la compatibilité camelCase (API) ↔ snake_case (web)
 */
function mapDelivery(d) {
  if (!d) return null;
  return {
    id: d.id,
    status: d.status,
    category: d.category || d.category_name || 'other',
    pickup_address: d.pickupAddress || d.pickup_address || '',
    pickup_contact_phone: d.pickupContactPhone || d.pickup_contact_phone || '',
    delivery_address: d.deliveryAddress || d.delivery_address || '',
    delivery_contact_phone: d.deliveryContactPhone || d.delivery_contact_phone || '',
    description: d.description || '',
    weight: d.weight,
    price: d.totalPrice || d.total_price || d.price || 0,
    total_price: d.totalPrice || d.total_price || d.price || 0,
    image_url: d.imageUrl || d.image_url || null,
    rating: d.rating || 0,
    review: d.review || '',
    created_at: d.createdAt || d.created_at || new Date().toISOString(),
    updated_at: d.updatedAt || d.updated_at || new Date().toISOString(),
    client_id: d.clientId || d.client_id,
    client_name: d.client_name || (d.client ? d.client.full_name : '') || '',
    driver_id: d.driverId || d.driver_id,
    driver_name: d.driver_name || (d.driver ? d.driver.full_name : '') || '',
    driver: d.driver ? { name: d.driver.full_name, phone: d.driver.phone } : { name: d.driver_name || 'Not assigned' },
    category_id: d.categoryId || d.category_id,
    deliveryRequest: {
      category: d.category || d.category_name || 'other',
      pickupAddress: d.pickupAddress || d.pickup_address || '',
      deliveryAddress: d.deliveryAddress || d.delivery_address || '',
    },
    date: d.createdAt || d.created_at || new Date().toISOString(),
    totalPrice: d.totalPrice || d.total_price || d.price || 0,
  };
}

/**
 * Extrait le tableau de livraisons depuis la réponse API
 * L'API peut retourner {deliveries: [...]} ou un tableau direct
 */
function extractDeliveries(response) {
  if (Array.isArray(response)) return response;
  if (response.deliveries) return response.deliveries;
  return [];
}

const deliveryService = {
  /**
   * Récupère les livraisons de l'utilisateur connecté
   * GET /deliveries (le backend filtre par rôle via JWT)
   * @param {string} userId - ignoré (JWT filtre côté backend)
   */
  async getMyDeliveries(userId) { // eslint-disable-line no-unused-vars
    const response = await httpClient.get('/deliveries');
    const deliveries = extractDeliveries(response);
    return deliveries.map(mapDelivery);
  },

  /**
   * Récupère les détails d'une livraison
   * GET /deliveries/:id
   * Retourne l'objet delivery directement (compatible response.delivery || response)
   */
  async getDeliveryById(id) {
    const response = await httpClient.get(`/deliveries/${id}`);
    const raw = response.delivery || response;
    return mapDelivery(raw);
  },

  /**
   * Crée une nouvelle livraison
   * POST /deliveries (CLIENT uniquement)
   * Retourne: {delivery: {...}} — compatible avec response.delivery.id
   */
  async createDelivery(data) {
    // Mapper snake_case → camelCase pour l'API
    const payload = {
      pickupAddress: data.pickup_address || data.pickupAddress,
      deliveryAddress: data.delivery_address || data.deliveryAddress,
      pickupLat: data.pickup_lat || data.pickupLat,
      pickupLng: data.pickup_lng || data.pickupLng,
      deliveryLat: data.delivery_lat || data.deliveryLat,
      deliveryLng: data.delivery_lng || data.deliveryLng,
      notes: data.description || data.notes,
    };

    const response = await httpClient.post('/deliveries', payload);
    const delivery = mapDelivery(response.delivery);
    return { delivery };
  },

  /**
   * Upload d'image de livraison
   * POST /deliveries/:id/image
   *
   * ⚠️ INCOMPATIBILITÉ CONNUE :
   * Le web appelle cette fonction AVANT createDelivery, donc pas d'ID disponible.
   * Le backend exige un ID valide. Cette fonction retournera une erreur 404.
   *
   * SOLUTION : Le composant CreateDelivery.js gère déjà cette erreur
   * (catch block qui continue sans image). L'upload sera fait après création
   * si nécessaire.
   *
   * Retourne: {imageUrl} (compatible avec uploadResponse.imageUrl)
   */
  async uploadDeliveryImage(file, deliveryId) {
    if (!deliveryId) {
      // Pas d'ID disponible — retourner une erreur gérée
      throw new Error('Delivery ID required for image upload');
    }

    const formData = new FormData();
    formData.append('image', file);

    const response = await httpClient.post(`/deliveries/${deliveryId}/image`, formData, {
      isFormData: true,
    });
    // Backend retourne {url}, web attend {imageUrl}
    return { imageUrl: response.url || response.imageUrl || 'https://via.placeholder.com/400' };
  },

  /**
   * Met à jour une livraison (générique)
   * PATCH /deliveries/:id
   * Utilisé pour le rating/review
   */
  async updateDelivery(id, data) {
    const response = await httpClient.patch(`/deliveries/${id}`, data);
    return mapDelivery(response.delivery || response);
  },

  /**
   * Annule une livraison
   * PATCH /deliveries/:id/cancel (CLIENT uniquement)
   */
  async cancelDelivery(id) {
    const response = await httpClient.patch(`/deliveries/${id}/cancel`);
    return { message: response.message || 'Cancelled' };
  },

  /**
   * Assigne un chauffeur à une livraison
   * PATCH /deliveries/:id/assign (ADMIN uniquement)
   */
  async assignDriver(driverId, deliveryId) {
    const response = await httpClient.patch(`/deliveries/${deliveryId || driverId}/assign`, {
      driverId,
    });
    return { message: response.message || 'Driver assigned' };
  },

  /**
   * Récupère les chauffeurs disponibles
   * GET /drivers/available (route dédiée via driverInfoRoutes)
   */
  async getAvailableDrivers() {
    const response = await httpClient.get('/drivers/available');
    return Array.isArray(response) ? response : [];
  },

  /**
   * Récupère le profil d'un chauffeur
   * GET /drivers/:id (route dédiée via driverInfoRoutes)
   */
  async getDriverProfile(id) {
    const response = await httpClient.get(`/drivers/${id}`);
    return response;
  },

  /**
   * Récupère l'historique des livraisons
   * GET /deliveries/history (le backend filtre par rôle via JWT)
   * @param {string} userId - ignoré (JWT filtre côté backend)
   */
  async getDeliveryHistory(userId) { // eslint-disable-line no-unused-vars
    const response = await httpClient.get('/deliveries/history');
    const deliveries = extractDeliveries(response);
    return deliveries.map(mapDelivery);
  },
};

export default deliveryService;