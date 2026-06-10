import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaBox, FaTruck, FaStar, FaClock, FaCheckCircle, FaTimesCircle,
  FaEye, FaCalendarAlt, FaTimes, FaPlus
} from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { deliveryService } from '../../services/api';
import ClientLayout from '../../components/layout/ClientLayout';
import GlobalBackButton from '../../components/common/GlobalBackButton';
import { formatPrice, getStatusLabel, safeStr } from '../../utils/formatters';

const categoryImages = {
  food: 'https://i.pinimg.com/736x/98/5f/bd/985fbd5ccb14790529a05f41b052cf4d.jpg',
  documents: 'https://i.pinimg.com/736x/3a/44/8b/3a448b36f1117dfdef614bd11eed4409.jpg',
  electronics: 'https://i.pinimg.com/736x/2a/f9/0b/2af90bbded939670905d9dcb707f499d.jpg',
  clothing: 'https://i.pinimg.com/1200x/53/55/cf/5355cf7fa5d2746744e5e7a05c217b84.jpg',
  grocery: 'https://i.pinimg.com/736x/9e/bf/44/9ebf448ab105147e0f12ee824d45b1a4.jpg',
  other: 'https://i.pinimg.com/736x/7f/44/9a/7f449aca8f4ac3be82875710c4f24c15.jpg'
};

const getCategoryImage = (cat) => categoryImages[cat] || categoryImages.other;
const getCategoryName = (cat) => ({ food: 'Food', documents: 'Documents', electronics: 'Electronics', clothing: 'Clothing', other: 'Other', grocery: 'Groceries' }[cat] || cat);
const STATUS_CONFIG = {
  pending:    { label: 'Pending',     color: '#F59E0B', icon: <FaClock size={12} />,       bgColor: 'rgba(245,158,11,0.1)', borderColor: '#F59E0B' },
  accepted:   { label: 'Accepted',    color: '#3B82F6', icon: <FaCheckCircle size={12} />,  bgColor: 'rgba(59,130,246,0.1)', borderColor: '#3B82F6' },
  picked_up:  { label: 'Picked Up',   color: '#8B5CF6', icon: <FaBox size={12} />,         bgColor: 'rgba(139,92,246,0.1)', borderColor: '#8B5CF6' },
  in_transit: { label: 'In Transit',  color: '#FF6B35', icon: <FaTruck size={12} />,       bgColor: 'rgba(255,107,53,0.1)', borderColor: '#FF6B35' },
  on_the_way: { label: 'On The Way',  color: '#FF6B35', icon: <FaTruck size={12} />,       bgColor: 'rgba(255,107,53,0.1)', borderColor: '#FF6B35' },
  delivered:  { label: 'Delivered',   color: '#22C55E', icon: <FaCheckCircle size={12} />,  bgColor: 'rgba(34,197,94,0.1)', borderColor: '#22C55E' },
  cancelled:  { label: 'Cancelled',   color: '#EF4444', icon: <FaTimesCircle size={12} />,  bgColor: 'rgba(239,68,68,0.1)', borderColor: '#EF4444' },
  failed:     { label: 'Failed',      color: '#DC2626', icon: <FaTimes size={12} />,        bgColor: 'rgba(220,38,38,0.1)', borderColor: '#DC2626' },
};

const getStatusInfo = (rawStatus) => {
  const status = (rawStatus || '').toLowerCase();
  return STATUS_CONFIG[status] || { label: getStatusLabel(rawStatus) || 'Unknown', color: '#6B7280', icon: <FaBox size={12} />, bgColor: 'rgba(107,114,128,0.1)', borderColor: '#6B7280' };
};

