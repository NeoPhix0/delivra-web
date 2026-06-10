import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaArrowLeft, FaHome, FaClipboardList, FaMoneyBillWave, FaUser,
  FaTrophy, FaClock, FaStar, FaCheckCircle, FaTimesCircle, FaChartLine,
  FaCalendarWeek, FaCalendarAlt
} from 'react-icons/fa';
import { statsService } from '../../services/api';
import { showError } from '../../components/common/ToastNotifications';
import DashboardShell from '../../components/layout/DashboardShell';
import GlobalBackButton from '../../components/common/GlobalBackButton';
import { formatPrice } from '../../utils/formatters';

const DEFAULT_STATS = {
  active_deliveries: 0,
  completed_deliveries: 0,
  total_deliveries: 0,
  cancelled_deliveries: 0,
  completionRate: 0,
  average_rating: 0,
  average_delivery_time: 0,
  total_earnings: 0,
  is_online: false,
};

const PerformanceStats = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [selectedPeriod, setSelectedPeriod] = useState('all');

  const fetchDriverStats = useCallback(async () => {
    try {
      setError(null);
      const response = await statsService.getDriverStats();
      const s = response || {};
      const total = (s.completed_deliveries || 0) + (s.cancelled_deliveries || 0) + (s.active_deliveries || 0);
      const completionRate = total > 0 ? Math.round(((s.completed_deliveries || 0) / total) * 100) : 0;
      setStats({ ...DEFAULT_STATS, ...s, completionRate });
    } catch (error) {
      console.error('Failed to fetch driver stats:', error);
      showError('Unable to load statistics');
      setError('Unable to load statistics. Please try again.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchDriverStats(); }, [fetchDriverStats]);

  const periodStats = {
    delivered: stats.completed_deliveries || 0,
    cancelled: stats.cancelled_deliveries || 0,
    pending: stats.active_deliveries || 0,
  };

  if (loading) {
    return (
      <DashboardShell>
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Loading performance stats…</p>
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
        <div style={styles.metricCard}><div style={styles.metricIcon}><FaTrophy size={24} color="#FF6B35" /></div><div style={styles.metricInfo}><div style={styles.metricValue}>{stats.completionRate}%</div><div style={styles.metricLabel}>Completion Rate</div></div></div>
        <div style={styles.metricCard}><div style={styles.metricIcon}><FaStar size={24} color="#FFB800" /></div><div style={styles.metricInfo}><div style={styles.metricValue}>{Number(stats.average_rating || 0).toFixed(1)}</div><div style={styles.metricLabel}>Average Rating</div></div></div>
        <div style={styles.metricCard}><div style={styles.metricIcon}><FaClock size={24} color="#3B82F6" /></div><div style={styles.metricInfo}><div style={styles.metricValue}>{stats.average_delivery_time || 0} min</div><div style={styles.metricLabel}>Avg Delivery Time</div></div></div>
        <div style={styles.metricCard}><div style={styles.metricIcon}><FaChartLine size={24} color="#22C55E" /></div><div style={styles.metricInfo}><div style={styles.metricValue}>{stats.total_deliveries}</div><div style={styles.metricLabel}>Total Deliveries</div></div></div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={styles.breakdownCard}>
        <h3 style={styles.cardTitle}>Delivery Breakdown</h3>
        <div style={styles.breakdownGrid}>
          <div style={styles.breakdownItem}><div style={styles.breakdownIcon}><FaCheckCircle size={20} color="#22C55E" /></div><div><div style={styles.breakdownValue}>{periodStats.delivered}</div><div style={styles.breakdownLabel}>Completed</div></div></div>
          <div style={styles.breakdownItem}><div style={styles.breakdownIcon}><FaTimesCircle size={20} color="#EF4444" /></div><div><div style={styles.breakdownValue}>{periodStats.cancelled}</div><div style={styles.breakdownLabel}>Cancelled</div></div></div>
          <div style={styles.breakdownItem}><div style={styles.breakdownIcon}><FaClipboardList size={20} color="#F59E0B" /></div><div><div style={styles.breakdownValue}>{periodStats.pending}</div><div style={styles.breakdownLabel}>Active</div></div></div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} style={styles.infoCard}>
        <h3 style={styles.cardTitle}>Info</h3>
        <div style={styles.infoRow}><div style={styles.infoLabel}><FaUser size={14} /> Status</div><div style={{...styles.infoValue, ...(stats.is_online ? styles.onlineStatus : styles.offlineStatus)}}>{stats.is_online ? 'Online' : 'Offline'}</div></div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={styles.earningsCard}>
        <h3 style={styles.cardTitle}>Earnings Summary</h3>
        <div style={styles.earningsRow}><div style={styles.earningsLabel}>Total Earnings</div><div style={styles.earningsValue}>{formatPrice(stats.total_earnings || 0)}</div></div>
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