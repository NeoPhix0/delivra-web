import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaStar, FaMotorcycle, FaCar, FaBicycle,
  FaHome, FaClipboardList, FaUser, FaFilter, FaSortAmountDown, 
  FaSortAmountUp
} from 'react-icons/fa';
import { showSuccess } from '../../components/common/ToastNotifications';
import BackButton from '../../components/common/BackButton';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import ClientLayout from '../../components/layout/ClientLayout';

const DriversList = () => {
  useDocumentTitle('Choisir un livreur', 'Client');
  const navigate = useNavigate();
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [minPrice, setMinPrice] = useState(null);

  const driversData = [
    { id: 1, name: 'Ahmed Benali', photo: 'https://i.pinimg.com/736x/6c/0a/17/6c0a17263e0b431136030bf2b57e58ab.jpg', rating: 4.8, deliveries: 245, pricePerKm: 25, distance: 3.5, totalPrice: 88, offerPrice: 65, vehicle: 'Scooter', experience: '2 years', languages: ['Arabic', 'French'], phone: '+213 555 123 456', available: true },
    { id: 2, name: 'Karim Hadj', photo: 'https://i.pinimg.com/736x/ca/8d/b4/ca8db4ebfb2db2833e5debeea274d03d.jpg', rating: 4.9, deliveries: 523, pricePerKm: 30, distance: 3.5, totalPrice: 105, offerPrice: 80, vehicle: 'Car', experience: '5 years', languages: ['Arabic', 'French', 'English'], phone: '+213 555 789 012', available: true },
    { id: 3, name: 'Sofia Belkacem', photo: 'https://i.pinimg.com/736x/24/98/28/2498288bf7295d3c3ac6d1d80b570f23.jpg', rating: 5.0, deliveries: 892, pricePerKm: 28, distance: 3.5, totalPrice: 98, offerPrice: 72, vehicle: 'Bike', experience: '3 years', languages: ['Arabic', 'French', 'English'], phone: '+213 555 345 678', available: true },
    { id: 4, name: 'Yacine Merabet', photo: 'https://i.pinimg.com/736x/5b/cc/d8/5bccd811c00f888817a47fad1f8e4129.jpg', rating: 4.7, deliveries: 156, pricePerKm: 22, distance: 3.5, totalPrice: 77, offerPrice: 55, vehicle: 'Scooter', experience: '1 year', languages: ['Arabic'], phone: '+213 555 456 789', available: true },
    { id: 5, name: 'Nadia Bensalem', photo: 'https://i.pinimg.com/736x/83/63/49/8363497df5742acb72741b44b4289aaa.jpg', rating: 4.9, deliveries: 678, pricePerKm: 32, distance: 3.5, totalPrice: 112, offerPrice: 85, vehicle: 'Car', experience: '4 years', languages: ['Arabic', 'French', 'English'], phone: '+213 555 567 890', available: true }
  ];

  useEffect(() => {
    const request = localStorage.getItem('deliveryRequest');
    if (request) {
      const deliveryRequest = JSON.parse(request);
      if (deliveryRequest.minPrice) {
        setMinPrice(deliveryRequest.minPrice);
      }
    }
    setTimeout(() => {
      setDrivers(driversData);
      setLoading(false);
    }, 1500);
  }, []);

  const getFilteredDrivers = () => {
    let filtered = [...drivers];
    if (filter === 'price') filtered.sort((a, b) => a.offerPrice - b.offerPrice);
    else if (filter === 'price-desc') filtered.sort((a, b) => b.offerPrice - a.offerPrice);
    else if (filter === 'rating') filtered.sort((a, b) => b.rating - a.rating);
    else if (filter === 'experience') filtered.sort((a, b) => parseInt(b.experience) - parseInt(a.experience));
    return filtered;
  };

  const openDriverProfile = (driver) => navigate(`/client/driver-profile/${driver.id}`);
  
  const selectDriver = (driver) => {
    const cleanDriver = {
      id: driver.id,
      name: driver.name,
      photo: driver.photo,
      rating: driver.rating,
      deliveries: driver.deliveries,
      pricePerKm: driver.pricePerKm,
      distance: driver.distance,
      totalPrice: driver.totalPrice,
      offerPrice: driver.offerPrice,
      vehicle: driver.vehicle,
      experience: driver.experience,
      languages: driver.languages,
      phone: driver.phone,
      available: driver.available
    };
    
    localStorage.setItem('selectedDriver', JSON.stringify(cleanDriver));
    showSuccess(`${driver.name} selected with offer ${driver.offerPrice} DA!`);
    setTimeout(() => navigate('/client/order-confirmation'), 1500);
  };

  const getVehicleIcon = (vehicle) => {
    switch(vehicle?.toLowerCase()) {
      case 'car': return <FaCar size={14} />;
      case 'scooter': return <FaMotorcycle size={14} />;
      case 'bike': return <FaBicycle size={14} />;
      default: return <FaCar size={14} />;
    }
  };

  const cardVariants = { hidden: { opacity: 0, y: 30 }, visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5, type: 'spring' } }) };

  if (loading) {
    return (<ClientLayout><div style={styles.loadingContainer}><div style={styles.spinner}></div><p style={styles.loadingText}>Finding available drivers...</p><style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style></div></ClientLayout>);
  }

  const filteredDrivers = getFilteredDrivers();

  return (
    <ClientLayout>
    <div style={styles.container}>
      <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} style={styles.header}>
        <BackButton fallback="/client/create-delivery" />
        <h1 style={styles.title}>Available Drivers</h1>
        <button onClick={() => setShowFilters(!showFilters)} style={styles.filterBtn}><FaFilter size={18} /></button>
      </motion.div>

      <p style={styles.subtitle}>{filteredDrivers.length} drivers found near you</p>

      {minPrice && (<div style={styles.minPriceBadge}>💰 Minimum price set by app: {minPrice} DA</div>)}

      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: showFilters ? 'auto' : 0, opacity: showFilters ? 1 : 0 }} transition={{ duration: 0.3 }} style={styles.filterSection}>
        <div style={styles.filterTitle}>Sort by</div>
        <div style={styles.filterContainer}>
          <button onClick={() => setFilter('all')} style={{...styles.filterChip, ...(filter === 'all' ? styles.filterChipActive : {})}}>Recommended</button>
          <button onClick={() => setFilter('price')} style={{...styles.filterChip, ...(filter === 'price' ? styles.filterChipActive : {})}}><FaSortAmountDown size={12} /> Price: Low to High</button>
          <button onClick={() => setFilter('price-desc')} style={{...styles.filterChip, ...(filter === 'price-desc' ? styles.filterChipActive : {})}}><FaSortAmountUp size={12} /> Price: High to Low</button>
          <button onClick={() => setFilter('rating')} style={{...styles.filterChip, ...(filter === 'rating' ? styles.filterChipActive : {})}}><FaStar size={12} /> Top Rated</button>
          <button onClick={() => setFilter('experience')} style={{...styles.filterChip, ...(filter === 'experience' ? styles.filterChipActive : {})}}>Most Experienced</button>
        </div>
      </motion.div>

      <div style={styles.driversList}>
        {filteredDrivers.map((driver, index) => (
          <motion.div key={driver.id} custom={index} initial="hidden" animate="visible" variants={cardVariants} whileHover={{ y: -5 }} style={styles.driverCard}>
            <div style={styles.driverHeader}>
              <div style={styles.driverPhoto} onClick={() => openDriverProfile(driver)}>
                <img src={driver.photo} alt={driver.name} style={styles.photo} />
                {driver.available && <div style={styles.onlineBadge}></div>}
              </div>
              <div style={styles.driverInfo}>
                <div style={styles.driverNameRow}><h3 style={styles.driverName}>{driver.name}</h3><div style={styles.ratingBadge}><FaStar size={12} color="#FFB800" /><span>{driver.rating}</span></div></div>
                <div style={styles.driverStats}><span style={styles.statBadge}>{getVehicleIcon(driver.vehicle)} {driver.vehicle}</span><span style={styles.statBadge}>📦 {driver.deliveries} deliveries</span><span style={styles.statBadge}>⏱️ {driver.experience}</span></div>
                <div style={styles.driverLanguages}>{driver.languages.map(lang => (<span key={lang} style={styles.langBadge}>{lang}</span>))}</div>
              </div>
            </div>
            
            <div style={styles.offerSection}>
              <div style={styles.offerHeader}><span>💰 Driver's Offer</span>{driver.offerPrice === Math.min(...drivers.map(d => d.offerPrice)) && <span style={styles.offerBadge}>Best Offer</span>}</div>
              <div style={styles.offerPrice}><span style={styles.offerAmount}>{driver.offerPrice} DA</span><span style={styles.offerNote}>+ delivery fee</span></div>
              {minPrice && (<div style={styles.minPriceNote}>💡 App minimum: {minPrice} DA | You save {driver.offerPrice - minPrice > 0 ? `+${driver.offerPrice - minPrice}` : driver.offerPrice - minPrice} DA</div>)}
            </div>

            <div style={styles.driverDetails}>
              <div style={styles.detailItem}><span style={styles.detailLabel}>Price per km</span><span style={styles.detailValue}>{driver.pricePerKm} DA</span></div>
              <div style={styles.detailItem}><span style={styles.detailLabel}>Distance</span><span style={styles.detailValue}>{driver.distance} km</span></div>
              <div style={styles.detailItem}><span style={styles.detailLabel}>Total</span><span style={styles.totalPrice}>{driver.totalPrice} DA</span></div>
            </div>
            
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => selectDriver(driver)} style={styles.selectBtn}>Select Driver →</motion.button>
          </motion.div>
        ))}
      </div>
    </div>
    </ClientLayout>
  );
};

