/**
 * Admin Service — Appels API réels pour l'administration
 * Utilise httpClient pour communiquer avec delivra-api
 * Toutes les réponses snake_case sont converties en camelCase via adaptKeys()
 */

import httpClient from './httpClient';
import { adaptKeys } from '../utils/formatters';

const adminService = {
  async getDashboard() {
    const data = await httpClient.get('/admin/dashboard');
    return adaptKeys(data);
  },

  async getUsers(params = {}) {
    const data = await httpClient.get('/admin/users', { params });
    if (data.users) {
      data.users = adaptKeys(data.users);
    }
    return adaptKeys(data);
  },

  async blockUser(id) {
    const data = await httpClient.post(`/admin/users/${id}/block`);
    return data;
  },

  async unblockUser(id) {
    const data = await httpClient.post(`/admin/users/${id}/unblock`);
    return data;
  },

  async deleteUser(id) {
    const data = await httpClient.delete(`/admin/users/${id}`);
    return data;
  },

  async getOrders(params = {}) {
    const data = await httpClient.get('/admin/orders', { params });
    if (data.orders) {
      data.orders = adaptKeys(data.orders);
    }
    return adaptKeys(data);
  },

  async updateOrderStatus(id, status) {
    const data = await httpClient.put(`/admin/orders/${id}/status`, { status });
    return adaptKeys(data);
  },

  async getTransactions(params = {}) {
    const data = await httpClient.get('/admin/transactions', { params });
    if (data.transactions) {
      data.transactions = adaptKeys(data.transactions);
    }
    return adaptKeys(data);
  },

  async getSystemStats() {
    const data = await httpClient.get('/admin/system-stats');
    return adaptKeys(data);
  },
};

export default adminService;