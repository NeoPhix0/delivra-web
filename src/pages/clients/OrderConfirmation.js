import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaStar, FaMapMarkerAlt, FaWeightHanging, 
  FaClipboardList, FaUser, FaMoneyBillWave, FaTruck, FaCheckCircle
} from 'react-icons/fa';
import { showSuccess } from '../../components/common/ToastNotifications';
import BackButton from '../../components/common/BackButton';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import ClientLayout from '../../components/layout/ClientLayout';
import { formatPrice, safeStr } from '../../utils/formatters';

const OrderConfirmation = () => {
  useDocumentTitle('Confirmation de commande', 'Client');
  const navigate = useNavigate();
  const [deliveryRequest, setDeliveryRequest] = useState(null);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [selectedOffer, setSelectedOffer] = useState(0);
  const [orderId, setOrderId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const request = localStorage.getItem('deliveryRequest');
    if (request) {
      const parsed = JSON.parse(request);
      setDeliveryRequest(parsed);
      if (parsed.selectedOffer) {
        setSelectedOffer(parsed.selectedOffer);
      } else if (parsed.minPrice) {
        setSelectedOffer(parsed.minPrice);
      }
    }
    
    const driver = localStorage.getItem('selectedDriver');
    if (driver) {
      const selected = JSON.parse(driver);
      setSelectedDriver(selected);
      const offer = selected.selectedOffer || selected.offerPrice || selected.totalPrice;
      setSelectedOffer(offer);
    }
    
    const newOrderId = 'ORD-' + Math.random().toString(36).substr(2, 8).toUpperCase();
    setOrderId(newOrderId);
    
    setTimeout(() => setLoading(false), 1000);
  }, []);

  const getCategoryIcon = (category) => {
    const icons = { food: '🍕', documents: '📄', electronics: '📱', clothing: '👕', grocery: '🛒', other: '📦' };
    return icons[category] || '📦';
  };

  const getCategoryName = (category) => {
    const names = { food: 'Food', documents: 'Documents', electronics: 'Electronics', clothing: 'Clothing', grocery: 'Grocery', other: 'Other' };
    return names[category] || category;
  };

  const handleConfirmOrder = () => {
    const order = {
      id: orderId,
      deliveryRequest: deliveryRequest,
      driver: selectedDriver,
      totalPrice: selectedOffer,
      originalPrice: selectedDriver?.totalPrice,
      status: 'pending',
      date: new Date().toISOString()
    };
    
    const existingOrders = localStorage.getItem('orders');
    let orders = [];
    if (existingOrders) {
      orders = JSON.parse(existingOrders);
    }
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    showSuccess('Order confirmed successfully!');
    navigate(`/client/tracking/${orderId}`);
  };

  const savedAmount = selectedDriver?.totalPrice - selectedOffer;

  if (loading) {
    return (
      <ClientLayout>
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Loading order details...</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
      </ClientLayout>
    );
  }

  if (!deliveryRequest || !selectedDriver) {
    return (
      <ClientLayout>
      <div style={styles.container}>
        <div style={styles.header}>
          <button onClick={() => navigate('/client/drivers')} style={styles.backBtn}>←</button>
          <h1 style={styles.title}>Order Confirmation</h1>
          <div style={styles.placeholder}></div>
        </div>
        <div style={styles.errorCard}>
          <p>Missing order information. Please go back and try again.</p>
          <button onClick={() => navigate('/client/drivers')} style={styles.errorBtn}>Back to Drivers</button>
        </div>
      </div>
      </ClientLayout>
    );
  }

  return (
    <ClientLayout>
    <div style={styles.container}>
      <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} style={styles.header}>
        <BackButton fallback="/client/drivers" />
        <h1 style={styles.title}>Order Confirmation</h1>
        <div style={styles.placeholder}></div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={styles.orderIdCard}>
        <span style={styles.orderIdLabel}>Order ID</span>
        <span style={styles.orderIdValue}>{orderId}</span>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={styles.section}>
        <h2 style={styles.sectionTitle}>Order Summary</h2>
        <div style={styles.summaryCard}>
          <div style={styles.summaryRow}><span>Category</span><span>{getCategoryIcon(deliveryRequest.category)} {getCategoryName(deliveryRequest.category)}</span></div>
          <div style={styles.summaryRow}><span><FaMapMarkerAlt size={12} color="#FF6B35" /> Pickup Address</span><span style={styles.address}>{deliveryRequest.pickupAddress || '—'}</span></div>
          <div style={styles.summaryRow}><span><FaMapMarkerAlt size={12} color="#4CAF50" /> Delivery Address</span><span style={styles.address}>{deliveryRequest.deliveryAddress || '—'}</span></div>
          {deliveryRequest.weight && <div style={styles.summaryRow}><span><FaWeightHanging size={12} /> Weight</span><span>{deliveryRequest.weight} kg</span></div>}
          {deliveryRequest.description && <div style={styles.summaryRow}><span>📝 Description</span><span>{deliveryRequest.description}</span></div>}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={styles.section}>
        <h2 style={styles.sectionTitle}>Selected Driver</h2>
        <div style={styles.driverCard}>
          <div style={styles.driverHeader}>
            <div style={styles.driverPhoto}>
              <img src={selectedDriver.photo} alt={selectedDriver.name} style={styles.photo} />
            </div>
            <div style={styles.driverInfo}>
              <h3 style={styles.driverName}>{selectedDriver.name}</h3>
              <div style={styles.driverRating}><FaStar size={14} color="#FFB800" /><span>{selectedDriver.rating}</span><span style={styles.driverVehicle}>• {selectedDriver.vehicle}</span></div>
              <div style={styles.driverStats}><span>📦 {selectedDriver.deliveries} deliveries</span><span>⏱️ {selectedDriver.experience}</span></div>
            </div>
          </div>
          <div style={styles.priceBreakdown}>
            <div style={styles.priceRow}><span>Original price</span><span>{formatPrice(selectedDriver.totalPrice)}</span></div>
            {selectedOffer < selectedDriver.totalPrice && <div style={styles.priceRowDiscount}><span>Your offer</span><span style={styles.discountPrice}>- {formatPrice(selectedDriver.totalPrice - selectedOffer)}</span></div>}
            <div style={styles.priceRowTotal}><span>Final Price</span><span style={styles.totalPrice}>{formatPrice(selectedOffer)}</span></div>
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} style={styles.priceSummaryCard}>
        <div style={styles.priceSummaryHeader}><FaMoneyBillWave size={20} color="#FF6B35" /><span>Payment Summary</span></div>
        <div style={styles.priceSummaryRow}><span>Subtotal</span><span>{formatPrice(selectedDriver.totalPrice)}</span></div>
        {selectedOffer < selectedDriver.totalPrice && <div style={styles.priceSummaryRow}><span>Discount</span><span style={{ color: '#22C55E' }}>- {formatPrice(selectedDriver.totalPrice - selectedOffer)}</span></div>}
        <div style={styles.priceSummaryTotal}><span>Total to pay</span><span>{formatPrice(selectedOffer)}</span></div>
        {savedAmount > 0 && <div style={styles.savedBadge}>🎉 You saved {formatPrice(savedAmount)}!</div>}
      </motion.div>

      <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleConfirmOrder} style={styles.confirmBtn}>Confirm Order →</motion.button>
    </div>
    </ClientLayout>
  );
};