const styles = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #FFF5F0 0%, #FFE8E0 100%)', padding: '20px', paddingBottom: '90px' },
  loadingContainer: { minHeight: '100vh', background: 'linear-gradient(135deg, #FFF5F0 0%, #FFE8E0 100%)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '20px' },
  spinner: { width: '50px', height: '50px', border: '4px solid #E5E5E5', borderTopColor: '#FF6B35', borderRadius: '50%', animation: 'spin 1s linear infinite' },
  loadingText: { color: '#FF6B35', fontSize: '16px' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' },
  backBtn: { background: 'white', border: 'none', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', color: '#FF6B35' },
  title: { fontSize: '22px', color: '#1A1A2E', margin: 0, fontWeight: '600' },
  filterBtn: { background: 'white', border: 'none', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', color: '#FF6B35' },
  subtitle: { color: '#666', fontSize: '14px', marginBottom: '20px' },
  minPriceBadge: { background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', padding: '10px 16px', borderRadius: '30px', fontSize: '13px', fontWeight: '600', marginBottom: '16px', textAlign: 'center' },
  filterSection: { overflow: 'hidden', marginBottom: '16px' },
  filterTitle: { fontSize: '13px', fontWeight: '600', color: '#1A1A2E', marginBottom: '12px' },
  filterContainer: { display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' },
  filterChip: { padding: '8px 16px', background: 'white', border: '1px solid #E5E5E5', borderRadius: '30px', fontSize: '13px', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.3s' },
  filterChipActive: { background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', border: 'none' },
  driversList: { display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '20px' },
  driverCard: { background: 'white', borderRadius: '24px', padding: '20px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', transition: 'all 0.3s' },
  driverHeader: { display: 'flex', gap: '16px', marginBottom: '16px' },
  driverPhoto: { position: 'relative', width: '70px', height: '70px', cursor: 'pointer' },
  photo: { width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: '2px solid #FF6B35' },
  onlineBadge: { position: 'absolute', bottom: '2px', right: '2px', width: '14px', height: '14px', borderRadius: '50%', background: '#4CAF50', border: '2px solid white' },
  driverInfo: { flex: 1 },
  driverNameRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' },
  driverName: { fontSize: '18px', color: '#1A1A2E', fontWeight: '600', margin: 0 },
  ratingBadge: { display: 'flex', alignItems: 'center', gap: '4px', background: '#FFF8E1', padding: '4px 8px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', color: '#FFB800' },
  driverStats: { display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' },
  statBadge: { background: '#F5F5F5', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', color: '#666', display: 'flex', alignItems: 'center', gap: '4px' },
  driverLanguages: { display: 'flex', flexWrap: 'wrap', gap: '6px' },
  langBadge: { background: '#E8F5E9', padding: '2px 8px', borderRadius: '12px', fontSize: '10px', color: '#4CAF50' },
  offerSection: { background: 'linear-gradient(135deg, #E8F5E9, #C8E6C9)', borderRadius: '16px', padding: '12px', marginBottom: '16px' },
  offerHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', fontSize: '12px', color: '#2E7D32' },
  offerBadge: { background: '#4CAF50', color: 'white', padding: '2px 8px', borderRadius: '20px', fontSize: '10px' },
  offerPrice: { display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '8px' },
  offerAmount: { fontSize: '24px', fontWeight: '700', color: '#2E7D32' },
  offerNote: { fontSize: '12px', color: '#666' },
  minPriceNote: { fontSize: '11px', color: '#999', borderTop: '1px dashed #A5D6A7', paddingTop: '8px', marginTop: '4px' },
  driverDetails: { display: 'flex', justifyContent: 'space-between', padding: '16px 0', borderTop: '1px solid #F0F0F0', borderBottom: '1px solid #F0F0F0', marginBottom: '16px' },
  detailItem: { textAlign: 'center' },
  detailLabel: { display: 'block', fontSize: '11px', color: '#999', marginBottom: '4px' },
  detailValue: { fontSize: '14px', color: '#666', fontWeight: '500' },
  totalPrice: { fontSize: '16px', color: '#FF6B35', fontWeight: '700' },
  selectBtn: { width: '100%', background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', border: 'none', padding: '14px', borderRadius: '40px', fontSize: '16px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.3s' },
};

export default DriversList;