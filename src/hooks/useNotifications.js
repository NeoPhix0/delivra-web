/**
 * useNotifications Hook
 * Manages real-time notifications via REST API + Socket.io
 * - Fetches unread count and initial notifications on mount
 * - Listens for real-time notifications via socket
 * - Provides markAsRead and markAllAsRead helpers
 */

import { useEffect, useState, useCallback } from 'react';
import { showInfo } from '../components/common/ToastNotifications';
import notificationService from '../services/notificationService';
import socketService from '../services/socketService';

export const useNotifications = (user) => {
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const data = await notificationService.getUnreadCount();
      setUnreadCount(data.count ?? data ?? 0);
    } catch (e) {}
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const data = await notificationService.getUserNotifications();
      setNotifications(data.notifications ?? data ?? []);
    } catch (e) {}
  }, []);

  useEffect(() => {
    if (!user) return;
    fetchUnreadCount();
    fetchNotifications();
    const token = localStorage.getItem('authToken');
    socketService.connect(token);
    socketService.joinUserRoom(user.id);
    socketService.onNotification((notification) => {
      setUnreadCount(prev => prev + 1);
      setNotifications(prev => [notification, ...prev]);
      showInfo(notification.message || notification.title);
    });
    return () => socketService.offNotification();
  }, [user]);

  const markAsRead = useCallback(async (id) => {
    try {
      await notificationService.markNotificationAsRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (e) {}
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await notificationService.markAllNotificationsAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (e) {}
  }, []);

  return { unreadCount, notifications, fetchUnreadCount, fetchNotifications, markAsRead, markAllAsRead };
};