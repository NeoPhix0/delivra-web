import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaUser, FaEnvelope, FaPhone, FaCalendarAlt, FaEdit, FaSave, FaTimes, FaSignOutAlt, FaArrowLeft, FaCamera, FaTruck, FaStar, FaCheckCircle } from 'react-icons/fa';
import Avatar from 'react-avatar';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { driverService, statsService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DashboardShell from '../../components/layout/DashboardShell';
import GlobalBackButton from '../../components/common/GlobalBackButton';

const DriverProfile = () => {
  const navigate = useNavigate();
  const fileInputRef = React.useRef(null);
  const [userData, setUserData] = useState({ name: '', email: '', phone: '', avatar: '👤', joinDate: '' });
  const [driverProfile, setDriverProfile] = useState({ vehicleType: null, totalDeliveries: 0, rating: 0, isOnline: false });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const [profileData, statsData] = await Promise.all([
          driverService.getProfile(),
          statsService.getDriverStats(),
        ]);
        console.log('Driver Profile RAW:', JSON.stringify(profileData, null, 2));
        console.log('Driver Stats RAW:', JSON.stringify(statsData, null, 2));
        setUserData({
          name: profileData.name || localStorage.getItem('userName') || 'Driver',
          email: profileData.email || localStorage.getItem('userEmail') || '',
          phone: profileData.phone || '—',
          avatar: profileData.avatar || null,
          joinDate: new Date(profileData.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) || 'January 2024'
        });
        setDriverProfile({
          vehicleType: profileData.vehicle?.type || '—',
          totalDeliveries: statsData.completedDeliveries || 0,
          rating: statsData.averageRating || profileData.rating || 0,
          isOnline: profileData.isOnline || false,
        });
      } catch {
        setUserData({
          name: localStorage.getItem('userName') || 'Driver',
          email: localStorage.getItem('userEmail') || '',
          phone: localStorage.getItem('userPhone') || '+213 555 123 456',
          avatar: '👤',
          joinDate: 'January 2024'
        });
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const { logout } = useAuth();
  const handleLogout = () => { logout(); navigate('/login'); };

  if (loading) {
    return (
      <DashboardShell>
      <div style={styles.container}>
        <Skeleton circle height={100} width={100} style={{ margin: '0 auto' }} />
        <Skeleton height={30} width={200} style={{ margin: '16px auto' }} />
      </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell>
    <div style={styles.container}>
      <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} style={styles.header}>
        <GlobalBackButton />
        <h1 style={styles.title}>Driver Profile</h1>
        <div style={styles.placeholder}></div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={styles.avatarSection}>
        <div style={styles.avatarWrapper}>
          {userData.avatar && userData.avatar !== '👤' ? (
            <img src={userData.avatar} alt={userData.name} style={{...styles.avatar, objectFit: 'cover', borderRadius: '50%'}} />
          ) : null}
          <div style={{display: userData.avatar && userData.avatar !== '👤' ? 'none' : 'flex', ...styles.avatarFallback}}>
            <Avatar name={userData.name} size="100" round color="#FF6B35" />
          </div>
        </div>
        <h2 style={styles.userName}>{userData.name}</h2>
        <p style={styles.joinDate}><FaCalendarAlt size={12} /> Member since {userData.joinDate}</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} style={styles.statsRow}>
        <div style={styles.statCard}>
          <div style={{ ...styles.statIcon, background: 'rgba(59,130,246,0.1)' }}><FaTruck size={22} color="#3B82F6" /></div>
          <div><div style={styles.statValue}>{driverProfile.totalDeliveries}</div><div style={styles.statLabel}>Deliveries</div></div>
        </div>
        <div style={styles.statCard}>
          <div style={{ ...styles.statIcon, background: 'rgba(34,197,94,0.1)' }}><FaCheckCircle size={22} color="#22C55E" /></div>
          <div><div style={styles.statValue}>{driverProfile.isOnline ? 'Online' : 'Offline'}</div><div style={styles.statLabel}>Status</div></div>
        </div>
        <div style={styles.statCard}>
          <div style={{ ...styles.statIcon, background: 'rgba(245,158,11,0.1)' }}><FaStar size={22} color="#F59E0B" /></div>
          <div><div style={styles.statValue}>{Number(driverProfile.rating).toFixed(1)}</div><div style={styles.statLabel}>Rating</div></div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={styles.infoSection}>
        <h3 style={styles.sectionTitle}>Personal Information</h3>
        <div style={styles.infoRow}><div style={styles.infoLabel}><FaUser size={16} color="#FF6B35" /> Full Name</div><div style={styles.infoValue}>{userData.name}</div></div>
        <div style={styles.infoRow}><div style={styles.infoLabel}><FaEnvelope size={16} color="#FF6B35" /> Email</div><div style={styles.infoValue}>{userData.email}</div></div>
        <div style={styles.infoRow}><div style={styles.infoLabel}><FaPhone size={16} color="#FF6B35" /> Phone</div><div style={styles.infoValue}>{userData.phone || '—'}</div></div>
        <div style={styles.infoRow}><div style={styles.infoLabel}><FaTruck size={16} color="#FF6B35" /> Vehicle</div><div style={styles.infoValue}>{driverProfile.vehicleType || '—'}</div></div>
      </motion.div>

      <motion.button initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleLogout} style={styles.logoutBtn}><FaSignOutAlt size={18} /> Logout</motion.button>
    </div>
    </DashboardShell>
  );
};

const styles = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #FFF5F0 0%, #FFE8E0 100%)', padding: '20px', paddingBottom: '90px' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' },
  backBtn: { background: 'white', border: 'none', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', color: '#FF6B35' },
  title: { fontSize: '22px', color: '#1A1A2E', margin: 0, fontWeight: '600' },
  placeholder: { width: '40px' },
  avatarSection: { textAlign: 'center', marginBottom: '24px' },
  avatarWrapper: { position: 'relative', display: 'inline-block' },
  avatar: { border: '3px solid #FF6B35', boxShadow: '0 8px 20px rgba(255,107,53,0.2)', width: '100px', height: '100px' },
  avatarFallback: { width: '100px', height: '100px', alignItems: 'center', justifyContent: 'center' },
  userName: { fontSize: '24px', color: '#1A1A2E', marginTop: '16px', marginBottom: '4px', fontWeight: '700' },
  joinDate: { fontSize: '12px', color: '#999', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' },
  infoSection: { background: 'white', borderRadius: '24px', padding: '24px', marginBottom: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' },
  sectionTitle: { fontSize: '18px', color: '#1A1A2E', marginBottom: '20px', fontWeight: '600' },
  infoRow: { display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid #F0F0F0' },
  infoLabel: { color: '#666', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' },
  infoValue: { color: '#1A1A2E', fontSize: '14px', fontWeight: '500' },
  statsRow: { display: 'flex', gap: '12px', marginBottom: '20px' },
  statCard: { flex: 1, background: 'white', padding: '16px 12px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  statIcon: { width: '46px', height: '46px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  statValue: { fontSize: '20px', fontWeight: '700', color: '#1E293B' },
  statLabel: { fontSize: '11px', color: '#64748B', marginTop: '2px' },
  logoutBtn: { width: '100%', background: '#FF4444', color: 'white', border: 'none', padding: '14px', borderRadius: '40px', fontSize: '16px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
};

export default DriverProfile;