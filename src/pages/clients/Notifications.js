import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaBell, FaCheckCircle, FaTruck, FaStar, 
  FaTag, FaPercent, FaInfoCircle, FaTrashAlt, FaHome, 
  FaClipboardList, FaUser, FaClock
} from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import { notificationService } from '../../services/api';
import ClientLayout from '../../components/layout/ClientLayout';
import GlobalBackButton from '../../components/common/GlobalBackButton';

const Notifications = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await notificationService.getUserNotifications();
      console.log('Notifications response:', response);
      
      const notificationsList = response.notifications || response || [];
      
      const formattedNotifications = notificationsList.map((n, index) => ({
        id: n.id || index,
        type: getNotificationType(n.type || n.title),
        title: n.title || 'Notification',
        message: n.message || n.content || '',
        time: formatTime(n.created_at || n.createdAt),
        read: n.is_read || n.read || false,
        icon: getNotificationIcon(n.type || n.title),
        bgColor: getNotificationBgColor(n.type || n.title),
        data: n.data || {}
      }));
      
      setNotifications(formattedNotifications);
    } catch (error) {
      console.error('Failed to load notifications:', error);
      showError('Failed to load notifications');
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const getNotificationType = (type) => {
    if (!type) return 'info';
    if (type.includes('order') || type.includes('delivery')) return 'order';
    if (type.includes('driver')) return 'driver';
    if (type.includes('promo') || type.includes('offer')) return 'promo';
    if (type.includes('rate')) return 'rating';
    return 'info';
  };

  const getNotificationIcon = (type) => {
    if (!type) return <FaInfoCircle size={20} color="#3B82F6" />;
    if (type.includes('order') || type.includes('delivery')) return <FaCheckCircle size={20} color="#22C55E" />;
    if (type.includes('driver')) return <FaTruck size={20} color="#FF6B35" />;
    if (type.includes('promo') || type.includes('offer')) return <FaPercent size={20} color="#8B5CF6" />;
    if (type.includes('rate')) return <FaStar size={20} color="#F59E0B" />;
    return <FaInfoCircle size={20} color="#3B82F6" />;
  };

  const getNotificationBgColor = (type) => {
    if (!type) return '#DBEAFE';
    if (type.includes('order') || type.includes('delivery')) return '#D1FAE5';
    if (type.includes('driver')) return '#FFEDD5';
    if (type.includes('promo') || type.includes('offer')) return '#EDE9FE';
    if (type.includes('rate')) return '#FEF3C7';
    return '#DBEAFE';
  };

  const formatTime = (dateString) => {
    if (!dateString) return 'Just now';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays} days ago`;
  };

  const getFilteredNotifications = () => {
    if (filter === 'all') return notifications;
    if (filter === 'unread') return notifications.filter(n => !n.read);
    if (filter === 'read') return notifications.filter(n => n.read);
    return notifications;
  };

  const markAsRead = async (id) => {
    try {
      await notificationService.markNotificationAsRead(id);
      setNotifications(notifications.map(n => 
        n.id === id ? { ...n, read: true } : n
      ));
      showSuccess('Notification marked as read');
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllNotificationsAsRead();
      setNotifications(notifications.map(n => ({ ...n, read: true })));
      showSuccess('All notifications marked as read');
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await notificationService.deleteNotification(id);
      setNotifications(notifications.filter(n => n.id !== id));
      showSuccess('Notification deleted');
    } catch (error) {
      console.error('Failed to delete notification:', error);
      setNotifications(notifications.filter(n => n.id !== id));
    }
  };

  const clearAll = () => {
    if (window.confirm('Are you sure you want to clear all notifications?')) {
      setNotifications([]);
      showSuccess('All notifications cleared');
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const filteredNotifications = getFilteredNotifications();

  if (loading) {
    return (
      <ClientLayout>
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Loading notifications...</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
      </ClientLayout>
    );
  }

  return (
    <ClientLayout>
    <div style={styles.container}>
      <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} style={styles.header}>
        <GlobalBackButton />
        <h1 style={styles.title}>Notifications</h1>
        <button onClick={clearAll} style={styles.clearBtn}><FaTrashAlt size={14} /></button>
      </motion.div>

      <div style={styles.statsBar}>
        <div style={styles.statItem}>
          <span style={styles.statValue}>{notifications.length}</span>
          <span style={styles.statLabel}>Total</span>
        </div>
        <div style={styles.statDivider}></div>
        <div style={styles.statItem}>
          <span style={styles.statValue}>{unreadCount}</span>
          <span style={styles.statLabel}>Unread</span>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllAsRead} style={styles.markAllBtn}>Mark all as read</button>
        )}
      </div>

      <div style={styles.filterContainer}>
        <button onClick={() => setFilter('all')} style={{...styles.filterBtn, ...(filter === 'all' ? styles.filterBtnActive : {})}}>All</button>
        <button onClick={() => setFilter('unread')} style={{...styles.filterBtn, ...(filter === 'unread' ? styles.filterBtnActive : {})}}>Unread {unreadCount > 0 && <span style={styles.unreadBadge}>{unreadCount}</span>}</button>
        <button onClick={() => setFilter('read')} style={{...styles.filterBtn, ...(filter === 'read' ? styles.filterBtnActive : {})}}>Read</button>
      </div>

      {filteredNotifications.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>🔔</div>
          <h3 style={styles.emptyTitle}>No notifications</h3>
          <p style={styles.emptyText}>You're all caught up!</p>
        </div>
      ) : (
        <div style={styles.notificationsList}>
          {filteredNotifications.map((notif, idx) => (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ scale: 1.01 }}
              style={{...styles.notificationCard, backgroundColor: notif.read ? 'white' : notif.bgColor}}
            >
              <div style={styles.notificationIcon}>{notif.icon}</div>
              <div style={styles.notificationContent}>
                <div style={styles.notificationHeader}>
                  <h4 style={styles.notificationTitle}>{notif.title}</h4>
                  {!notif.read && <span style={styles.unreadDot}></span>}
                </div>
                <p style={styles.notificationMessage}>{notif.message}</p>
                <div style={styles.notificationFooter}>
                  <span style={styles.notificationTime}><FaClock size={10} /> {notif.time}</span>
                  {!notif.read && (
                    <button onClick={() => markAsRead(notif.id)} style={styles.markReadBtn}>Mark as read</button>
                  )}
                  <button onClick={() => deleteNotification(notif.id)} style={styles.deleteBtn}>Delete</button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
    </ClientLayout>
  );
};

const styles = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #FFF5F0, #FFE8E0)', padding: '20px', paddingBottom: '20px' },
  loadingContainer: { minHeight: '100vh', background: 'linear-gradient(135deg, #FFF5F0, #FFE8E0)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' },
  spinner: { width: '45px', height: '45px', border: '3px solid #E5E5E5', borderTopColor: '#FF6B35', borderRadius: '50%', animation: 'spin 1s linear infinite' },
  loadingText: { marginTop: '16px', color: '#FF6B35', fontSize: '14px' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' },
  backBtn: { background: 'white', border: 'none', width: '38px', height: '38px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', color: '#FF6B35' },
  title: { fontSize: '20px', fontWeight: 'bold', color: '#1E293B', margin: 0 },
  clearBtn: { background: 'white', border: 'none', width: '38px', height: '38px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#EF4444', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  statsBar: { display: 'flex', alignItems: 'center', gap: '16px', background: 'white', borderRadius: '20px', padding: '12px 20px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  statItem: { display: 'flex', alignItems: 'baseline', gap: '6px' },
  statValue: { fontSize: '20px', fontWeight: 'bold', color: '#FF6B35' },
  statLabel: { fontSize: '12px', color: '#64748B' },
  statDivider: { width: '1px', height: '24px', background: '#E2E8F0' },
  markAllBtn: { marginLeft: 'auto', background: 'none', border: 'none', color: '#3B82F6', fontSize: '12px', cursor: 'pointer' },
  filterContainer: { display: 'flex', gap: '12px', marginBottom: '20px' },
  filterBtn: { padding: '8px 20px', background: 'white', border: '1px solid #E2E8F0', borderRadius: '30px', fontSize: '13px', cursor: 'pointer', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px' },
  filterBtnActive: { background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', border: 'none' },
  unreadBadge: { background: '#EF4444', color: 'white', borderRadius: '50%', width: '18px', height: '18px', fontSize: '10px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' },
  emptyState: { textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: '24px' },
  emptyIcon: { fontSize: '64px', marginBottom: '16px' },
  emptyTitle: { fontSize: '20px', fontWeight: '600', color: '#1E293B', marginBottom: '8px' },
  emptyText: { fontSize: '14px', color: '#64748B' },
  notificationsList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  notificationCard: { display: 'flex', gap: '14px', padding: '16px', borderRadius: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', transition: 'all 0.3s' },
  notificationIcon: { width: '44px', height: '44px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  notificationContent: { flex: 1 },
  notificationHeader: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' },
  notificationTitle: { fontSize: '15px', fontWeight: '600', color: '#1E293B', margin: 0 },
  unreadDot: { width: '8px', height: '8px', borderRadius: '50%', background: '#FF6B35' },
  notificationMessage: { fontSize: '13px', color: '#64748B', marginBottom: '10px', lineHeight: '1.4' },
  notificationFooter: { display: 'flex', alignItems: 'center', gap: '12px' },
  notificationTime: { fontSize: '10px', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '4px' },
  markReadBtn: { background: 'none', border: 'none', color: '#3B82F6', fontSize: '11px', cursor: 'pointer' },
  deleteBtn: { background: 'none', border: 'none', color: '#EF4444', fontSize: '11px', cursor: 'pointer' },
};

export default Notifications;