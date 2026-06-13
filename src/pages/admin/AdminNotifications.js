import React from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../hooks/useNotifications';
import { FaBell, FaCheck, FaTrash } from 'react-icons/fa';

export default function AdminNotifications() {
  const { user } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications(user);

  return (
    <AdminLayout>
      <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <FaBell size={24} color="#1A3A8F" />
            <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '700', color: '#1A3A8F' }}>
              Notifications
            </h1>
            {unreadCount > 0 && (
              <span style={{
                backgroundColor: '#FF6B1A',
                color: '#fff',
                borderRadius: '12px',
                padding: '2px 10px',
                fontSize: '13px',
                fontWeight: '600',
              }}>
                {unreadCount} unread
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                backgroundColor: '#1A3A8F', color: '#fff',
                border: 'none', borderRadius: '8px',
                padding: '8px 16px', cursor: 'pointer', fontSize: '14px',
              }}
            >
              <FaCheck size={12} /> Mark all as read
            </button>
          )}
        </div>

        {/* Notifications List */}
        {notifications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#999' }}>
            <FaBell size={48} style={{ marginBottom: '16px', opacity: 0.3 }} />
            <p style={{ fontSize: '16px' }}>No notifications yet</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => !notif.isRead && markAsRead(notif.id)}
                style={{
                  backgroundColor: notif.isRead ? '#fff' : '#EEF2FF',
                  border: `1px solid ${notif.isRead ? '#eee' : '#C7D2FE'}`,
                  borderRadius: '12px',
                  padding: '16px',
                  cursor: notif.isRead ? 'default' : 'pointer',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  transition: 'background 0.2s',
                }}
              >
                <div style={{
                  width: '40px', height: '40px', borderRadius: '50%',
                  backgroundColor: '#1A3A8F', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <FaBell size={16} color="#fff" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <p style={{ margin: '0 0 4px 0', fontWeight: notif.isRead ? '400' : '600', color: '#333', fontSize: '14px' }}>
                      {notif.title}
                    </p>
                    {!notif.isRead && (
                      <span style={{
                        width: '8px', height: '8px', borderRadius: '50%',
                        backgroundColor: '#FF6B1A', flexShrink: 0, marginLeft: '8px', marginTop: '4px',
                      }} />
                    )}
                  </div>
                  <p style={{ margin: '0 0 6px 0', color: '#666', fontSize: '13px' }}>
                    {notif.message}
                  </p>
                  <p style={{ margin: 0, color: '#999', fontSize: '12px' }}>
                    {new Date(notif.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}