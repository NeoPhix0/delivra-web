import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaArrowLeft, FaCalendarDay, FaCalendarWeek, 
  FaCalendarAlt, FaChartLine, FaWallet, FaSync
} from 'react-icons/fa';
import { showSuccess } from '../../components/common/ToastNotifications';
import { driverService } from '../../services/api';
import DashboardShell from '../../components/layout/DashboardShell';
import GlobalBackButton from '../../components/common/GlobalBackButton';

const Earnings = () => {
  const navigate = useNavigate();
  const [selectedPeriod, setSelectedPeriod] = useState('today');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [earningsData, setEarningsData] = useState({
    today: { amount: 0, change: '0%', chartData: [0,0,0,0,0,0,0] },
    week:  { amount: 0, change: '0%', chartData: [0,0,0,0,0,0,0] },
    month: { amount: 0, change: '0%', chartData: [0,0,0,0,0,0,0] },
    total: { amount: 0, change: '0%', chartData: [0,0,0,0,0,0,0] }
  });
  const [transactions, setTransactions] = useState([]);
  const [stats, setStats] = useState(null);

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const fetchEarnings = useCallback(async (period, showRefreshing = false) => {
    if (showRefreshing) setRefreshing(true);
    try {
      const [earningsRes, statsRes] = await Promise.all([
        driverService.getEarnings({ period }),
        driverService.getEarningsStats()
      ]);

      const raw = earningsRes.earnings || earningsRes || {};
      const txList = raw.transactions || earningsRes.transactions || [];
      const totalAmount = raw.total || raw.amount || 0;
      const change = raw.change || raw.percentage_change || '0%';
      const chart = raw.chart_data || raw.chartData || Array(7).fill(0);

      setEarningsData(prev => ({
        ...prev,
        [period]: {
          amount: totalAmount,
          change: typeof change === 'number' ? `${change > 0 ? '+' : ''}${change}%` : String(change),
          chartData: chart.length === 7 ? chart : Array(7).fill(0)
        }
      }));
      setTransactions(txList);
      if (statsRes) setStats(statsRes);
    } catch (error) {
      console.error('Failed to fetch earnings:', error);
      setTransactions([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchEarnings(selectedPeriod);
  }, [selectedPeriod, fetchEarnings]);

  const handleWithdraw = () => showSuccess('Withdrawal request sent!');

  const getPeriodLabel = () => {
    switch(selectedPeriod) {
      case 'today': return 'Today';
      case 'week':  return 'This Week';
      case 'month': return 'This Month';
      case 'total': return 'All Time';
      default:      return 'Today';
    }
  };

  const currentData = earningsData[selectedPeriod];
  const chartValues = currentData.chartData;
  const maxChartValue = Math.max(...chartValues, 1);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  if (loading) {
    return (
      <DashboardShell>
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Loading earnings...</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell>
    <div style={styles.container}>
      <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>

      <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} style={styles.header}>
        <GlobalBackButton />
        <h1 style={styles.title}>Earnings</h1>
        <button onClick={() => fetchEarnings(selectedPeriod, true)} style={styles.refreshBtn} disabled={refreshing}>
          <FaSync size={14} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
        </button>
      </motion.div>

      {stats && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} style={styles.summaryRow}>
          <div style={styles.summaryItem}><div style={styles.summaryValue}>{(stats.todayEarnings || 0).toLocaleString()} DA</div><div style={styles.summaryLabel}>Today</div></div>
          <div style={styles.summaryDivider}></div>
          <div style={styles.summaryItem}><div style={styles.summaryValue}>{(stats.weekEarnings || 0).toLocaleString()} DA</div><div style={styles.summaryLabel}>This Week</div></div>
          <div style={styles.summaryDivider}></div>
          <div style={styles.summaryItem}><div style={styles.summaryValue}>{(stats.monthEarnings || 0).toLocaleString()} DA</div><div style={styles.summaryLabel}>This Month</div></div>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={styles.totalCard}>
        <div style={styles.totalLabel}>{getPeriodLabel()} Earnings</div>
        <div style={styles.totalAmount}>{currentData.amount.toLocaleString()} DA</div>
        <div style={styles.totalTrend}><span style={styles.trendUp}>{currentData.change}</span><span style={styles.trendText}>vs last period</span></div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} style={styles.periodRow}>
        {[{ key: 'today', label: 'Today', icon: <FaCalendarDay size={12} /> },{ key: 'week', label: 'Week', icon: <FaCalendarWeek size={12} /> },{ key: 'month', label: 'Month', icon: <FaCalendarAlt size={12} /> },{ key: 'total', label: 'Total', icon: <FaChartLine size={12} /> }].map(p => (
          <button key={p.key} onClick={() => setSelectedPeriod(p.key)} style={{...styles.periodBtn, ...(selectedPeriod === p.key ? styles.periodBtnActive : {})}}>{p.icon} {p.label}</button>
        ))}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={styles.chartCard}>
        <div style={styles.cardHeader}><h3 style={styles.cardTitle}>Earnings Overview</h3><span style={styles.chartHint}>{getPeriodLabel()} earnings</span></div>
        <div style={styles.chartContainer}>
          {chartValues.map((value, idx) => {
            const height = (value / maxChartValue) * 120;
            const isHighest = value === maxChartValue && value > 0;
            return (
              <div key={idx} style={styles.chartBar}>
                <motion.div initial={{ height: 0 }} animate={{ height: `${Math.max(height, 2)}px` }} transition={{ duration: 0.5, delay: idx * 0.05 }} style={{...styles.bar, height: `${Math.max(height, 2)}px`, background: isHighest ? '#FF6B35' : '#FFB89A', opacity: 0.8 }} />
                <span style={styles.barValue}>{value > 0 ? value : ''}</span>
                <span style={styles.barLabel}>{days[idx]}</span>
              </div>
            );
          })}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} style={styles.transactionsCard}>
        <div style={styles.cardHeader}><h3 style={styles.cardTitle}>Transaction History</h3><span style={styles.transactionCount}>{transactions.length} transactions</span></div>
        {transactions.length === 0 ? (
          <div style={styles.emptyState}><div style={{ fontSize: 36, marginBottom: 8 }}>💸</div><p style={{ color: '#94A3B8', fontSize: 13 }}>No transactions for this period</p></div>
        ) : (
          transactions.map((t, idx) => (
            <div key={t.id || idx} style={{...styles.transactionItem, borderBottom: idx === transactions.length - 1 ? 'none' : '1px solid #F1F5F9' }}>
              <div style={styles.transactionIcon}>💰</div>
              <div style={styles.transactionInfo}><div style={styles.transactionCustomer}>Delivery</div><div style={styles.transactionTime}>{formatDate(t.updatedAt || t.createdAt)}</div></div>
              <div style={styles.transactionAmount}>+{(t.totalPrice || 0).toLocaleString()} DA</div>
            </div>
          ))
        )}
      </motion.div>

      <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} onClick={handleWithdraw} style={styles.withdrawBtn}><FaWallet size={16} /> Withdraw Earnings</motion.button>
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
  refreshBtn: { background: 'white', border: 'none', width: '38px', height: '38px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', color: '#FF6B35' },
  title: { fontSize: '20px', fontWeight: 'bold', color: '#1E293B', margin: 0 },
  summaryRow: { background: 'white', borderRadius: '20px', padding: '16px 24px', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  summaryItem: { textAlign: 'center', flex: 1 },
  summaryValue: { fontSize: '16px', fontWeight: 'bold', color: '#1E293B' },
  summaryLabel: { fontSize: '10px', color: '#94A3B8', marginTop: '2px' },
  summaryDivider: { width: '1px', height: '30px', background: '#F1F5F9' },
  totalCard: { background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', borderRadius: '24px', padding: '24px', marginBottom: '20px', textAlign: 'center', color: 'white' },
  totalLabel: { fontSize: '13px', opacity: 0.9, marginBottom: '6px' },
  totalAmount: { fontSize: '32px', fontWeight: 'bold', marginBottom: '8px' },
  totalTrend: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
  trendUp: { background: 'rgba(255,255,255,0.2)', padding: '3px 8px', borderRadius: '20px', fontSize: '11px' },
  trendText: { fontSize: '11px', opacity: 0.8 },
  periodRow: { display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' },
  periodBtn: { flex: 1, padding: '8px', background: 'white', border: '1px solid #E2E8F0', borderRadius: '30px', fontSize: '12px', fontWeight: '500', color: '#64748B', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' },
  periodBtnActive: { background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', border: 'none' },
  chartCard: { background: 'white', borderRadius: '20px', padding: '18px', marginBottom: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  cardTitle: { fontSize: '15px', fontWeight: '600', color: '#1E293B', margin: 0 },
  chartHint: { fontSize: '10px', color: '#94A3B8' },
  chartContainer: { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '180px', marginTop: '8px', gap: '8px' },
  chartBar: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' },
  bar: { width: '100%', maxWidth: '40px', borderRadius: '8px', transition: 'height 0.3s' },
  barValue: { fontSize: '9px', fontWeight: '500', color: '#FF6B35' },
  barLabel: { fontSize: '10px', color: '#64748B', fontWeight: '500' },
  transactionsCard: { background: 'white', borderRadius: '20px', padding: '18px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  transactionCount: { fontSize: '11px', color: '#94A3B8' },
  transactionItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0' },
  transactionIcon: { fontSize: '28px', width: '44px', height: '44px', background: '#F8FAFC', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  transactionInfo: { flex: 1 },
  transactionCustomer: { fontSize: '14px', fontWeight: '500', color: '#1E293B' },
  transactionTime: { fontSize: '10px', color: '#94A3B8', marginTop: '2px' },
  transactionAmount: { fontSize: '15px', fontWeight: 'bold', color: '#22C55E' },
  emptyState: { textAlign: 'center', padding: '24px 0' },
  withdrawBtn: { width: '100%', background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', border: 'none', padding: '14px', borderRadius: '40px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '20px' },
};

export default Earnings;