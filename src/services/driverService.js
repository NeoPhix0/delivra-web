/**
 * Driver Service — Real API calls for the driver space
 * Uses httpClient to communicate with delivra-api
 */

import httpClient from './httpClient';

function mapDelivery(d) {
  if (!d) return null;
  return {
    id: d.id,
    status: d.status,
    pickup_address: d.pickupAddress || d.pickup_address || '',
    delivery_address: d.deliveryAddress || d.delivery_address || '',
    pickup_lat: d.pickupLat || d.pickup_lat,
    pickup_lng: d.pickupLng || d.pickup_lng,
    delivery_lat: d.deliveryLat || d.delivery_lat,
    delivery_lng: d.deliveryLng || d.delivery_lng,
    notes: d.notes || d.description || '',
    price: d.totalPrice || d.total_price || d.price,
    client_name: d.client?.fullName || d.client_name || '',
    client_phone: d.client?.phone || d.client_phone || '',
    distance: d.distance,
    created_at: d.createdAt || d.created_at || new Date().toISOString(),
  };
}

function mapProfile(p) {
  if (!p) return null;
  return {
    id: p.id,
    full_name: p.full_name || p.fullName || '',
    email: p.email || '',
    phone: p.phone || '',
    avatar: p.avatar || p.profile_picture || null,
    rating: p.rating || 0,
    total_deliveries: p.totalDeliveries || p.total_deliveries || 0,
    vehicle_type: p.vehicleType || p.vehicle_type || 'MOTORCYCLE',
    is_online: p.isOnline !== undefined ? p.isOnline : p.is_online,
    is_available: p.isAvailable !== undefined ? p.isAvailable : p.is_available,
    experience_years: p.experienceYears || p.experience_years || 0,
    languages: p.languages || [],
  };
}

function mapEarnings(e) {
  if (!e) return null;
  return {
    total: e.total || 0,
    today: e.today || e.today_earnings || 0,
    week: e.week || e.week_earnings || 0,
    month: e.month || e.month_earnings || 0,
    count: e.count || e.deliveryCount || 0,
  };
}

const driverService = {
  async getAvailableDeliveries() {
    const response = await httpClient.get('/driver/available-deliveries');
    const deliveries = Array.isArray(response) ? response : response.deliveries || [];
    return deliveries.map(mapDelivery);
  },

  async acceptDelivery(id) {
    const response = await httpClient.post(`/driver/deliveries/${id}/accept`);
    return { message: response.message || 'Delivery accepted' };
  },

  async rejectDelivery(id) {
    const response = await httpClient.post(`/driver/deliveries/${id}/reject`);
    return { message: response.message || 'Delivery rejected' };
  },

  async updateDeliveryStatus(id, status) {
    const response = await httpClient.patch(`/driver/deliveries/${id}/status`, { status });
    return { message: response.message || 'Status updated' };
  },

  async getDeliveries() {
    const response = await httpClient.get('/driver/deliveries');
    const deliveries = Array.isArray(response) ? response : response.deliveries || [];
    return deliveries.map(mapDelivery);
  },

  async updateOnlineStatus(isOnline) {
    const response = await httpClient.put('/driver/online-status', { isOnline });
    return { message: response.message || 'Status updated' };
  },

  async updateLocation(lat, lng) {
    const response = await httpClient.put('/driver/location', { lat, lng });
    return { message: response.message || 'Location updated' };
  },

  async getEarnings() {
    const response = await httpClient.get('/driver/earnings');
    const earnings = Array.isArray(response) ? response : response.earnings || [];
    return earnings.map(mapEarnings);
  },

  async getEarningsStats() {
    const response = await httpClient.get('/driver/earnings/stats');
    return mapEarnings(response);
  },

  async getProfile() {
    const response = await httpClient.get('/driver/profile');
    const raw = response.user || response.driver || response.profile || response;
    return { profile: mapProfile(raw) };
  },

  async updateProfile(data) {
    const payload = {};
    if (data.full_name !== undefined) payload.fullName = data.full_name;
    if (data.phone !== undefined) payload.phone = data.phone;
    if (data.vehicle_type !== undefined) payload.vehicleType = data.vehicle_type;
    if (data.is_online !== undefined) payload.isOnline = data.is_online;
    if (data.is_available !== undefined) payload.isAvailable = data.is_available;
    const response = await httpClient.put('/driver/profile', payload);
    return { message: response.message || 'Profile updated' };
  },
};

export default driverService;