const styles = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #FFF5F0, #FFE8E0)', padding: '20px', paddingBottom: '90px' },
  loadingContainer: { minHeight: '100vh', background: 'linear-gradient(135deg, #FFF5F0, #FFE8E0)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '20px' },
  spinner: { width: '50px', height: '50px', border: '4px solid #E5E5E5', borderTopColor: '#FF6B35', borderRadius: '50%', animation: 'spin 1s linear infinite' },
  loadingText: { color: '#FF6B35', fontSize: '16px' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' },
  backBtn: { background: 'white', border: 'none', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', color: '#FF6B35' },
  title: { fontSize: '22px', color: '#1A1A2E', margin: 0, fontWeight: '600' },
  placeholder: { width: '40px' },
  orderIdCard: { background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', borderRadius: '16px', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', boxShadow: '0 4px 12px rgba(255,107,53,0.2)' },
  orderIdLabel: { color: 'rgba(255,255,255,0.8)', fontSize: '14px' },
  orderIdValue: { color: 'white', fontSize: '16px', fontWeight: 'bold', letterSpacing: '1px' },
  section: { marginBottom: '24px' },
  sectionTitle: { fontSize: '18px', color: '#1A1A2E', marginBottom: '16px', fontWeight: '600' },
  summaryCard: { background: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' },
  summaryRow: { display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #F0F0F0', fontSize: '14px', color: '#666' },
  address: { textAlign: 'right', maxWidth: '60%', color: '#1A1A2E' },
  driverCard: { background: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' },
  driverHeader: { display: 'flex', gap: '16px', marginBottom: '20px' },
  driverPhoto: { width: '70px', height: '70px' },
  photo: { width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: '2px solid #FF6B35' },
  driverInfo: { flex: 1 },
  driverName: { fontSize: '18px', color: '#1A1A2E', marginBottom: '8px', fontWeight: '600' },
  driverRating: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontSize: '14px', color: '#666' },
  driverVehicle: { fontSize: '12px', color: '#999' },
  driverStats: { display: 'flex', gap: '12px', fontSize: '12px', color: '#999' },
  priceBreakdown: { borderTop: '1px solid #F0F0F0', paddingTop: '16px' },
  priceRow: { display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: '14px', color: '#666' },
  priceRowDiscount: { display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: '14px', color: '#22C55E' },
  discountPrice: { fontWeight: '600' },
  priceRowTotal: { display: 'flex', justifyContent: 'space-between', padding: '12px 0 0 0', marginTop: '8px', borderTop: '1px solid #F0F0F0', fontSize: '16px', fontWeight: 'bold', color: '#FF6B35' },
  totalPrice: { fontSize: '20px' },
  priceSummaryCard: { background: 'linear-gradient(135deg, #FFF8F5, #FFF0EA)', borderRadius: '20px', padding: '20px', marginBottom: '24px', border: '1px solid rgba(255,107,53,0.2)' },
  priceSummaryHeader: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px', fontWeight: '600', color: '#1A1A2E', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid rgba(255,107,53,0.2)' },
  priceSummaryRow: { display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: '14px', color: '#666' },
  priceSummaryTotal: { display: 'flex', justifyContent: 'space-between', padding: '12px 0 0', marginTop: '8px', borderTop: '1px solid rgba(255,107,53,0.2)', fontSize: '16px', fontWeight: '700', color: '#FF6B35' },
  savedBadge: { background: '#22C55E', color: 'white', padding: '8px 16px', borderRadius: '30px', fontSize: '13px', fontWeight: '600', textAlign: 'center', marginTop: '16px' },
  confirmBtn: { width: '100%', background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', border: 'none', padding: '16px', borderRadius: '40px', fontSize: '18px', fontWeight: '600', cursor: 'pointer', marginBottom: '24px', boxShadow: '0 8px 20px rgba(255,107,53,0.3)' },
  errorCard: { background: 'white', borderRadius: '20px', padding: '48px', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' },
  errorBtn: { marginTop: '20px', padding: '12px 24px', background: '#FF6B35', color: 'white', border: 'none', borderRadius: '40px', cursor: 'pointer' },
};

export default OrderConfirmation;