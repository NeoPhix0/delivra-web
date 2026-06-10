import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaArrowLeft, FaPhone, FaMapMarkerAlt, FaClock, FaMoneyBillWave,
  FaHome, FaClipboardList, FaUser, FaCheckCircle, FaTruck, FaBox
} from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import { driverService } from '../../services/api';
import DashboardShell from '../../components/layout/DashboardShell';
import GlobalBackButton from '../../components/common/GlobalBackButton';
import { formatPrice, safeStr } from '../../utils/formatters';

const statusStepKeys = ['accepted', 'picked_up', 'on_the_way', 'delivered'];

const statusSteps = [
  { key: 'accepted', label: 'Accepted', icon: <FaCheckCircle size={14} />, color: '#3B82F6' },
  { key: 'picked_up', label: 'Picked Up', icon: <FaBox size={14} />, color: '#F59E0B' },
  { key: 'on_the_way', label: 'On The Way', icon: <FaTruck size={14} />, color: '#FF6B35' },
  { key: 'delivered', label: 'Delivered', icon: <FaCheckCircle size={14} />, color: '#22C55E' }
];

const mapStatusKey = (apiStatus) => {
  const map = { accepted: 'accepted', picked_up: 'picked_up', on_the_way: 'on_the_way', delivered: 'delivered', cancelled: 'cancelled' };
  return map[apiStatus] || 'accepted';
};

const ActiveDelivery = () => {
  const navigate = useNavigate();
  const { deliveryId } = useParams();
  const [delivery, setDelivery] = useState(null);
  const [currentStatus, setCurrentStatus] = useState('accepted');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const fetchDelivery = useCallback(async () => {
    try {
      const deliveries = await driverService.getDeliveries();
      const found = deliveries.find(d => String(d.id) === String(deliveryId));
      if (found) { setDelivery(found); setCurrentStatus(mapStatusKey(found.status)); }
    } catch { /* not found */ }
    finally { setLoading(false); }
  }, [deliveryId]);

  useEffect(() => { fetchDelivery(); }, [fetchDelivery]);

  const getCurrentStepIndex = () => statusSteps.findIndex(step => step.key === currentStatus);

  const handleUpdateStatus = async () => {
    const currentIndex = getCurrentStepIndex();
    if (currentIndex >= statusSteps.length - 1) return;
    const nextStatus = statusStepKeys[currentIndex + 1];
    setUpdating(true);
    try {
      await driverService.updateDeliveryStatus(deliveryId, nextStatus);
      setCurrentStatus(nextStatus);
      showSuccess(`Status updated: ${statusSteps[currentIndex + 1].label}`);
      if (nextStatus === 'delivered') setTimeout(() => navigate('/driver'), 2000);
    } catch { showError('Error updating status'); }
    finally { setUpdating(false); }
  };

  const handleCallCustomer = () => {
    if (delivery?.client_phone) showSuccess(`Calling ${delivery.client_name || 'client'} at ${delivery.client_phone}`);
    else showSuccess('Phone number not available');
  };

  if (loading) return (
    <DashboardShell>
      <div style={styles.loadingContainer}><div className="dash-spinner" /><p style={styles.loadingText}>Loading delivery…</p></div>
    </DashboardShell>
  );

  if (!delivery) return (
    <DashboardShell>
      <div style={styles.container}>
        <div style={styles.header}><GlobalBackButton /><h1 style={styles.title}>Delivery Not Found</h1><div style={styles.placeholder}></div></div>
        <div style={styles.errorCard}><p>This delivery was not found.</p><button onClick={() => navigate('/driver')} style={styles.errorBtn}>Back</button></div>
      </div>
    </DashboardShell>
  );

  const currentStep = getCurrentStepIndex();
  const isCompleted = currentStatus === 'delivered';
  const isCancelled = currentStatus === 'cancelled';

  return (
    <DashboardShell>
    <div style={styles.container}>
      <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} style={styles.header}>
        <GlobalBackButton /><h1 style={styles.title}>Active Delivery</h1><div style={styles.placeholder}></div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={styles.idCard}>
        <span>Delivery ID</span>
        <span style={styles.idValue}>#{delivery.id?.toString().slice(0,8).toUpperCase()}</span>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} style={styles.sectionCard}>
        <h3 style={styles.sectionTitle}>Client</h3>
        <div style={styles.customerRow}>
          <div style={styles.customerAvatar}>👤</div>
          <div>
            <div style={styles.customerName}>{safeStr(delivery.client_name, 'Client')}</div>
            {delivery.client_phone && <div style={styles.customerPhone}>{safeStr(delivery.client_phone)}</div>}
            <div style={styles.customerAddress}>{delivery.pickup_address || ''}</div>
          </div>
        </div>
        <button onClick={handleCallCustomer} style={styles.callBtn}><FaPhone size={12} /> Call Client</button>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={styles.sectionCard}>
        <h3 style={styles.sectionTitle}>Delivery Details</h3>
        <div style={styles.locationItem}><FaMapMarkerAlt size={14} color="#FF6B35" /><div><div style={styles.locationLabel}>Pickup</div><div style={styles.locationAddress}>{delivery.pickup_address || 'Not specified'}</div>{delivery.notes && <div style={styles.locationNote}>{delivery.notes}</div>}</div></div>
        <div style={styles.divider}></div>
        <div style={styles.locationItem}><FaMapMarkerAlt size={14} color="#22C55E" /><div><div style={styles.locationLabel}>Dropoff</div><div style={styles.locationAddress}>{delivery.delivery_address || 'Not specified'}</div></div></div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} style={styles.sectionCard}>
        <h3 style={styles.sectionTitle}>Status</h3>
        <div style={styles.progressBar}>
          {statusSteps.map((step, idx) => (
            <div key={step.key} style={styles.progressStep}>
              <div style={{...styles.stepCircle, background: idx <= currentStep ? step.color : '#E2E8F0', color: idx <= currentStep ? 'white' : '#94A3B8'}}>{step.icon}</div>
              <div style={{...styles.stepLabel, color: idx <= currentStep ? step.color : '#94A3B8'}}>{step.label}</div>
              {idx < statusSteps.length - 1 && <div style={{...styles.stepLine, background: idx < currentStep ? step.color : '#E2E8F0'}}></div>}
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={styles.summaryCard}>
        {delivery.distance && <div style={styles.summaryRow}><span>Distance</span><span>{delivery.distance} km</span></div>}
        <div style={styles.summaryTotal}><span>Estimated Earnings</span><span>{formatPrice(delivery.price || 0)}</span></div>
      </motion.div>

      {!isCompleted && !isCancelled && (
        <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} onClick={handleUpdateStatus} disabled={updating} style={styles.updateBtn}>
          {updating ? 'Updating…' : currentStatus === 'accepted' ? 'Mark as Picked Up →' : currentStatus === 'picked_up' ? 'Mark as On The Way →' : currentStatus === 'on_the_way' ? 'Mark as Delivered →' : 'Next →'}
        </motion.button>
      )}

      {isCancelled && (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.35 }} style={styles.completedCard}>
          <div style={styles.completedIcon}>❌</div>
          <h3 style={{...styles.completedTitle, color: '#DC2626'}}>Cancelled</h3>
          <p>This delivery has been cancelled</p>
        </motion.div>
      )}

      {isCompleted && (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.35 }} style={styles.completedCard}>
          <div style={styles.completedIcon}>🎉</div>
          <h3 style={styles.completedTitle}>Delivered!</h3>
          <p>Thank you for your service</p>
        </motion.div>
      )}
    </div>
    </DashboardShell>
  );
};

