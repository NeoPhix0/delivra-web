import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaArrowLeft, FaStar, FaMotorcycle, FaCar, FaBicycle, FaCheck, FaTimes,
  FaMapMarkerAlt, FaClock, FaMoneyBillWave, FaBox
} from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import { driverService } from '../../services/api';
import DashboardShell from '../../components/layout/DashboardShell';
import GlobalBackButton from '../../components/common/GlobalBackButton';

const getCategoryIcon = (category) => {
  const map = { food: '🍕', grocery: '🛒', documents: '📄', electronics: '📱', clothing: '👕', pharmacy: '💊' };
  return map[category] || '📦';
};

const IncomingRequests = () => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await driverService.getAvailableDeliveries();
      console.log('IncomingRequests RAW:', JSON.stringify(response, null, 2));
      const list = Array.isArray(response) ? response : (response?.deliveries || []);
      setRequests(list);
    } catch (err) {
      console.error('Failed to load requests:', err);
      showError('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id) => {
    setActionLoading(id);
    try {
      await driverService.acceptDelivery(id);
      showSuccess('Request accepted!');
      setRequests(prev => prev.filter(r => r.id !== id));
      navigate(`/driver/active-delivery/${id}`);
    } catch (err) {
      console.error('Accept error:', err);
      showError(err.message || 'Failed to accept delivery');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDecline = async (id) => {
    setActionLoading(id);
    try {
      await driverService.rejectDelivery(id);
      showSuccess('Request declined');
      setRequests(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error('Decline error:', err);
      showError(err.message || 'Failed to decline delivery');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <DashboardShell>
      <div style={styles.container}>
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} style={styles.header}>
          <GlobalBackButton />
          <h1 style={styles.title}>Incoming Requests</h1>
          <div style={styles.countBadge}>0</div>
        </motion.div>
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div className="dash-spinner" />
          <p style={{ color: '#FF6B35', fontSize: 13, marginTop: 16 }}>Loading requests...</p>
        </div>
      </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell notificationCount={requests.length}>
    <div style={styles.container}>
      <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} style={styles.header}>
        <GlobalBackButton />
        <h1 style={styles.title}>Incoming Requests</h1>
        <div style={styles.countBadge}>{requests.length}</div>
      </motion.div>

      <p style={styles.subtitle}>Available delivery requests near you</p>

      {requests.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>🚀</div>
          <h3 style={styles.emptyTitle}>No requests yet</h3>
          <p style={styles.emptyText}>New delivery requests will appear here</p>
        </div>
      ) : (
        requests.map((req, idx) => {
          const clientName = req.client?.fullName || req.clientName || 'Customer';
          const catName = req.category?.name || req.categoryName || 'other';
          const catIcon = getCategoryIcon(catName.toLowerCase());
          const pickupAddr = req.pickupAddress || req.pickup_address || '';
          const deliveryAddr = req.deliveryAddress || req.delivery_address || '';

          return (
            <motion.div key={req.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }} style={styles.requestCard}>
              <div style={styles.cardHeader}>
                <div style={styles.customerInfo}>
                  <div style={styles.avatar}>{clientName.charAt(0)}</div>
                  <div>
                    <div style={styles.customerName}>{clientName}</div>
                    <div style={styles.rating}><FaStar size={10} color="#FFB800" /> {req.rating || '—'}</div>
                  </div>
                </div>
                <div style={styles.categoryBadge}>{catIcon} {catName}</div>
              </div>

              <div style={styles.routeInfo}>
                <div style={styles.routeItem}><FaMapMarkerAlt size={12} color="#FF6B35" /><span>{pickupAddr}</span></div>
                <div style={styles.routeArrow}>↓</div>
                <div style={styles.routeItem}><FaMapMarkerAlt size={12} color="#22C55E" /><span>{deliveryAddr}</span></div>
              </div>

              <div style={styles.detailsRow}>
                <div style={styles.detailItem}><FaClock size={12} color="#64748B" /> {req.createdAt ? new Date(req.createdAt).toLocaleTimeString() : '—'}</div>
                <div style={styles.detailItem}><FaMapMarkerAlt size={12} color="#64748B" /> {req.distanceKm || req.distance || '—'}</div>
                <div style={styles.priceBadge}>{req.totalPrice || req.price || 0} DA</div>
              </div>

              <div style={styles.actions}>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => handleDecline(req.id)} disabled={actionLoading === req.id} style={styles.declineBtn}>
                  {actionLoading === req.id ? '...' : <><FaTimes size={14} /> Decline</>}
                </motion.button>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => handleAccept(req.id)} disabled={actionLoading === req.id} style={styles.acceptBtn}>
                  {actionLoading === req.id ? '...' : <><FaCheck size={14} /> Accept</>}
                </motion.button>
              </div>
            </motion.div>
          );
        })
      )}
    </div>
    </DashboardShell>
  );
};

const styles = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #FFF5F0, #FFE8E0)', padding: '20px', paddingBottom: '20px' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' },
  backBtn: { background: 'white', border: 'none', width: '38px', height: '38px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', color: '#FF6B35' },
  title: { fontSize: '20px', fontWeight: 'bold', color: '#1E293B', margin: 0 },
  countBadge: { background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', width: '32px', height: '32px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold' },
  subtitle: { fontSize: '13px', color: '#64748B', marginBottom: '20px' },
  emptyState: { textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: '24px' },
  emptyIcon: { fontSize: '64px', marginBottom: '16px' },
  emptyTitle: { fontSize: '20px', fontWeight: '600', color: '#1E293B', marginBottom: '8px' },
  emptyText: { fontSize: '14px', color: '#64748B' },
  requestCard: { background: 'white', borderRadius: '24px', padding: '20px', marginBottom: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid rgba(255,107,53,0.1)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  customerInfo: { display: 'flex', alignItems: 'center', gap: '12px' },
  avatar: { width: '44px', height: '44px', borderRadius: '50%', background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 'bold' },
  customerName: { fontSize: '16px', fontWeight: '600', color: '#1E293B' },
  rating: { fontSize: '11px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' },
  categoryBadge: { background: '#FFF5F0', padding: '6px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: '500', color: '#FF6B35' },
  routeInfo: { background: '#F8FAFC', borderRadius: '16px', padding: '14px', marginBottom: '16px' },
  routeItem: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#1E293B' },
  routeArrow: { textAlign: 'center', color: '#FF6B35', fontSize: '16px', padding: '4px 0' },
  detailsRow: { display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #F1F5F9' },
  detailItem: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748B' },
  priceBadge: { marginLeft: 'auto', background: '#F0FDF4', color: '#22C55E', padding: '6px 14px', borderRadius: '30px', fontSize: '14px', fontWeight: '700' },
  actions: { display: 'flex', gap: '12px' },
  declineBtn: { flex: 1, padding: '12px', background: 'white', border: '2px solid #EF4444', borderRadius: '30px', color: '#EF4444', fontSize: '13px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
  acceptBtn: { flex: 1, padding: '12px', background: 'linear-gradient(135deg, #22C55E, #16A34A)', border: 'none', borderRadius: '30px', color: 'white', fontSize: '13px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
};

export default IncomingRequests;