const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'pages', 'clients', 'DriverProfilePage.js');

const content = `import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaStar, FaCar, FaMotorcycle, FaBicycle, FaTruck, FaPhoneAlt, FaMedal } from 'react-icons/fa';
import { showSuccess } from '../../components/common/ToastNotifications';
import BackButton from '../../components/common/BackButton';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import ClientLayout from '../../components/layout/ClientLayout';

const DRIVERS = {
  1: { id:1, name:'Ahmed Benali', photo:'https://i.pinimg.com/736x/6c/0a/17/6c0a17263e0b431136030bf2b57e58ab.jpg', coverImage:'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=600&h=200&fit=crop', rating:4.8, deliveries:245, pricePerKm:25, distance:3.5, totalPrice:88, vehicle:'Scooter', experience:'2 years', languages:['Arabic','French'], phone:'+213 555 123 456', available:true, bio:'Professional delivery driver with 2 years of experience. Reliable and punctual service.', achievements:['Fastest Delivery','98% Satisfaction'] },
  2: { id:2, name:'Karim Hadj', photo:'https://i.pinimg.com/736x/ca/8d/b4/ca8db4ebfb2db2833e5debeea274d03d.jpg', coverImage:'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=600&h=200&fit=crop', rating:4.9, deliveries:523, pricePerKm:30, distance:3.5, totalPrice:105, vehicle:'Car', experience:'5 years', languages:['Arabic','French','English'], phone:'+213 555 789 012', available:true, bio:'Experienced driver with 5 years on the road.', achievements:['Top Driver 2024','500+ Deliveries'] },
  3: { id:3, name:'Sofia Belkacem', photo:'https://i.pinimg.com/736x/24/98/28/2498288bf7295d3c3ac6d1d80b570f23.jpg', coverImage:'https://images.unsplash.com/photo-1506617420156-8e4536974160?w=600&h=200&fit=crop', rating:5.0, deliveries:892, pricePerKm:28, distance:3.5, totalPrice:98, vehicle:'Bike', experience:'3 years', languages:['Arabic','French','English'], phone:'+213 555 345 678', available:true, bio:'Fast and friendly delivery service.', achievements:['Star Driver','1000+ Deliveries'] },
  4: { id:4, name:'Yacine Merabet', photo:'https://i.pinimg.com/736x/5b/cc/d8/5bccd811c00f888817a47fad1f8e4129.jpg', coverImage:'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&h=200&fit=crop', rating:4.7, deliveries:156, pricePerKm:22, distance:3.5, totalPrice:77, vehicle:'Scooter', experience:'1 year', languages:['Arabic'], phone:'+213 555 456 789', available:true, bio:'New but passionate driver.', achievements:['Rising Star'] },
  5: { id:5, name:'Nadia Bensalem', photo:'https://i.pinimg.com/736x/83/63/49/8363497df5742acb72741b44b4289aaa.jpg', coverImage:'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=600&h=200&fit=crop', rating:4.9, deliveries:678, pricePerKm:32, distance:3.5, totalPrice:112, vehicle:'Car', experience:'4 years', languages:['Arabic','French','English'], phone:'+213 555 567 890', available:true, bio:'Professional driver with 4 years of experience.', achievements:['Premium Driver','Eco-Friendly'] },
};

const DriverProfilePage = () => {
  useDocumentTitle('Profil du livreur', 'Client');
  const navigate = useNavigate();
  const { driverId } = useParams();
  const [driver, setDriver] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      const d = DRIVERS[driverId];
      if (d) setDriver(d);
      setLoading(false);
    }, 500);
  }, [driverId]);

  const handleSelectDriver = () => {
    localStorage.setItem('selectedDriver', JSON.stringify(driver));
    showSuccess(\`\${driver.name} selected!\`);
    navigate('/client/order-confirmation');
  };

  const getVehicleIcon = (v) => {
    switch((v||'').toLowerCase()) {
      case 'car': return <FaCar size={20} />;
      case 'scooter': return <FaMotorcycle size={20} />;
      case 'bike': return <FaBicycle size={20} />;
      default: return <FaTruck size={20} />;
    }
  };

  if (loading) {
    return (
      <ClientLayout>
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p style={styles.loadingText}>Loading driver profile...</p>
          <style>{\`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }\`}</style>
        </div>
      </ClientLayout>
    );
  }

  if (!driver) {
    return (
      <ClientLayout>
        <div style={styles.container}>
          <div style={styles.header}>
            <BackButton fallback="/client/drivers" />
            <h1 style={styles.title}>Driver Not Found</h1>
            <div style={styles.placeholder}></div>
          </div>
          <div style={styles.errorCard}>
            <p>Driver not found. Please go back and try again.</p>
            <button onClick={() => navigate('/client/drivers')} style={styles.errorBtn}>Back to Drivers</button>
          </div>
        </div>
      </ClientLayout>
    );
  }

  return (
    <ClientLayout>
      <div style={styles.container}>
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} style={styles.header}>
          <BackButton fallback="/client/drivers" />
          <h1 style={styles.title}>Driver Profile</h1>
          <div style={styles.placeholder}></div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} style={styles.heroSection}>
          <div style={styles.coverImageContainer}>
            <img src={driver.coverImage} alt="Cover" style={styles.coverImage} />
            <div style={styles.coverOverlay}></div>
          </div>
          <div style={styles.profileInfo}>
            <div style={styles.photoWrapper}>
              <img src={driver.photo} alt={driver.name} style={styles.photo} />
              {driver.available && <div style={styles.onlineBadge}></div>}
            </div>
            <h2 style={styles.driverName}>{driver.name}</h2>
            <div style={styles.ratingContainer}>
              <div style={styles.ratingBadge}><FaStar size={14} color="#FFB800" /><span>{driver.rating}</span></div>
              <div style={styles.deliveriesBadge}>📦 {driver.deliveries} deliveries</div>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={styles.statsGrid}>
          <div style={styles.statCard}><div style={styles.statIcon}>⏱️</div><div style={styles.statValue}>{driver.experience}</div><div style={styles.statLabel}>Experience</div></div>
          <div style={styles.statCard}><div style={styles.statIcon}>{getVehicleIcon(driver.vehicle)}</div><div style={styles.statValue}>{driver.vehicle}</div><div style={styles.statLabel}>Vehicle</div></div>
          <div style={styles.statCard}><div style={styles.statIcon}>⭐</div><div style={styles.statValue}>{driver.rating}</div><div style={styles.statLabel}>Rating</div></div>
          <div style={styles.statCard}><div style={styles.statIcon}>🏆</div><div style={styles.statValue}>{driver.deliveries}+</div><div style={styles.statLabel}>Deliveries</div></div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={styles.sectionCard}>
          <h3 style={styles.sectionTitle}><span style={styles.sectionIcon}>📝</span> About</h3>
          <p style={styles.bio}>{driver.bio}</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} style={styles.sectionCard}>
          <h3 style={styles.sectionTitle}><span style={styles.sectionIcon}>🗣️</span> Languages</h3>
          <div style={styles.languagesContainer}>{driver.languages.map(lang => (<span key={lang} style={styles.languageBadge}>{lang}</span>))}</div>
        </motion.div>

        {driver.achievements && driver.achievements.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={styles.sectionCard}>
            <h3 style={styles.sectionTitle}><span style={styles.sectionIcon}>🏆</span> Achievements</h3>
            <div style={styles.achievementsContainer}>{driver.achievements.map((a, i) => (<div key={i} style={styles.achievementBadge}><FaMedal size={16} color="#FFD700" /><span>{a}</span></div>))}</div>
          </motion.div>
        )}

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} style={styles.sectionCard}>
          <h3 style={styles.sectionTitle}><span style={styles.sectionIcon}>📞</span> Contact</h3>
          <div style={styles.contactItem}><FaPhoneAlt size={16} color="#FF6B35" /><span>{driver.phone}</span></div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} style={styles.pricingCard}>
          <h3 style={styles.pricingTitle}>💰 Pricing</h3>
          <div style={styles.priceRow}><span>Price per km</span><span style={styles.priceValue}>{driver.pricePerKm} DA</span></div>
          <div style={styles.priceRow}><span>Distance</span><span>{driver.distance} km</span></div>
          <div style={styles.priceRowTotal}><span>Total Estimated</span><span style={styles.totalPrice}>{driver.totalPrice} DA</span></div>
        </motion.div>

        <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSelectDriver} style={styles.selectBtn}>Select This Driver →</motion.button>
      </div>
    </ClientLayout>
  );
};

const styles = {
  container: { minHeight: '100vh', background: '#F8F9FA', padding: '20px', paddingBottom: '90px' },
  loadingContainer: { minHeight: '100vh', background: '#F8F9FA', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '20px' },
  spinner: { width: '50px', height: '50px', border: '4px solid #E5E5E5', borderTopColor: '#FF6B35', borderRadius: '50%', animation: 'spin 1s linear infinite' },
  loadingText: { color: '#FF6B35', fontSize: '16px' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' },
  title: { fontSize: '22px', color: '#1A1A2E', margin: 0, fontWeight: '600' },
  placeholder: { width: '40px' },
  heroSection: { position: 'relative', marginBottom: '20px', borderRadius: '24px', overflow: 'hidden', backgroundColor: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' },
  coverImageContainer: { position: 'relative', height: '120px', overflow: 'hidden' },
  coverImage: { width: '100%', height: '100%', objectFit: 'cover' },
  coverOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(135deg, rgba(255,107,53,0.3), rgba(0,0,0,0.2))' },
  profileInfo: { position: 'relative', textAlign: 'center', padding: '0 20px 20px', marginTop: '-40px' },
  photoWrapper: { position: 'relative', display: 'inline-block', marginBottom: '12px' },
  photo: { width: '90px', height: '90px', borderRadius: '50%', objectFit: 'cover', border: '4px solid white', boxShadow: '0 8px 20px rgba(0,0,0,0.15)' },
  onlineBadge: { position: 'absolute', bottom: '4px', right: '4px', width: '16px', height: '16px', borderRadius: '50%', background: '#4CAF50', border: '2px solid white', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' },
  driverName: { fontSize: '22px', fontWeight: '700', color: '#1A1A2E', marginBottom: '8px' },
  ratingContainer: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' },
  ratingBadge: { display: 'flex', alignItems: 'center', gap: '6px', background: '#FFF8E1', padding: '6px 12px', borderRadius: '30px', fontSize: '13px', fontWeight: '600', color: '#FFB800' },
  deliveriesBadge: { display: 'flex', alignItems: 'center', gap: '6px', background: '#E8F5E9', padding: '6px 12px', borderRadius: '30px', fontSize: '13px', fontWeight: '600', color: '#4CAF50' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '16px' },
  statCard: { background: 'white', padding: '16px 8px', borderRadius: '20px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  statIcon: { fontSize: '28px', marginBottom: '8px' },
  statValue: { fontSize: '14px', fontWeight: '700', color: '#1A1A2E', marginBottom: '4px' },
  statLabel: { fontSize: '10px', color: '#999' },
  sectionCard: { background: 'white', borderRadius: '20px', padding: '20px', marginBottom: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  sectionTitle: { fontSize: '16px', fontWeight: '600', color: '#1A1A2E', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' },
  sectionIcon: { fontSize: '20px' },
  bio: { fontSize: '14px', color: '#666', lineHeight: 1.6, margin: 0 },
  languagesContainer: { display: 'flex', flexWrap: 'wrap', gap: '10px' },
  languageBadge: { background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', padding: '6px 14px', borderRadius: '30px', fontSize: '12px', fontWeight: '500' },
  achievementsContainer: { display: 'flex', flexWrap: 'wrap', gap: '10px' },
  achievementBadge: { display: 'flex', alignItems: 'center', gap: '8px', background: '#FFF8E1', padding: '8px 14px', borderRadius: '30px', fontSize: '12px', fontWeight: '500', color: '#FF8F00' },
  contactItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '8px 0', fontSize: '14px', color: '#666' },
  pricingCard: { background: 'linear-gradient(135deg, #FFF8F5, #FFF0EA)', borderRadius: '20px', padding: '20px', marginBottom: '16px', border: '1px solid rgba(255,107,53,0.15)' },
  pricingTitle: { fontSize: '16px', fontWeight: '600', color: '#1A1A2E', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' },
  priceRow: { display: 'flex', justifyContent: 'space-between', padding: '10px 0', fontSize: '14px', color: '#666' },
  priceValue: { fontWeight: '600', color: '#1A1A2E' },
  priceRowTotal: { display: 'flex', justifyContent: 'space-between', padding: '12px 0 0', marginTop: '8px', borderTop: '1px solid rgba(255,107,53,0.2)', fontSize: '16px', fontWeight: '700', color: '#FF6B35' },
  totalPrice: { fontSize: '20px' },
  selectBtn: { width: '100%', background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', border: 'none', padding: '16px', borderRadius: '40px', fontSize: '16px', fontWeight: '600', cursor: 'pointer', marginBottom: '20px', boxShadow: '0 8px 20px rgba(255,107,53,0.3)' },
  errorCard: { background: 'white', borderRadius: '24px', padding: '48px', textAlign: 'center' },
  errorBtn: { marginTop: '20px', background: '#FF6B35', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '40px', cursor: 'pointer' },
};

export default DriverProfilePage;
`;

fs.writeFileSync(filePath, content);
console.log('DriverProfilePage.js written successfully');