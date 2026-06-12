import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaArrowLeft, FaHome, FaClipboardList, FaMoneyBillWave, FaUser,
  FaTrophy, FaClock, FaStar, FaCheckCircle, FaTimesCircle, FaChartLine,
  FaCalendarWeek, FaCalendarAlt, FaMapMarkerAlt, FaCar
} from 'react-icons/fa';
import { statsService } from '../../services/api';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import DashboardShell from '../../components/layout/DashboardShell';
import GlobalBackButton from '../../components/common/GlobalBackButton';

// Fields returned by GET /stats/driver after adaptKeys():
// { isOnline, completedDeliveries, activeDeliveries, averageRating, earnings: { todayEarnings, weekEarnings, monthEarnings } }
const DEFAULT_STATS = {
  isOnline: false,
  completedDeliveries: 0,
  activeDeliveries: 0,
  averageRating: 0,
  earnings: { todayEarnings: 0, weekEarnings: 0, monthEarnings: 0 },
};

const PerformanceStats = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [selectedPeriod, setSelectedPeriod] = useState('all');

  useEffect(() => {
    fetchDriverStats();
  }, []);

  const fetchDriverStats = async () => {
    try {
      setError(null);
      const response = await statsService.getDriverStats();
      console.log('PerformanceStats RAW:', JSON.stringify(response, null, 2));
      // Merge with defaults to avoid undefined
      setStats({ ...DEFAULT_STATS, ...(response || {}) });
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch driver stats:', error);
      showError('Failed to load performance statistics');
      setError('Unable to load statistics. Please try again.');
      setLoading(false);
    }
  };

  const getPeriodStats = () => {
    return {
      delivered: stats.completedDeliveries || 0,
      cancelled: 0,
      pending: stats.activeDeliveries || 0,
    };
  };

  const periodStats = getPeriodStats();

  if (loading) {
    return (
      <DashboardShell>
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Loading performance stats...</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
      </DashboardShell>
    );
  }

  if (error) {
    return (
      <DashboardShell>
      <div style={styles.loadingContainer}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
        <p style={{ color: '#EF4444', fontSize: 15, fontWeight: 500, marginBottom: 8 }}>{error}</p>
        <button onClick={() => { setLoading(true); setError(null); fetchDriverStats(); }} style={styles.retryBtn}>Retry</button>
      </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell>
    <div style={styles.container}>
      <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} style={styles.header}>
        <GlobalBackButton />
        <h1 style={styles.title}>Performance Stats</h1>
        <div style={styles.placeholder}></div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={styles.periodSelector}>
        <button onClick={() => setSelectedPeriod('all')} style={{...styles.periodBtn, ...(selectedPeriod === 'all' ? styles.periodBtnActive : {})}}>All Time</button>
        <button onClick={() => setSelectedPeriod('weekly')} style={{...styles.periodBtn, ...(selectedPeriod === 'weekly' ? styles.periodBtnActive : {})}}><FaCalendarWeek size={14} /> Weekly</button>
        <button onClick={() => setSelectedPeriod('monthly')} style={{...styles.periodBtn, ...(selectedPeriod === 'monthly' ? styles.periodBtnActive : {})}}><FaCalendarAlt size={14} /> Monthly</button>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} style={styles.metricsGrid}>
        <div style={styles.metricCard}><div style={styles.metricIcon}><FaTrophy size={24} color="#FF6B35" /></div><div style={styles.metricInfo}><div style={styles.metricValue}>{stats.completedDeliveries || 0}</div><div style={styles.metricLabel}>Deliveries</div></div></div>
        <div style={styles.metricCard}><div style={styles.metricIcon}><FaStar size={24} color="#FFB800" /></div><div style={styles.metricInfo}><div style={styles.metricValue}>{Number(stats.averageRating || 0).toFixed(1)}</div><div style={styles.metricLabel}>Average Rating</div></div></div>
        <div style={styles.metricCard}><div style={styles.metricIcon}><FaCheckCircle size={24} color="#3B82F6" /></div><div style={styles.metricInfo}><div style={styles.metricValue}>{stats.completedDeliveries}</div><div style={styles.metricLabel}>Completed</div></div></div>
        <div style={styles.metricCard}><div style={styles.metricIcon}><FaChartLine size={24} color="#22C55E" /></div><div style={styles.metricInfo}><div style={styles.metricValue}>{stats.completedDeliveries + stats.activeDeliveries}</div><div style={styles.metricLabel}>Total Deliveries</div></div></div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={styles.breakdownCard}>
        <h3 style={styles.cardTitle}>Delivery Breakdown</h3>
        <div style={styles.breakdownGrid}>
          <div style={styles.breakdownItem}><div style={styles.breakdownIcon}><FaCheckCircle size={20} color="#22C55E" /></div><div><div style={styles.breakdownValue}>{periodStats.delivered || 0}</div><div style={styles.breakdownLabel}>Completed</div></div></div>
          <div style={styles.breakdownItem}><div style={styles.breakdownIcon}><FaTimesCircle size={20} color="#EF4444" /></div><div><div style={styles.breakdownValue}>{periodStats.cancelled || 0}</div><div style={styles.breakdownLabel}>Cancelled</div></div></div>
          <div style={styles.breakdownItem}><div style={styles.breakdownIcon}><FaClipboardList size={20} color="#F59E0B" /></div><div><div style={styles.breakdownValue}>{periodStats.pending || 0}</div><div style={styles.breakdownLabel}>Active</div></div></div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} style={styles.infoCard}>
        <h3 style={styles.cardTitle}>Profile Settings</h3>
        <div style={styles.infoRow}><div style={styles.infoLabel}><FaMapMarkerAlt size={14} /> Service Zone</div><div style={styles.infoValue}>{stats.serviceZone || 'Not set'}</div></div>
        <div style={styles.infoRow}><div style={styles.infoLabel}><FaCar size={14} /> Price per km</div><div style={styles.infoValue}>{stats.pricePerKm} DA</div></div>
        <div style={styles.infoRow}><div style={styles.infoLabel}><FaUser size={14} /> Status</div><div style={{...styles.infoValue, ...(stats.isOnline ? styles.onlineStatus : styles.offlineStatus)}}>{stats.isOnline ? 'Online' : 'Offline'}</div></div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={styles.earningsCard}>
        <h3 style={styles.cardTitle}>Earnings Summary</h3>
        <div style={styles.earningsRow}><div style={styles.earningsLabel}>Today</div><div style={styles.earningsValue}>{stats.earnings?.todayEarnings || 0} DA</div></div>
        <div style={styles.earningsRow}><div style={styles.earningsLabel}>This Week</div><div style={styles.earningsValue}>{stats.earnings?.weekEarnings || 0} DA</div></div>
        <div style={styles.earningsRow}><div style={styles.earningsLabel}>This Month</div><div style={styles.earningsValue}>{stats.earnings?.monthEarnings || 0} DA</div></div>
      </motion.div>
    </div>
    </DashboardShell>
  );
};

