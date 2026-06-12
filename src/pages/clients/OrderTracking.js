import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaArrowLeft, FaTruck, FaPhone, FaTimes, FaCheckCircle,
  FaHome, FaClipboardList, FaUser, FaClock, FaMapMarkerAlt,
  FaBox, FaStar
} from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { deliveryService } from '../../services/api';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom icons
const pickupIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});
const deliveryIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const OrderTracking = () => {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [currentStatus, setCurrentStatus] = useState('pending');
  const [loading, setLoading] = useState(true);

  const statusSteps = [
    { key: 'pending', label: 'Pending', icon: <FaClock size={16} />, color: '#FFC107', bgColor: 'rgba(255,193,7,0.1)' },
    { key: 'accepted', label: 'Accepted', icon: <FaCheckCircle size={16} />, color: '#2196F3', bgColor: 'rgba(33,150,243,0.1)' },
    { key: 'onTheWay', label: 'On the Way', icon: <FaTruck size={16} />, color: '#FF6B35', bgColor: 'rgba(255,107,53,0.1)' },
    { key: 'delivered', label: 'Delivered', icon: <FaBox size={16} />, color: '#4CAF50', bgColor: 'rgba(76,175,80,0.1)' }
  ];

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await deliveryService.getDeliveryById(orderId);
        setOrder(data);
        setCurrentStatus(data.status?.toLowerCase() || 'pending');
      } catch (error) {
        console.error('Failed to load order:', error);
      } finally {
        setTimeout(() => setLoading(false), 500);
      }
    };
    if (orderId) fetchOrder();
  }, [orderId]);

  const getStatusIndex = () => statusSteps.findIndex(step => step.key === currentStatus);
  const currentStepIndex = getStatusIndex();

  const handleCallDriver = () => {
    if (order && order.driver) {
      showSuccess(`Calling ${order.driver.name}...`);
    } else {
      showError('Driver contact not available yet');
    }
  };

  const handleCancelOrder = () => {
    if (window.confirm('Are you sure you want to cancel this order?')) {
      const storedOrders = localStorage.getItem('orders');
      if (storedOrders) {
        const allOrders = JSON.parse(storedOrders);
        const updatedOrders = allOrders.map(o => {
          if (o.id === orderId) {
            return { ...o, status: 'cancelled' };
          }
          return o;
        });
        localStorage.setItem('orders', JSON.stringify(updatedOrders));
        setCurrentStatus('cancelled');
        showSuccess('Order cancelled successfully');
        setTimeout(() => navigate('/client/my-orders'), 2000);
      }
    }
  };

  const handleRateDriver = () => {
    navigate(`/client/rating/${orderId}`);
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Loading order details...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!order) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <button onClick={() => navigate('/client')} style={styles.backBtn}>←</button>
          <h1 style={styles.title}>Track Order</h1>
          <div style={styles.placeholder}></div>
        </div>
        <div style={styles.errorCard}>
          <div style={styles.errorIcon}>🔍</div>
          <p>Order not found. Please check your order ID.</p>
          <button onClick={() => navigate('/client')} style={styles.errorBtn}>
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const isCancelled = currentStatus === 'cancelled';
  const isDelivered = currentStatus === 'delivered';

  return (
    <div style={styles.container}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        style={styles.header}
      >
        <button onClick={() => navigate('/client')} style={styles.backBtn}>
          <FaArrowLeft size={20} />
        </button>
        <h1 style={styles.title}>Track Order</h1>
        <div style={styles.placeholder}></div>
      </motion.div>

      {/* Order ID Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        style={styles.orderIdCard}
      >
        <span style={styles.orderIdLabel}>Order ID</span>
        <span style={styles.orderIdValue}>{order.id}</span>
      </motion.div>

      {/* Driver Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        style={styles.section}
      >
        <h2 style={styles.sectionTitle}>Driver Information</h2>
        <div style={styles.driverCard}>
          <div style={styles.driverHeader}>
            <div style={styles.driverPhoto}>
              <img src={order.driver?.photo} alt={order.driver?.name} style={styles.photo} />
            </div>
            <div style={styles.driverInfo}>
              <h3 style={styles.driverName}>{order.driver?.name || 'Waiting for driver'}</h3>
              <div style={styles.driverRating}>
                <FaStar size={14} color="#FFB800" />
                <span>{order.driver?.rating || '—'}</span>
                <span style={styles.driverVehicle}>{order.driver?.vehicle || '—'}</span>
              </div>
              <div style={styles.driverStats}>
                <span>📦 {order.driver?.deliveries || 0} deliveries</span>
                <span>⏱️ {order.driver?.experience || '—'}</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Status Progress Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        style={styles.section}
      >
        <h2 style={styles.sectionTitle}>Order Status</h2>
        <div style={styles.progressContainer}>
          {statusSteps.map((step, index) => (
            <div key={step.key} style={styles.stepWrapper}>
              <div style={{ position: 'relative', width: '100%' }}>
                <div
                  style={{
                    ...styles.stepIcon,
                    background: index <= currentStepIndex ? step.color : '#E5E5E5',
                    boxShadow: index <= currentStepIndex ? `0 4px 12px ${step.color}40` : 'none'
                  }}
                >
                  {step.icon}
                </div>
                {index < statusSteps.length - 1 && (
                  <div
                    style={{
                      ...styles.stepLine,
                      background: index < currentStepIndex ? step.color : '#E5E5E5'
                    }}
                  />
                )}
              </div>
              <div style={{ ...styles.stepLabel, color: index <= currentStepIndex ? step.color : '#999' }}>
                {step.label}
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Map Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        style={styles.section}
      >
        <h2 style={styles.sectionTitle}>Live Tracking</h2>
        {order?.pickupLat && order?.pickupLng ? (
          <div style={{ height: '300px', borderRadius: '12px', overflow: 'hidden' }}>
            <MapContainer
              center={[order.pickupLat, order.pickupLng]}
              zoom={13}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />
              {order?.pickupLat && order?.pickupLng && (
                <Marker
                  position={[order.pickupLat, order.pickupLng]}
                  icon={pickupIcon}
                >
                  <Popup>📦 Pickup: {order.pickupAddress}</Popup>
                </Marker>
              )}
              {order?.deliveryLat && order?.deliveryLng && (
                <Marker
                  position={[order.deliveryLat, order.deliveryLng]}
                  icon={deliveryIcon}
                >
                  <Popup>🏠 Delivery: {order.deliveryAddress}</Popup>
                </Marker>
              )}
            </MapContainer>
          </div>
        ) : (
          <div style={styles.mapPlaceholder}>
            <div style={styles.mapIcon}>🗺️</div>
            <p style={styles.mapText}>
              {isCancelled && 'Order has been cancelled'}
              {!isCancelled && currentStatus === 'pending' && 'Waiting for driver to accept...'}
              {!isCancelled && currentStatus === 'accepted' && 'Driver is on the way to pickup location'}
              {!isCancelled && currentStatus === 'onTheWay' && 'Driver is heading to your delivery address'}
              {!isCancelled && currentStatus === 'delivered' && 'Package delivered successfully!'}
            </p>
          </div>
        )}
      </motion.div>

      {/* Action Buttons */}
      {!isCancelled && !isDelivered && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          style={styles.actionButtons}
        >
          <button onClick={handleCallDriver} style={styles.callBtn}>
            <FaPhone size={16} /> Call Driver
          </button>
          <button onClick={handleCancelOrder} style={styles.cancelBtn}>
            <FaTimes size={16} /> Cancel Order
          </button>
        </motion.div>
      )}

      {/* Rating Button for Delivered Orders */}
      {isDelivered && !order.rating && (
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          onClick={handleRateDriver}
          style={styles.rateBtn}
        >
          <FaStar size={16} /> Rate Your Driver
        </motion.button>
      )}

      {/* Order Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        style={styles.summarySection}
      >
        <h2 style={styles.sectionTitle}>Order Summary</h2>
        <div style={styles.summaryCard}>
          <div style={styles.summaryRow}>
            <span>Category</span>
            <span>{order.deliveryRequest?.category || '—'}</span>
          </div>
          <div style={styles.summaryRow}>
            <span>Total Price</span>
            <span style={styles.totalPrice}>{order.totalPrice} DA</span>
          </div>
          <div style={styles.summaryRow}>
            <span>Date</span>
            <span>{new Date(order.date).toLocaleString()}</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #FFF5F0 0%, #FFE8E0 100%)',
    padding: '20px',
    paddingBottom: '90px'
  },
  loadingContainer: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #FFF5F0 0%, #FFE8E0 100%)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '20px'
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '4px solid #E5E5E5',
    borderTopColor: '#FF6B35',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  },
  loadingText: {
    color: '#FF6B35',
    fontSize: '16px'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '24px'
  },
  backBtn: {
    background: 'white',
    border: 'none',
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    color: '#FF6B35'
  },
  title: {
    fontSize: '22px',
    color: '#1A1A2E',
    margin: 0,
    fontWeight: '600'
  },
  placeholder: {
    width: '40px'
  },
  orderIdCard: {
    background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
    borderRadius: '16px',
    padding: '16px 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    boxShadow: '0 4px 12px rgba(255,107,53,0.2)'
  },
  orderIdLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: '14px'
  },
  orderIdValue: {
    color: 'white',
    fontSize: '16px',
    fontWeight: 'bold',
    letterSpacing: '1px'
  },
  section: {
    marginBottom: '24px'
  },
  sectionTitle: {
    fontSize: '18px',
    color: '#1A1A2E',
    marginBottom: '16px',
    fontWeight: '600'
  },
  driverCard: {
    background: 'white',
    borderRadius: '20px',
    padding: '20px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
  },
  driverHeader: {
    display: 'flex',
    gap: '16px'
  },
  driverPhoto: {
    width: '70px',
    height: '70px'
  },
  photo: {
    width: '100%',
    height: '100%',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '2px solid #FF6B35'
  },
  driverInfo: {
    flex: 1
  },
  driverName: {
    fontSize: '18px',
    color: '#1A1A2E',
    marginBottom: '8px',
    fontWeight: '600'
  },
  driverRating: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '8px',
    fontSize: '14px',
    color: '#666'
  },
  driverVehicle: {
    fontSize: '12px',
    color: '#999'
  },
  driverStats: {
    display: 'flex',
    gap: '12px',
    fontSize: '12px',
    color: '#999'
  },
  progressContainer: {
    background: 'white',
    borderRadius: '20px',
    padding: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
  },
  stepWrapper: {
    textAlign: 'center',
    flex: 1,
    minWidth: '70px'
  },
  stepIcon: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    margin: '0 auto 8px',
    transition: 'all 0.3s',
    color: 'white'
  },
  stepLabel: {
    fontSize: '10px',
    fontWeight: '500'
  },
  stepLine: {
    position: 'absolute',
    top: '20px',
    left: 'calc(50% + 25px)',
    width: 'calc(100% - 50px)',
    height: '2px',
    background: '#E5E5E5'
  },
  mapContainer: {
    background: 'white',
    borderRadius: '20px',
    padding: '20px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
  },
  mapPlaceholder: {
    background: 'linear-gradient(135deg, #F9F9F9, #F0F0F0)',
    borderRadius: '16px',
    padding: '30px 20px',
    textAlign: 'center',
    minHeight: '250px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center'
  },
  mapIcon: {
    fontSize: '48px',
    marginBottom: '16px'
  },
  mapText: {
    color: '#FF6B35',
    fontSize: '14px',
    fontWeight: '500',
    marginBottom: '20px'
  },
  locationInfo: {
    width: '100%',
    maxWidth: '280px',
    marginTop: '10px'
  },
  locationPoint: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '11px',
    color: '#666',
    padding: '6px 0'
  },
  locationLine: {
    height: '15px',
    borderLeft: '2px dashed #FF6B35',
    margin: '0 auto',
    width: '2px'
  },
  actionButtons: {
    display: 'flex',
    gap: '16px',
    marginBottom: '24px'
  },
  callBtn: {
    flex: 1,
    background: 'white',
    color: '#FF6B35',
    border: '2px solid #FF6B35',
    padding: '14px',
    borderRadius: '40px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px'
  },
  cancelBtn: {
    flex: 1,
    background: '#FF4444',
    color: 'white',
    border: 'none',
    padding: '14px',
    borderRadius: '40px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px'
  },
  rateBtn: {
    width: '100%',
    background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
    color: 'white',
    border: 'none',
    padding: '14px',
    borderRadius: '40px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    marginBottom: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px'
  },
  summarySection: {
    marginBottom: '24px'
  },
  summaryCard: {
    background: 'white',
    borderRadius: '20px',
    padding: '20px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '12px 0',
    borderBottom: '1px solid #F0F0F0',
    fontSize: '14px',
    color: '#666'
  },
  totalPrice: {
    color: '#FF6B35',
    fontWeight: 'bold',
    fontSize: '16px'
  },
  errorCard: {
    background: 'white',
    borderRadius: '20px',
    padding: '60px 20px',
    textAlign: 'center',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
  },
  errorIcon: {
    fontSize: '64px',
    marginBottom: '16px'
  },
  errorBtn: {
    marginTop: '20px',
    padding: '12px 24px',
    background: '#FF6B35',
    color: 'white',
    border: 'none',
    borderRadius: '40px',
    cursor: 'pointer'
  },
};

export default OrderTracking;