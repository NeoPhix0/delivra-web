import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaArrowLeft, FaMapMarkerAlt, FaPhoneAlt, FaUser, FaBox, 
  FaCheckCircle, FaTruck, FaClock, FaRoute, FaStar, FaComment, FaTimes
} from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import { deliveryService } from '../../services/api';
import { useSocket, useDeliveryTracking } from '../../hooks/useSocket';
import ClientLayout from '../../components/layout/ClientLayout';
import { useAuth } from '../../context/AuthContext';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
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
const driverIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});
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

// MapUpdater component
function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

const DeliveryTracking = () => {
  const { deliveryId } = useParams();
  const navigate = useNavigate();
  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [showRatingModal, setShowRatingModal] = useState(false);

  // Get user data for Socket.io connection
  const token = localStorage.getItem('authToken');
  const userId = localStorage.getItem('userId');

  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleCancelDelivery = async () => {
    if (!window.confirm('Are you sure you want to cancel this delivery?')) {
      return;
    }
    
    try {
      await deliveryService.cancelDelivery(deliveryId);
      showSuccess('Delivery cancelled successfully');
      // Mettre à jour le statut localement
      setDelivery({ ...delivery, status: 'cancelled' });
    } catch (error) {
      console.error('Failed to cancel delivery:', error);
      showError(error.response?.data?.message || 'Failed to cancel delivery');
    }
  };

  const canCancel = (status) => {
    const s = (status || '').toLowerCase();
    return s === 'pending' || s === 'accepted';
  };

  // Socket.io connection and real-time tracking
  const { isConnected } = useSocket(token, userId);
  const { deliveryStatus, driverLocation, driverInfo } = useDeliveryTracking(deliveryId);

  // Fetch initial delivery data
  useEffect(() => {
    const fetchDelivery = async () => {
      try {
        console.log('Fetching delivery with ID:', deliveryId);
        const deliveryData = await deliveryService.getDeliveryById(deliveryId);
        console.log('Delivery response:', deliveryData);
        setDelivery(deliveryData);
        setLoading(false);
      } catch (error) {
        console.error('Fetch delivery error:', error);
        showError('Failed to load delivery details');
        setLoading(false);
      }
    };

    if (deliveryId) {
      fetchDelivery();
    }
  }, [deliveryId]);

  // Update delivery data when real-time updates come
  useEffect(() => {
    if (deliveryStatus) {
      setDelivery(prev => ({
        ...prev,
        status: deliveryStatus.status,
        driver_info: deliveryStatus.driverInfo
      }));
    }
  }, [deliveryStatus]);

  const handleRatingSubmit = async () => {
    if (rating === 0) {
      showError('Please select a rating');
      return;
    }

    try {
      await deliveryService.updateDelivery(deliveryId, {
        rating,
        review
      });

      showSuccess('Thank you for your feedback!');
      setShowRatingModal(false);
      
      // Update local state
      setDelivery(prev => ({
        ...prev,
        rating,
        review
      }));
    } catch (error) {
      console.error('Rating error:', error);
      showError('Failed to submit rating');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#FFA500',
      accepted: '#4A90E2',
      picked_up: '#9B59B6',
      on_the_way: '#3498DB',
      delivered: '#27AE60',
      cancelled: '#E74C3C'
    };
    return colors[(status || '').toLowerCase()] || '#95A5A6';
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: <FaClock />,
      accepted: <FaCheckCircle />,
      picked_up: <FaBox />,
      on_the_way: <FaTruck />,
      delivered: <FaCheckCircle />,
      cancelled: <FaBox />
    };
    return icons[(status || '').toLowerCase()] || <FaBox />;
  };

  const getStatusText = (status) => {
    const texts = {
      pending: 'Waiting for Driver',
      accepted: 'Driver Assigned',
      picked_up: 'Package Picked Up',
      on_the_way: 'On The Way',
      delivered: 'Delivered',
      cancelled: 'Cancelled'
    };
    return texts[(status || '').toLowerCase()] || status;
  };

  if (loading) {
    return (
      <ClientLayout>
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <div>Loading delivery details...</div>
        </div>
      </ClientLayout>
    );
  }

  if (!delivery) {
    return (
      <ClientLayout>
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <div>Delivery not found</div>
        </div>
      </ClientLayout>
    );
  }

  return (
    <ClientLayout>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/client')}
            style={styles.backBtn}
          >
            <FaArrowLeft size={16} />
            Back to Dashboard
          </motion.button>
          
          <h1 style={styles.title}>Track Delivery</h1>
          
          <div style={styles.connectionStatus}>
            <div style={{ 
              ...styles.statusDot, 
              backgroundColor: isConnected ? '#27AE60' : '#E74C3C' 
            }} />
            {isConnected ? 'Connected' : 'Disconnected'}
          </div>
        </div>

        {/* Delivery Status Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={styles.statusCard}
        >
          <div style={styles.statusHeader}>
            <div style={styles.statusInfo}>
              <div style={{ ...styles.statusIcon, color: getStatusColor(delivery.status) }}>
                {getStatusIcon(delivery.status)}
              </div>
              <div>
                <h3 style={styles.statusText}>{getStatusText(delivery.status)}</h3>
                <p style={styles.statusTime}>
                  Updated: {new Date(delivery.updatedAt).toLocaleString()}
                </p>
              </div>
            </div>
            <div style={styles.headerRight}>
              <div style={styles.deliveryId}>
                <small>Delivery ID</small>
                <strong>{String(delivery.id).slice(0, 8)}...</strong>
              </div>
              {canCancel(delivery.status) && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleCancelDelivery}
                  style={styles.cancelBtn}
                >
                  <FaTimes size={16} /> Cancel
                </motion.button>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div style={styles.progressBar}>
            <div style={styles.progressSteps}>
              {['pending', 'accepted', 'picked_up', 'on_the_way', 'delivered'].map((step, index) => (
                <div key={step} style={styles.progressStep}>
                  <div style={{
                    ...styles.stepDot,
                    backgroundColor: 
                      ['pending', 'accepted', 'picked_up', 'on_the_way', 'delivered'].indexOf((delivery.status || '').toLowerCase()) >= index 
                        ? getStatusColor(delivery.status) 
                        : '#E0E0E0'
                  }} />
                  <span style={styles.stepText}>{step.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Driver Info */}
        {driverInfo && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            style={styles.driverCard}
          >
            <h3 style={styles.driverTitle}>Driver Information</h3>
            <div style={styles.driverInfo}>
              <div style={styles.driverAvatar}>
                <FaUser size={24} color="#FF6B35" />
              </div>
              <div style={styles.driverDetails}>
                <h4 style={styles.driverName}>{driverInfo.name}</h4>
                <p style={styles.driverPhone}>
                  <FaPhoneAlt size={12} /> {driverInfo.phone}
                </p>
              </div>
              <button style={styles.contactBtn}>
                <FaPhoneAlt size={14} /> Contact
              </button>
            </div>
          </motion.div>
        )}

        {/* Delivery Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={styles.detailsCard}
        >
          <h3 style={styles.detailsTitle}>Delivery Details</h3>
          
          <div style={styles.addressSection}>
            <div style={styles.address}>
              <div style={styles.addressHeader}>
                <FaMapMarkerAlt color="#27AE60" />
                <span>Pickup</span>
              </div>
              <p style={styles.addressText}>{delivery.pickupAddress}</p>
              <p style={styles.contactInfo}>
                <FaPhoneAlt size={12} /> {delivery.pickup_contact_phone}
              </p>
            </div>
            
            <div style={styles.routeIcon}>
              <FaRoute color="#FF6B35" />
            </div>
            
            <div style={styles.address}>
              <div style={styles.addressHeader}>
                <FaMapMarkerAlt color="#E74C3C" />
                <span>Delivery</span>
              </div>
              <p style={styles.addressText}>{delivery.deliveryAddress}</p>
              <p style={styles.contactInfo}>
                <FaPhoneAlt size={12} /> {delivery.delivery_contact_phone}
              </p>
            </div>
          </div>

          <div style={styles.packageInfo}>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Package:</span>
              <span style={styles.infoValue}>{delivery.description || 'Standard Package'}</span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Weight:</span>
              <span style={styles.infoValue}>{delivery.weight || 'N/A'} kg</span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Price:</span>
              <span style={styles.infoValue}>{delivery.totalPrice || 'N/A'} DA</span>
            </div>
          </div>
        </motion.div>

        {/* Real-time Location Map */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={styles.mapCard}
        >
          <h3 style={styles.mapTitle}>Live Tracking</h3>
          <div style={{ height: '350px', borderRadius: '12px', overflow: 'hidden' }}>
            <MapContainer
              center={[
                driverLocation?.lat ?? delivery?.pickupLat ?? 36.7538,
                driverLocation?.lng ?? delivery?.pickupLng ?? 3.0588,
              ]}
              zoom={13}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />
              {driverLocation && (
                <MapUpdater center={[driverLocation.lat, driverLocation.lng]} />
              )}
              {driverLocation?.lat && driverLocation?.lng && (
                <Marker
                  position={[driverLocation.lat, driverLocation.lng]}
                  icon={driverIcon}
                >
                  <Popup>🚚 Driver</Popup>
                </Marker>
              )}
              {delivery?.pickupLat && delivery?.pickupLng && (
                <Marker
                  position={[delivery.pickupLat, delivery.pickupLng]}
                  icon={pickupIcon}
                >
                  <Popup>📦 Pickup: {delivery.pickupAddress}</Popup>
                </Marker>
              )}
              {delivery?.deliveryLat && delivery?.deliveryLng && (
                <Marker
                  position={[delivery.deliveryLat, delivery.deliveryLng]}
                  icon={deliveryIcon}
                >
                  <Popup>🏠 Delivery: {delivery.deliveryAddress}</Popup>
                </Marker>
              )}
            </MapContainer>
          </div>
          {driverLocation?.timestamp && (
            <p style={styles.locationUpdate}>
              Last updated: {new Date(driverLocation.timestamp).toLocaleTimeString()}
            </p>
          )}
        </motion.div>

        {/* Rating Modal */}
        {delivery.status === 'delivered' && !delivery.rating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={styles.ratingOverlay}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              style={styles.ratingModal}
            >
              <h3 style={styles.ratingTitle}>Rate Your Delivery</h3>
              <p style={styles.ratingSubtitle}>How was your delivery experience?</p>
              
              <div style={styles.stars}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    style={{
                      ...styles.star,
                      color: star <= rating ? '#FFD700' : '#DDD'
                    }}
                  >
                    <FaStar size={24} />
                  </button>
                ))}
              </div>
              
              <textarea
                placeholder="Share your experience (optional)"
                value={review}
                onChange={(e) => setReview(e.target.value)}
                style={styles.reviewTextarea}
              />
              
              <div style={styles.ratingActions}>
                <button
                  onClick={() => setShowRatingModal(false)}
                  style={styles.closeBtn}
                >
                  Maybe Later
                </button>
                <button
                  onClick={handleRatingSubmit}
                  style={styles.submitBtn}
                >
                  Submit Rating
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </ClientLayout>
  );
};

