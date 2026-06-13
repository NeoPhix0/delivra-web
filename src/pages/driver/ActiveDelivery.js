import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaArrowLeft, FaPhone, FaMapMarkerAlt, FaClock, FaMoneyBillWave,
  FaHome, FaClipboardList, FaUser, FaCheckCircle, FaTruck, FaBox
} from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import { deliveryService, driverService } from '../../services/api';
import DashboardShell from '../../components/layout/DashboardShell';
import GlobalBackButton from '../../components/common/GlobalBackButton';
import socketService from '../../services/socketService';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default marker icon issue with webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// Custom icons
const driverIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const pickupIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const deliveryIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// MapUpdater component to update map center dynamically
function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

const STATUS_MAP = {
  ACCEPTED: { key: 'accepted', label: 'Accepted', icon: <FaCheckCircle size={14} />, color: '#3B82F6' },
  PICKED_UP: { key: 'pickedUp', label: 'Picked Up', icon: <FaBox size={14} />, color: '#F59E0B' },
  ON_THE_WAY: { key: 'onTheWay', label: 'On the Way', icon: <FaTruck size={14} />, color: '#FF6B35' },
  DELIVERED: { key: 'delivered', label: 'Delivered', icon: <FaCheckCircle size={14} />, color: '#22C55E' },
};

const statusKeys = ['ACCEPTED', 'PICKED_UP', 'ON_THE_WAY', 'DELIVERED'];

// Map UI status key to API status value (lowercase for driver endpoint)
const statusToApi = {
  'accepted': 'picked_up',
  'pickedUp': 'on_the_way',
  'onTheWay': 'delivered',
};

