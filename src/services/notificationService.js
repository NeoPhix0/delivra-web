/**
 * Notification Service — Appels API réels pour les notifications
 * Utilise httpClient pour communiquer avec delivra-api
 * Toutes les réponses snake_case sont converties en camelCase via adaptKeys()
 */

import httpClient from './httpClient';
import { adaptKeys } from '../utils/formatters';

const notificationService = {
  async getUserNotifications() {
    const data = await httpClient.get('/notifications');
    if (data.notifications) {
      data.notifications = adaptKeys(data.notifications);
    }
    return adaptKeys(data);
  },

  async markNotificationAsRead(id) {
    const data = await httpClient.patch(`/notifications/${id}/read`);
    return data;
  },

  async markAllNotificationsAsRead() {
    const data = await httpClient.patch('/notifications/read-all');
    return data;
  },

  async deleteNotification(id) {
    const data = await httpClient.delete(`/notifications/${id}`);
    return data;
  },

  async getUnreadCount() {
    const data = await httpClient.get('/notifications/unread-count');
    return data;
  },
};

export default notificationService;