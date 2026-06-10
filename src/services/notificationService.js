/**
 * Notification Service — Appels API réels pour les notifications
 * Utilise httpClient pour communiquer avec delivra-api
 */

import httpClient from './httpClient';

function mapNotification(n) {
  if (!n) return null;
  return {
    id: n.id,
    title: n.title || '',
    message: n.message || n.body || '',
    type: n.type || 'info',
    is_read: n.isRead !== undefined ? n.isRead : n.is_read || false,
    created_at: n.createdAt || n.created_at || new Date().toISOString(),
    data: n.data || null,
  };
}

const notificationService = {
  /**
   * Liste des notifications de l'utilisateur connecté
   * GET /notifications
   */
  async getNotifications() {
    const response = await httpClient.get('/notifications');
    const list = Array.isArray(response) ? response : response.notifications || [];
    return list.map(mapNotification);
  },

  /**
   * Marque toutes les notifications comme lues
   * PATCH /notifications/read-all
   */
  async markAllAsRead() {
    const response = await httpClient.patch('/notifications/read-all');
    return { message: response.message || 'All notifications marked as read' };
  },

  /**
   * Nombre de notifications non lues
   * GET /notifications/unread-count
   */
  async getUnreadCount() {
    const response = await httpClient.get('/notifications/unread-count');
    return { count: response.count || response.unreadCount || 0 };
  },

  /**
   * Marque une notification comme lue
   * PATCH /notifications/:id/read
   */
  async markAsRead(id) {
    const response = await httpClient.patch(`/notifications/${id}/read`);
    return { message: response.message || 'Notification marked as read' };
  },

  /**
   * Supprime une notification
   * DELETE /notifications/:id
   */
  async deleteNotification(id) {
    const response = await httpClient.delete(`/notifications/${id}`);
    return { message: response.message || 'Notification deleted' };
  },
};

export default notificationService;