const styles = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #FFF5F0, #FFE8E0)', padding: '20px', paddingBottom: '20px' },
  loadingContainer: { minHeight: '100vh', background: 'linear-gradient(135deg, #FFF5F0, #FFE8E0)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' },
  retryBtn: { background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', border: 'none', padding: '10px 24px', borderRadius: '30px', fontSize: '14px', fontWeight: '500', cursor: 'pointer' },
  spinner: { width: '45px', height: '45px', border: '3px solid #E5E5E5', borderTopColor: '#FF6B35', borderRadius: '50%', animation: 'spin 1s linear infinite' },
  loadingText: { marginTop: '16px', color: '#FF6B35', fontSize: '14px' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' },
  backBtn: { background: 'white', border: 'none', width: '38px', height: '38px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', color: '#FF6B35' },
  title: { fontSize: '20px', fontWeight: 'bold', color: '#1E293B', margin: 0 },
  placeholder: { width: '38px' },
  periodSelector: { display: 'flex', gap: '8px', marginBottom: '20px', background: 'white', padding: '6px', borderRadius: '30px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  periodBtn: { flex: 1, padding: '10px 16px', border: 'none', borderRadius: '24px', fontSize: '13px', fontWeight: '500', cursor: 'pointer', background: 'transparent', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' },
  periodBtnActive: { background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white' },
  metricsGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '20px' },
  metricCard: { background: 'white', padding: '16px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  metricIcon: { width: '48px', height: '48px', background: '#F8FAFC', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  metricInfo: { flex: 1 },
  metricValue: { fontSize: '20px', fontWeight: 'bold', color: '#1E293B' },
  metricLabel: { fontSize: '11px', color: '#64748B', marginTop: '2px' },
  breakdownCard: { background: 'white', borderRadius: '20px', padding: '18px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  cardTitle: { fontSize: '16px', fontWeight: '600', color: '#1E293B', marginBottom: '16px' },
  breakdownGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' },
  breakdownItem: { display: 'flex', alignItems: 'center', gap: '10px' },
  breakdownIcon: { width: '36px', height: '36px', background: '#F8FAFC', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  breakdownValue: { fontSize: '18px', fontWeight: 'bold', color: '#1E293B' },
  breakdownLabel: { fontSize: '10px', color: '#64748B' },
  infoCard: { background: 'white', borderRadius: '20px', padding: '18px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  infoRow: { display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #F1F5F9' },
  infoLabel: { fontSize: '13px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px' },
  infoValue: { fontSize: '13px', fontWeight: '500', color: '#1E293B' },
  onlineStatus: { color: '#22C55E' },
  offlineStatus: { color: '#64748B' },
  earningsCard: { background: 'white', borderRadius: '20px', padding: '18px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  earningsRow: { display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #F1F5F9' },
  earningsLabel: { fontSize: '13px', color: '#64748B' },
  earningsValue: { fontSize: '15px', fontWeight: 'bold', color: '#22C55E' },
};

export default PerformanceStats;