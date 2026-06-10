/**
 * Admin Service — Real API calls for admin panel
 * Uses httpClient to communicate with delivra-api
 * API format: { success: true, data: { ... } }
 */

import httpClient from './httpClient';

function extractData(response) {
  // API renvoie { success: true, data: { ... } }
  return response && response.data ? response.data : response;
}

function mapUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    full_name: u.full_name || '',
    email: u.email || '',
    phone: u.phone || '',
    role: (u.role || '').toLowerCase(),
    avatar: u.avatar || null,
    is_active: u.is_active !== undefined ? u.is_active : true,
    created_at: u.created_at || new Date().toISOString(),
  };
}

function mapOrder(o) {
  if (!o) return null;
  return {
    id: o.id,
    status: o.status,
    pickup_address: o.pickup_address || '',
    delivery_address: o.delivery_address || '',
    price: o.total_price || o.price || 0,
    client_name: o.client_name || (o.client ? o.client.full_name : '') || '',
    driver_name: o.driver_name || (o.driver ? o.driver.full_name : '') || '',
    client: o.client ? { full_name: o.client.full_name, phone: o.client.phone } : { full_name: o.client_name || '' },
    driver: o.driver ? { full_name: o.driver.full_name, phone: o.driver.phone } : { full_name: o.driver_name || '' },
    created_at: o.created_at || new Date().toISOString(),
    updated_at: o.updated_at || new Date().toISOString(),
  };
}

function mapTransaction(t) {
  if (!t) return null;
  return {
    id: t.id,
    amount: t.amount || 0,
    type: t.type || '',
    status: t.status || '',
    user_id: t.user_id,
    description: t.description || '',
    created_at: t.created_at || new Date().toISOString(),
  };
}

const adminService = {
  async getDashboard() {
    const response = await httpClient.get('/admin/dashboard');
    const data = extractData(response);
    return {
      stats: data.stats || data,
      recentActivity: {
        deliveries: (data.recent_deliveries || data.recentActivity?.deliveries || []).map(mapOrder),
        users: (data.recent_users || data.recentActivity?.users || []).map(mapUser),
      },
    };
  },

  async getUsers() {
    const response = await httpClient.get('/admin/users');
    // API : { success: true, data: { users: [...], pagination: {...} } }
    const data = extractData(response);
    const list = Array.isArray(data) ? data : data.users || [];
    return list.map(mapUser);
  },

  async blockUser(id) {
    const response = await httpClient.post(`/admin/users/${id}/block`);
    return { message: response.message || 'User blocked' };
  },

  async unblockUser(id) {
    const response = await httpClient.post(`/admin/users/${id}/unblock`);
    return { message: response.message || 'User unblocked' };
  },

  async deleteUser(id) {
    const response = await httpClient.delete(`/admin/users/${id}`);
    return { message: response.message || 'User deleted' };
  },

  async getOrders() {
    const response = await httpClient.get('/admin/orders');
    const data = extractData(response);
    const list = Array.isArray(data) ? data : data.orders || [];
    return list.map(mapOrder);
  },

  async updateOrderStatus(id, status) {
    const response = await httpClient.put(`/admin/orders/${id}/status`, { status });
    return { message: response.message || 'Status updated' };
  },

  async getTransactions() {
    const response = await httpClient.get('/admin/transactions');
    const list = Array.isArray(response) ? response : response.transactions || [];
    return list.map(mapTransaction);
  },

  async getSystemStats() {
    const response = await httpClient.get('/admin/system-stats');
    return response.stats || response;
  },
};

export default adminService;