const ActiveDelivery = () => {
  const navigate = useNavigate();
  const { deliveryId } = useParams();
  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [driverPosition, setDriverPosition] = useState(null);

  useEffect(() => {
    if (!deliveryId) return;
    const fetchDelivery = async () => {
      try {
        const response = await deliveryService.getDeliveryById(deliveryId);
        console.log('ActiveDelivery GET /deliveries/:id RAW:', JSON.stringify(response, null, 2));
        const deliveryData = response.delivery || response;
        setDelivery(deliveryData);
      } catch (err) {
        console.error('Failed to load delivery:', err);
        setError('Failed to load delivery details');
      } finally {
        setLoading(false);
      }
    };
    fetchDelivery();
  }, [deliveryId]);

  const currentStatus = delivery?.status || 'ACCEPTED';
  const currentStepIndex = statusKeys.indexOf(currentStatus);
  const isCompleted = currentStatus === 'DELIVERED';

  // Emit driver GPS location every 10 seconds while on active delivery
  useEffect(() => {
    if (!deliveryId || isCompleted) return;
    
    const emitLocation = async () => {
      if (!navigator.geolocation) return;
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setDriverPosition({ lat: latitude, lng: longitude });
          socketService.updateLocation(deliveryId, latitude, longitude);
        },
        () => {},
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 10000 }
      );
    };

    emitLocation();
    const interval = setInterval(emitLocation, 10000);
    return () => clearInterval(interval);
  }, [deliveryId, isCompleted]);

  const handleUpdateStatus = async () => {
    if (!deliveryId || isCompleted) return;
    
    const nextStatusKey = statusKeys[currentStepIndex + 1];
    if (!nextStatusKey) return;

    const apiStatus = statusToApi[STATUS_MAP[currentStatus]?.key];
    if (!apiStatus) return;

    try {
      const response = await driverService.updateDeliveryStatus(deliveryId, apiStatus);
      console.log('ActiveDelivery PATCH /driver/deliveries/:id/status RAW:', JSON.stringify(response, null, 2));
      setDelivery(prev => ({ ...prev, status: nextStatusKey }));
      showSuccess(`Status updated to: ${STATUS_MAP[nextStatusKey].label}`);
      
      if (nextStatusKey === 'DELIVERED') {
        setTimeout(() => navigate('/driver'), 2000);
      }
    } catch (err) {
      console.error('Status update error:', err);
      showError(err.message || 'Failed to update status');
    }
  };

  const handleCallCustomer = () => {
    if (delivery?.client?.phone) {
      window.open(`tel:${delivery.client.phone}`);
    } else {
      showSuccess('Contact phone not available');
    }
  };

  if (loading) {
    return (
      <DashboardShell>
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Loading delivery...</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
      </DashboardShell>
    );
  }

  if (error || !delivery) {
    return (
      <DashboardShell>
      <div style={styles.container}>
        <div style={styles.header}>
          <button onClick={() => navigate('/driver')} style={styles.backBtn}><FaArrowLeft size={18} /></button>
          <h1 style={styles.title}>Not Found</h1>
          <div style={styles.placeholder}></div>
        </div>
        <div style={styles.errorCard}>
          <p>{error || 'Delivery not found.'}</p>
          <button onClick={() => navigate('/driver')} style={styles.errorBtn}>Back</button>
        </div>
      </div>
      </DashboardShell>
    );
  }

  const clientName = delivery.client?.fullName || delivery.clientName || 'Customer';
  const clientPhone = delivery.client?.phone || delivery.clientPhone || '';
  const pickupAddr = delivery.pickupAddress || delivery.pickup_address || '';
  const deliveryAddr = delivery.deliveryAddress || delivery.delivery_address || '';

  return (
    <DashboardShell>
    <div style={styles.container}>
      <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} style={styles.header}>
        <GlobalBackButton />
        <h1 style={styles.title}>Active Delivery</h1>
        <div style={styles.placeholder}></div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={styles.idCard}>
        <span>Delivery ID</span>
        <span style={styles.idValue}>#{String(delivery.trackingNumber || delivery.id)}</span>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} style={styles.sectionCard}>
        <h3 style={styles.sectionTitle}>Customer</h3>
        <div style={styles.customerRow}>
          <div style={styles.customerAvatar}>👤</div>
          <div>
            <div style={styles.customerName}>{clientName}</div>
            <div style={styles.customerPhone}>{clientPhone || 'No phone'}</div>
          </div>
        </div>
        <button onClick={handleCallCustomer} style={styles.callBtn}><FaPhone size={12} /> Call Customer</button>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={styles.sectionCard}>
        <h3 style={styles.sectionTitle}>Delivery Details</h3>
        <div style={styles.locationItem}>
          <FaMapMarkerAlt size={14} color="#FF6B35" />
          <div>
            <div style={styles.locationLabel}>Pickup</div>
            <div style={styles.locationAddress}>{pickupAddr}</div>
          </div>
        </div>
        <div style={styles.divider}></div>
        <div style={styles.locationItem}>
          <FaMapMarkerAlt size={14} color="#22C55E" />
          <div>
            <div style={styles.locationLabel}>Delivery</div>
            <div style={styles.locationAddress}>{deliveryAddr}</div>
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} style={styles.sectionCard}>
        <h3 style={styles.sectionTitle}>Status</h3>
        <div style={styles.progressBar}>
          {statusKeys.map((key, idx) => {
            const step = STATUS_MAP[key];
            return (
              <div key={step.key} style={styles.progressStep}>
                <div style={{...styles.stepCircle, background: idx <= currentStepIndex ? step.color : '#E2E8F0', color: idx <= currentStepIndex ? 'white' : '#94A3B8'}}>{step.icon}</div>
                <div style={{...styles.stepLabel, color: idx <= currentStepIndex ? step.color : '#94A3B8'}}>{step.label}</div>
                {idx < statusKeys.length - 1 && <div style={{...styles.stepLine, background: idx < currentStepIndex ? step.color : '#E2E8F0'}}></div>}
              </div>
            );
          })}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={styles.summaryCard}>
        <div style={styles.summaryRow}><span>Price</span><span>{delivery.totalPrice ? `${delivery.totalPrice} DA` : '—'}</span></div>
        <div style={styles.summaryRow}><span>Notes</span><span>{delivery.notes || delivery.description || '—'}</span></div>
        <div style={styles.summaryTotal}><span>Earnings</span><span>{delivery.totalPrice || 0} DA</span></div>
      </motion.div>

      {/* Map Section */}
      {delivery && (
        <div style={{
          backgroundColor: '#fff',
          borderRadius: '12px',
          padding: '16px',
          marginBottom: '16px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: '600', color: '#333' }}>
            📍 Live Map
          </h3>
          <div style={{ height: '300px', borderRadius: '8px', overflow: 'hidden' }}>
            <MapContainer
              center={[
                driverPosition?.lat ?? delivery.pickupLat ?? 36.7538,
                driverPosition?.lng ?? delivery.pickupLng ?? 3.0588,
              ]}
              zoom={13}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="© OpenStreetMap contributors"
              />
              {driverPosition && (
                <MapUpdater center={[driverPosition.lat, driverPosition.lng]} />
              )}
              {driverPosition?.lat && driverPosition?.lng && (
                <Marker position={[driverPosition.lat, driverPosition.lng]} icon={driverIcon}>
                  <Popup>🚗 Your position</Popup>
                </Marker>
              )}
              {delivery.pickupLat && delivery.pickupLng && (
                <Marker position={[delivery.pickupLat, delivery.pickupLng]} icon={pickupIcon}>
                  <Popup>📦 Pickup: {delivery.pickupAddress}</Popup>
                </Marker>
              )}
              {delivery.deliveryLat && delivery.deliveryLng && (
                <Marker position={[delivery.deliveryLat, delivery.deliveryLng]} icon={deliveryIcon}>
                  <Popup>🏠 Delivery: {delivery.deliveryAddress}</Popup>
                </Marker>
              )}
            </MapContainer>
          </div>
          <div style={{ marginTop: '8px', fontSize: '12px', color: '#999', textAlign: 'center' }}>
            Your position updates every 10 seconds
          </div>
        </div>
      )}

      {!isCompleted && (
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          onClick={handleUpdateStatus}
          style={styles.updateBtn}
        >
          {currentStatus === 'ACCEPTED' && 'Mark as Picked Up →'}
          {currentStatus === 'PICKED_UP' && 'Mark as On the Way →'}
          {currentStatus === 'ON_THE_WAY' && 'Mark as Delivered →'}
        </motion.button>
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
  spinner: { width: '45px', height: '45px', border: '3px solid #E5E5E5', borderTopColor: '#FF6B35', borderRadius: '50%', animation: 'spin 1s linear infinite' },
  loadingText: { marginTop: '16px', color: '#FF6B35', fontSize: '14px' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' },
  backBtn: { background: 'white', border: 'none', width: '38px', height: '38px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', color: '#FF6B35' },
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