const formatRelativeTime = (dateStr) => {
  if (!dateStr) return '—';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

const ACTIVE_STATUSES = ['pending', 'accepted', 'picked_up', 'in_transit', 'on_the_way'];
const COMPLETED_STATUSES = ['delivered'];
const CANCELLED_STATUSES = ['cancelled', 'failed'];

const mapTabStatus = (rawStatus) => {
  const status = (rawStatus || '').toLowerCase();
  if (ACTIVE_STATUSES.includes(status)) return 'active';
  if (COMPLETED_STATUSES.includes(status)) return 'completed';
  if (CANCELLED_STATUSES.includes(status)) return 'cancelled';
  return 'active';
};

const MyOrders = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('active');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    try {
      const rawOrders = await deliveryService.getDeliveryHistory();
      console.log('deliveryService output:', rawOrders);
      setOrders(Array.isArray(rawOrders) ? rawOrders : []);
    } catch (error) {
      console.error('Failed to load orders:', error);
      showError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (orderId, e) => {
    e.stopPropagation();
    if (!window.confirm('Cancel this order?')) return;
    try {
      await deliveryService.cancelDelivery(orderId);
      showSuccess('Order cancelled');
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'cancelled' } : o));
    } catch { showError('Failed to cancel order'); }
  };

  const filteredOrders = orders.filter(o => {
    const tab = mapTabStatus(o.status);
    return activeTab === 'all' || tab === activeTab;
  });

  console.log('Orders state:', orders.length, 'Filtered:', filteredOrders.length);

  if (loading) {
    return (
      <ClientLayout>
        <div style={styles.loadingContainer}>
          <div style={styles.spinner} />
          <p style={styles.loadingText}>Loading your orders...</p>
        </div>
      </ClientLayout>
    );
  }

  return (
    <ClientLayout>
    <div style={styles.container}>
      <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} style={styles.header}>
        <GlobalBackButton />
        <h1 style={styles.title}>My Orders</h1>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => navigate('/client/create-delivery')} style={styles.createBtn}>
          <FaPlus size={16} /> New
        </motion.button>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={styles.tabsContainer}>
        {['active', 'completed', 'cancelled'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{...styles.tab, ...(activeTab === tab ? styles.tabActive : {})}}>
            {tab === 'active' && <FaTruck size={14} />}
            {tab === 'completed' && <FaCheckCircle size={14} />}
            {tab === 'cancelled' && <FaTimesCircle size={14} />}
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
            <span style={styles.tabCount}>{filteredOrders.length}</span>
            {activeTab === tab && <motion.div layoutId="tabIndicator" style={styles.tabIndicator} />}
          </button>
        ))}
      </motion.div>

      <AnimatePresence mode="wait">
        {filteredOrders.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} style={styles.emptyState}>
            <div style={styles.emptyIcon}>📦</div>
            <h3 style={styles.emptyTitle}>No orders found</h3>
            <p style={styles.emptyText}>
              {activeTab === 'active' && "You don't have any active orders"}
              {activeTab === 'completed' && "You haven't completed any orders yet"}
              {activeTab === 'cancelled' && "You don't have any cancelled orders"}
            </p>
            <button onClick={() => navigate('/client/create-delivery')} style={styles.emptyBtn}>Create New Order</button>
          </motion.div>
        ) : (
          <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={styles.ordersList}>
            {filteredOrders.map((order, index) => {
              const statusInfo = getStatusInfo(order.status);
              const cat = order.category || 'other';
              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                  whileHover={{ y: -4, scale: 1.01 }}
                  onClick={() => navigate(`/client/tracking/${order.id}`)}
                  style={styles.orderCard}
                >
                  <div style={styles.orderHeader}>
                    <div style={styles.orderLeft}>
                      <div style={styles.orderIcon}>
                        <img src={getCategoryImage(cat)} alt={cat} style={styles.categoryImage} />
                      </div>
                      <div style={styles.orderInfo}>
                        <div style={styles.orderCategory}>{getCategoryName(cat)}</div>
                        <div style={styles.orderDriver}><FaTruck size={12} color="#666" /> {safeStr(order.driver_name, 'Not assigned')}</div>
                        <div style={styles.orderDate}><FaCalendarAlt size={10} color="#999" /> {formatRelativeTime(order.created_at)}</div>
                      </div>
                    </div>
                    <div style={styles.orderPrice}>{formatPrice(order.totalPrice || order.price || 0)}</div>
                  </div>
                  
                  <div style={styles.orderFooter}>
                    <div style={{...styles.orderStatus, backgroundColor: statusInfo.bgColor, color: statusInfo.color, borderLeft: `3px solid ${statusInfo.borderColor}` }}>
                      {statusInfo.icon} {statusInfo.label}
                    </div>
                    <div style={styles.actionButtons}>
                      {(order.status === 'pending' || order.status === 'accepted') && (
                        <button onClick={(e) => handleCancelOrder(order.id, e)} style={styles.cancelBtn}>
                          <FaTimes size={12} /> Cancel
                        </button>
                      )}
                      <button onClick={(e) => { e.stopPropagation(); navigate(`/client/tracking/${order.id}`); }} style={styles.viewDetailsBtn}>
                        <FaEye size={12} /> Track
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </ClientLayout>
  );
};

const styles = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #FFF5F0 0%, #FFE8E0 100%)', padding: '20px', paddingBottom: '90px' },
  loadingContainer: { minHeight: '100vh', background: 'linear-gradient(135deg, #FFF5F0 0%, #FFE8E0 100%)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '20px' },
  spinner: { width: '50px', height: '50px', border: '4px solid #E5E5E5', borderTopColor: '#FF6B35', borderRadius: '50%', animation: 'spin 1s linear infinite' },
  loadingText: { color: '#FF6B35', fontSize: '16px' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' },
  title: { fontSize: '22px', color: '#1A1A2E', margin: 0, fontWeight: '600' },
  createBtn: { background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '30px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 4px 12px rgba(255,107,53,0.3)' },
  tabsContainer: { display: 'flex', background: 'white', borderRadius: '50px', padding: '6px', marginBottom: '24px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', position: 'relative' },
  tab: { flex: 1, padding: '12px 8px', background: 'none', border: 'none', borderRadius: '40px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', color: '#999', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', position: 'relative', fontFamily: 'inherit' },
  tabActive: { color: '#FF6B35', background: 'white' },
  tabCount: { background: '#F0F0F0', padding: '2px 8px', borderRadius: '20px', fontSize: '11px' },
  tabIndicator: { position: 'absolute', bottom: '0', left: '0', right: '0', height: '3px', background: '#FF6B35', borderRadius: '3px' },
  ordersList: { display: 'flex', flexDirection: 'column', gap: '16px' },
  orderCard: { background: 'white', borderRadius: '24px', padding: '20px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', cursor: 'pointer', transition: 'all 0.3s', border: '1px solid rgba(255,107,53,0.1)' },
  orderHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: '16px' },
  orderLeft: { display: 'flex', gap: '14px', flex: 1 },
  orderIcon: { width: '60px', height: '60px', background: '#F9F9F9', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 },
  categoryImage: { width: '100%', height: '100%', objectFit: 'cover' },
  orderInfo: { flex: 1 },
  orderCategory: { fontSize: '16px', fontWeight: '600', color: '#1A1A2E', marginBottom: '6px' },
  orderDriver: { fontSize: '12px', color: '#666', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' },
  orderDate: { fontSize: '11px', color: '#999', display: 'flex', alignItems: 'center', gap: '6px' },
  orderPrice: { fontSize: '20px', fontWeight: '700', color: '#FF6B35' },
  orderFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid #F0F0F0' },
  orderStatus: { padding: '8px 16px', borderRadius: '30px', fontSize: '12px', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '8px' },
  actionButtons: { display: 'flex', gap: '8px', alignItems: 'center' },
  viewDetailsBtn: { background: 'none', border: 'none', color: '#FF6B35', fontSize: '13px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '30px', fontFamily: 'inherit' },
  cancelBtn: { background: 'none', border: '1px solid #FF4444', color: '#FF4444', fontSize: '13px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '30px', fontFamily: 'inherit' },
  emptyState: { textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: '28px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' },
  emptyIcon: { fontSize: '64px', marginBottom: '16px' },
  emptyTitle: { fontSize: '20px', color: '#1A1A2E', marginBottom: '8px', fontWeight: '600' },
  emptyText: { fontSize: '14px', color: '#666', marginBottom: '24px' },
  emptyBtn: { background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '40px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' },
};

export default MyOrders;