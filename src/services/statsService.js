/**
 * Stats Service — Real API calls for statistics
 * Uses httpClient to communicate with delivra-api
 * API returns: { success: true, data: { ...stats } }
 */

import httpClient from './httpClient';

function mapUserStats(s) {
  if (!s) return {};
  return {
    total_deliveries: s.total_deliveries || 0,
    active_deliveries: s.active_deliveries || 0,
    completed_deliveries: s.completed_deliveries || 0,
    pending_deliveries: s.pending_deliveries || 0,
    cancelled_deliveries: s.cancelled_deliveries || 0,
    total_spent: s.total_spent || 0,
  };
}

function mapDriverStats(s) {
  if (!s) return {};
  return {
    total_deliveries: s.total_deliveries || 0,
    active_deliveries: s.active_deliveries || 0,
    completed_deliveries: s.completed_deliveries || 0,
    cancelled_deliveries: s.cancelled_deliveries || 0,
    total_earnings: s.total_earnings || 0,
    average_rating: s.average_rating || 0,
    is_online: s.is_online !== undefined ? s.is_online : false,
    earnings: {
      today: s.today_earnings || 0,
      week: s.week_earnings || 0,
      month: s.month_earnings || 0,
    },
  };
}

function mapAdminStats(s) {
  if (!s) return {};
  return {
    total_users: s.total_users || 0,
    total_drivers: s.total_drivers || 0,
    total_clients: s.total_clients || 0,
    total_deliveries: s.total_deliveries || 0,
    active_deliveries: s.active_deliveries || 0,
    completed_deliveries: s.completed_deliveries || 0,
    pending_deliveries: s.pending_deliveries || 0,
    total_earnings: s.total_earnings || 0,
    revenue_today: s.revenue_today || 0,
    revenue_week: s.revenue_week || 0,
    revenue_month: s.revenue_month || 0,
  };
}

const statsService = {
  async getUserStats() {
    const response = await httpClient.get('/stats/user');
    // API: { success: true, data: { ... } }
    const raw = response && response.data ? response.data : response;
    return mapUserStats(raw);
  },

  async getDriverStats() {
    const response = await httpClient.get('/stats/driver');
    const raw = response && response.data ? response.data : response;
    return mapDriverStats(raw);
  },

  async getAdminStats() {
    const response = await httpClient.get('/stats/admin');
    const raw = response && response.data ? response.data : response;
    return mapAdminStats(raw);
  },
};

export default statsService;