const styles = {
  container: {
    padding: '20px',
    maxWidth: '800px',
    margin: '0 auto'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '30px'
  },
  backBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 16px',
    backgroundColor: '#F5F5F5',
    border: 'none',
    borderRadius: '20px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  title: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#333',
    margin: 0
  },
  connectionStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    color: '#666'
  },
  statusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%'
  },
  statusCard: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    marginBottom: '20px'
  },
  statusHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  },
  statusInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  statusIcon: {
    fontSize: '24px'
  },
  statusText: {
    fontSize: '18px',
    fontWeight: 'bold',
    margin: 0,
    color: '#333'
  },
  statusTime: {
    fontSize: '12px',
    color: '#666',
    margin: '4px 0 0 0'
  },
  deliveryId: {
    textAlign: 'right'
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  cancelBtn: {
    background: 'linear-gradient(135deg, #DC2626, #B91C1C)',
    color: 'white',
    border: '2px solid white',
    padding: '10px 20px',
    borderRadius: '30px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    boxShadow: '0 4px 15px rgba(220, 38, 38, 0.4)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  ratingCancelBtn: {
    padding: '10px 20px',
    backgroundColor: '#F5F5F5',
    color: '#666',
    border: 'none',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  progressBar: {
    marginTop: '20px'
  },
  progressSteps: {
    display: 'flex',
    justifyContent: 'space-between',
    position: 'relative'
  },
  progressStep: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    flex: 1
  },
  stepDot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    marginBottom: '8px'
  },
  stepText: {
    fontSize: '10px',
    color: '#666',
    textAlign: 'center'
  },
  driverCard: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    marginBottom: '20px'
  },
  driverTitle: {
    fontSize: '16px',
    fontWeight: 'bold',
    margin: '0 0 16px 0',
    color: '#333'
  },
  driverInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  driverAvatar: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    backgroundColor: '#F5F5F5',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  driverDetails: {
    flex: 1
  },
  driverName: {
    fontSize: '16px',
    fontWeight: 'bold',
    margin: '0 0 4px 0',
    color: '#333'
  },
  driverPhone: {
    fontSize: '14px',
    color: '#666',
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  contactBtn: {
    padding: '8px 16px',
    backgroundColor: '#FF6B35',
    color: 'white',
    border: 'none',
    borderRadius: '20px',
    cursor: 'pointer',
    fontSize: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  detailsCard: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    marginBottom: '20px'
  },
  detailsTitle: {
    fontSize: '16px',
    fontWeight: 'bold',
    margin: '0 0 16px 0',
    color: '#333'
  },
  addressSection: {
    marginBottom: '20px'
  },
  address: {
    marginBottom: '16px'
  },
  addressHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '8px',
    fontWeight: 'bold',
    color: '#333'
  },
  addressText: {
    margin: '0 0 8px 0',
    color: '#666',
    lineHeight: '1.4'
  },
  contactInfo: {
    margin: 0,
    color: '#666',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  routeIcon: {
    display: 'flex',
    justifyContent: 'center',
    padding: '10px 0'
  },
  packageInfo: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '16px'
  },
  infoItem: {
    display: 'flex',
    justifyContent: 'space-between'
  },
  infoLabel: {
    color: '#666',
    fontSize: '14px'
  },
  infoValue: {
    fontWeight: 'bold',
    color: '#333',
    fontSize: '14px'
  },
  mapCard: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    marginBottom: '20px'
  },
  mapTitle: {
    fontSize: '16px',
    fontWeight: 'bold',
    margin: '0 0 16px 0',
    color: '#333'
  },
  mapContainer: {
    borderRadius: '12px',
    overflow: 'hidden',
    marginBottom: '12px'
  },
  locationUpdate: {
    margin: 0,
    fontSize: '12px',
    color: '#666',
    textAlign: 'center'
  },
  ratingOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000
  },
  ratingModal: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '32px',
    maxWidth: '400px',
    width: '90%',
    textAlign: 'center'
  },
  ratingTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    margin: '0 0 8px 0',
    color: '#333'
  },
  ratingSubtitle: {
    color: '#666',
    margin: '0 0 24px 0'
  },
  stars: {
    display: 'flex',
    justifyContent: 'center',
    gap: '8px',
    marginBottom: '24px'
  },
  star: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '4px'
  },
  reviewTextarea: {
    width: '100%',
    minHeight: '80px',
    padding: '12px',
    border: '1px solid #DDD',
    borderRadius: '8px',
    resize: 'vertical',
    marginBottom: '24px',
    fontFamily: 'inherit'
  },
  ratingActions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'center'
  },
  cancelBtn: {
    padding: '10px 20px',
    backgroundColor: '#F5F5F5',
    color: '#666',
    border: 'none',
    borderRadius: '20px',
    cursor: 'pointer'
  },
  submitBtn: {
    padding: '10px 20px',
    backgroundColor: '#FF6B35',
    color: 'white',
    border: 'none',
    borderRadius: '20px',
    cursor: 'pointer'
  }
};

export default DeliveryTracking;
