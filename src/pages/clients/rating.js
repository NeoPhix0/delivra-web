import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaStar, FaArrowLeft, FaUser, FaHome, FaClipboardList, FaHeart, FaTruck, FaClock, FaCheckCircle } from 'react-icons/fa';
import { showSuccess } from '../../components/common/ToastNotifications';
import 'react-loading-skeleton/dist/skeleton.css';
import ClientLayout from '../../components/layout/ClientLayout';

const Rating = () => {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  const emojiMap = {
    1: { emoji: '😢', text: 'Terrible', color: '#FF4444' },
    2: { emoji: '😕', text: 'Bad', color: '#FF9800' },
    3: { emoji: '😐', text: 'Good', color: '#FFC107' },
    4: { emoji: '🙂', text: 'Very Good', color: '#2196F3' },
    5: { emoji: '😍', text: 'Excellent!', color: '#4CAF50' }
  };

  useEffect(() => {
    const storedOrders = localStorage.getItem('orders');
    if (storedOrders) {
      const allOrders = JSON.parse(storedOrders);
      const currentOrder = allOrders.find(o => o.id === orderId);
      if (currentOrder) {
        setOrder(currentOrder);
        if (currentOrder.rating) {
          setRating(currentOrder.rating);
          setComment(currentOrder.comment || '');
          setSubmitted(true);
        }
      }
    }
    setTimeout(() => setLoading(false), 1000);
  }, [orderId]);

  const getDriverName = () => order?.driver?.name || 'Driver';
  const getDriverPhoto = () => order?.driver?.photo || 'https://randomuser.me/api/portraits/men/1.jpg';

  const handleSubmitRating = () => {
    if (rating === 0) {
      alert('Please select a rating before submitting');
      return;
    }

    const storedOrders = localStorage.getItem('orders');
    if (storedOrders) {
      const allOrders = JSON.parse(storedOrders);
      const updatedOrders = allOrders.map(o => {
        if (o.id === orderId) {
          return { ...o, rating: rating, comment: comment, ratedAt: new Date().toISOString() };
        }
        return o;
      });
      localStorage.setItem('orders', JSON.stringify(updatedOrders));
      setSubmitted(true);
      showSuccess('Thank you for your feedback!');
    }
  };

  const stars = [1, 2, 3, 4, 5];

  if (loading) {
    return (
      <ClientLayout>
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Loading...</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
      </ClientLayout>
    );
  }

  if (!order) {
    return (
      <ClientLayout>
      <div style={styles.container}>
        <div style={styles.header}>
          <button onClick={() => navigate('/client/my-orders')} style={styles.backBtn}><FaArrowLeft size={20} /></button>
          <h1 style={styles.title}>Rate Driver</h1>
          <div style={styles.placeholder}></div>
        </div>
        <div style={styles.errorCard}>
          <div style={styles.errorIcon}>⚠️</div>
          <p>Order not found.</p>
          <button onClick={() => navigate('/client/my-orders')} style={styles.errorBtn}>Back to Orders</button>
        </div>
      </div>
      </ClientLayout>
    );
  }

  if (submitted) {
    return (
      <ClientLayout>
      <div style={styles.container}>
        <div style={styles.header}>
          <button onClick={() => navigate('/client/my-orders')} style={styles.backBtn}><FaArrowLeft size={20} /></button>
          <h1 style={styles.title}>Rate Driver</h1>
          <div style={styles.placeholder}></div>
        </div>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', duration: 0.6 }}
          style={styles.successCard}
        >
          <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.5, repeat: 2 }} style={styles.successIcon}>🎉</motion.div>
          <h2 style={styles.successTitle}>Thank You!</h2>
          <p style={styles.successText}>Your rating has been submitted successfully.</p>
          <p style={styles.successSubtext}>Your feedback helps us improve our service.</p>
          <button onClick={() => navigate('/client/my-orders')} style={styles.successBtn}>Back to Orders</button>
        </motion.div>
      </div>
      </ClientLayout>
    );
  }

  const currentEmoji = rating > 0 ? emojiMap[rating] : { emoji: '❓', text: 'Tap to rate', color: '#999' };

  return (
    <ClientLayout>
    <div style={styles.container}>
      <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} style={styles.header}>
        <button onClick={() => navigate('/client/my-orders')} style={styles.backBtn}><FaArrowLeft size={20} /></button>
        <h1 style={styles.title}>Rate Your Delivery</h1>
        <div style={styles.placeholder}></div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.5 }} style={styles.driverCard}>
        <div style={styles.driverPhotoWrapper}>
          <img src={getDriverPhoto()} alt={getDriverName()} style={styles.photo} />
          <div style={styles.driverBadge}>⭐ {order.driver?.rating || '4.8'}</div>
        </div>
        <h3 style={styles.driverName}>{getDriverName()}</h3>
        <div style={styles.driverStats}>
          <span style={styles.statBadge}><FaTruck size={12} /> {order.driver?.vehicle || 'Car'}</span>
          <span style={styles.statBadge}><FaClock size={12} /> {order.driver?.experience || '2 years'}</span>
          <span style={styles.statBadge}>📦 {order.driver?.deliveries || 245} deliveries</span>
        </div>
        <p style={styles.orderInfo}>Order: {order.id}</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5 }} style={styles.ratingSection}>
        <h2 style={styles.sectionTitle}>How was your experience?</h2>
        <div style={styles.emojiContainer}>
          <motion.div animate={rating > 0 ? { scale: [1, 1.2, 1] } : {}} transition={{ duration: 0.3 }} style={{...styles.emojiDisplay, borderColor: currentEmoji.color}}>
            <span style={{ fontSize: 55 }}>{currentEmoji.emoji}</span>
          </motion.div>
          {rating > 0 && (<motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{...styles.ratingText, color: currentEmoji.color}}>{currentEmoji.text}</motion.p>)}
        </div>
        <div style={styles.starsContainer}>
          {stars.map((star) => (
            <motion.button key={star} onClick={() => setRating(star)} onMouseEnter={() => setHoverRating(star)} onMouseLeave={() => setHoverRating(0)} whileHover={{ scale: 1.25, rotate: 5 }} whileTap={{ scale: 0.9 }} style={styles.starBtn}>
              <FaStar size={52} color={(hoverRating || rating) >= star ? '#FFB800' : '#E0E0E0'} style={{ transition: 'all 0.2s', filter: (hoverRating || rating) >= star ? 'drop-shadow(0 0 10px #FFB800)' : 'none' }} />
            </motion.button>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }} style={styles.commentSection}>
        <h2 style={styles.sectionTitle}>Share your experience</h2>
        <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Tell us about your delivery experience..." style={styles.textarea} rows="4" />
        <div style={styles.charCount}>{comment.length}/500 characters</div>
      </motion.div>

      <motion.button initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.5 }} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSubmitRating} style={styles.submitBtn}>
        <span>Submit Rating</span>
        <motion.span animate={{ x: [0, 5, 0] }} transition={{ duration: 1, repeat: Infinity }}>→</motion.span>
      </motion.button>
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
  backBtn: { background: 'white', border: 'none', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', color: '#FF6B35' },
  title: { fontSize: '22px', color: '#1A1A2E', margin: 0, fontWeight: '600' },
  placeholder: { width: '40px' },
  driverCard: { background: 'white', borderRadius: '28px', padding: '28px', textAlign: 'center', marginBottom: '24px', boxShadow: '0 8px 25px rgba(0,0,0,0.08)', border: '1px solid rgba(255,107,53,0.1)' },
  driverPhotoWrapper: { position: 'relative', display: 'inline-block', marginBottom: '16px' },
  photo: { width: '90px', height: '90px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #FF6B35', boxShadow: '0 8px 20px rgba(255,107,53,0.2)' },
  driverBadge: { position: 'absolute', bottom: '0', right: '0', background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', padding: '4px 8px', borderRadius: '20px', fontSize: '11px', fontWeight: '600' },
  driverName: { fontSize: '22px', color: '#1A1A2E', marginBottom: '12px', fontWeight: '700' },
  driverStats: { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px', marginBottom: '12px' },
  statBadge: { background: '#F5F5F5', padding: '4px 12px', borderRadius: '20px', fontSize: '11px', color: '#666', display: 'flex', alignItems: 'center', gap: '6px' },
  orderInfo: { fontSize: '12px', color: '#999' },
  ratingSection: { background: 'white', borderRadius: '28px', padding: '28px', marginBottom: '24px', textAlign: 'center', boxShadow: '0 8px 25px rgba(0,0,0,0.08)' },
  sectionTitle: { fontSize: '18px', color: '#1A1A2E', marginBottom: '24px', fontWeight: '600' },
  emojiContainer: { marginBottom: '24px' },
  emojiDisplay: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '90px', height: '90px', borderRadius: '50%', background: '#F9F9F9', marginBottom: '12px', border: '2px solid #FF6B35' },
  ratingText: { fontSize: '18px', fontWeight: '600', marginTop: '8px' },
  starsContainer: { display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' },
  starBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', transition: 'all 0.2s' },
  commentSection: { background: 'white', borderRadius: '28px', padding: '28px', marginBottom: '24px', boxShadow: '0 8px 25px rgba(0,0,0,0.08)' },
  textarea: { width: '100%', padding: '16px', border: '1px solid #E5E5E5', borderRadius: '20px', fontSize: '14px', fontFamily: 'inherit', resize: 'vertical', background: '#F9F9F9', outline: 'none', transition: 'all 0.3s' },
  charCount: { textAlign: 'right', fontSize: '11px', color: '#999', marginTop: '8px' },
  submitBtn: { width: '100%', background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', border: 'none', padding: '16px', borderRadius: '50px', fontSize: '16px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '24px', boxShadow: '0 8px 20px rgba(255,107,53,0.3)' },
  successCard: { background: 'white', borderRadius: '28px', padding: '48px 24px', textAlign: 'center', boxShadow: '0 8px 25px rgba(0,0,0,0.08)' },
  successIcon: { fontSize: '80px', marginBottom: '16px' },
  successTitle: { fontSize: '28px', color: '#4CAF50', marginBottom: '12px', fontWeight: '700' },
  successText: { fontSize: '16px', color: '#1A1A2E', marginBottom: '8px' },
  successSubtext: { fontSize: '14px', color: '#666', marginBottom: '24px' },
  successBtn: { background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '40px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  errorCard: { background: 'white', borderRadius: '28px', padding: '48px 24px', textAlign: 'center', boxShadow: '0 8px 25px rgba(0,0,0,0.08)' },
  errorIcon: { fontSize: '48px', marginBottom: '16px' },
  errorBtn: { marginTop: '20px', background: '#FF6B35', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '40px', cursor: 'pointer' },
};

export default Rating;