const styles = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #FFF5F0, #FFE8E0)', padding: '20px', paddingBottom: '20px' },
  loadingContainer: { minHeight: '100vh', background: 'linear-gradient(135deg, #FFF5F0, #FFE8E0)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: '16px', color: '#FF6B35', fontSize: '14px' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' },
  title: { fontSize: '20px', fontWeight: 'bold', color: '#1E293B', margin: 0 },
  placeholder: { width: '38px' },
  idCard: { background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', borderRadius: '16px', padding: '12px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', color: 'white', fontSize: '13px' },
  idValue: { fontWeight: 'bold', letterSpacing: '1px' },
  sectionCard: { background: 'white', borderRadius: '20px', padding: '16px', marginBottom: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  sectionTitle: { fontSize: '15px', fontWeight: '600', color: '#1E293B', marginBottom: '14px' },
  customerRow: { display: 'flex', gap: '12px', marginBottom: '14px' },
  customerAvatar: { width: '48px', height: '48px', background: '#F1F5F9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' },
  customerName: { fontSize: '15px', fontWeight: '600', color: '#1E293B' },
  customerPhone: { fontSize: '12px', color: '#64748B', marginTop: '2px' },
  customerAddress: { fontSize: '11px', color: '#94A3B8', marginTop: '2px' },
  callBtn: { width: '100%', background: '#22C55E', color: 'white', border: 'none', padding: '8px', borderRadius: '30px', fontSize: '12px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' },
  locationItem: { display: 'flex', gap: '12px' },
  locationLabel: { fontSize: '11px', fontWeight: '600', color: '#FF6B35', marginBottom: '2px' },
  locationAddress: { fontSize: '13px', color: '#1E293B', marginBottom: '2px' },
  locationNote: { fontSize: '10px', color: '#94A3B8', fontStyle: 'italic' },
  divider: { height: '1px', background: '#F1F5F9', margin: '12px 0' },
  progressBar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  progressStep: { position: 'relative', flex: 1, textAlign: 'center' },
  stepCircle: { width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 6px' },
  stepLabel: { fontSize: '9px', fontWeight: '500' },
  stepLine: { position: 'absolute', top: '16px', left: 'calc(50% + 16px)', width: 'calc(100% - 32px)', height: '2px' },
  summaryCard: { background: 'white', borderRadius: '20px', padding: '16px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  summaryRow: { display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: '13px', color: '#64748B', borderBottom: '1px solid #F1F5F9' },
  summaryTotal: { display: 'flex', justifyContent: 'space-between', padding: '12px 0 0', fontSize: '15px', fontWeight: 'bold', color: '#FF6B35' },
  updateBtn: { width: '100%', background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', border: 'none', padding: '14px', borderRadius: '40px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', marginBottom: '20px' },
  completedCard: { background: 'white', borderRadius: '20px', padding: '30px', textAlign: 'center', marginBottom: '20px' },
  completedIcon: { fontSize: '48px', marginBottom: '8px' },
  completedTitle: { fontSize: '20px', fontWeight: 'bold', color: '#22C55E', marginBottom: '4px' },
  errorCard: { background: 'white', borderRadius: '20px', padding: '40px', textAlign: 'center' },
  errorBtn: { marginTop: '16px', background: '#FF6B35', color: 'white', border: 'none', padding: '10px 24px', borderRadius: '30px', cursor: 'pointer' },
};

export default ActiveDelivery;