import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FaBell, FaPowerOff, FaMoneyBillWave, FaCheckCircle,
  FaMapMarkerAlt, FaStar, FaTruck, FaSync, FaInbox,
} from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import { driverService, statsService, notificationService } from '../../services/api';
import DashboardShell from '../../components/layout/DashboardShell';

const DriverDashboard = () => {
  const navigate = useNavigate();
  const [driverName] = useState(localStorage.getItem('userName') || 'Driver');
  const [userId]     = useState(localStorage.getItem('userId') || '');

  const [loading,              setLoading]              = useState(true);
  const [error,                setError]                = useState(null);
  const [stats,                setStats]                = useState(null);
  const [isOnline,             setIsOnline]             = useState(false);
  const [togglingStatus,       setTogglingStatus]       = useState(false);
  const [availableDeliveries,  setAvailableDeliveries]  = useState([]);
  const [notifCount,           setNotifCount]           = useState(0);

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const [statsData, deliveriesData] = await Promise.all([
        statsService.getDriverStats(),
        driverService.getAvailableDeliveries(),
      ]);
      console.log('Available deliveries RAW:', deliveriesData);
      setStats(statsData);
      setIsOnline(statsData?.isOnline ?? false);
      const list = Array.isArray(deliveriesData) ? deliveriesData : (deliveriesData?.deliveries || []);
      setAvailableDeliveries(Array.isArray(list) ? list : []);
      try {
        const unread = await notificationService.getUnreadCount(userId);
        setNotifCount(unread?.count || 0);
      } catch (_) {}
    } catch {
      setError('Failed to load data.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const data = await driverService.getAvailableDeliveries();
        const list = Array.isArray(data) ? data : (data?.deliveries || []);
        setAvailableDeliveries(Array.isArray(list) ? list : []);
      } catch (_) {}
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleOnline = async () => {
    setTogglingStatus(true);
    try {
      await driverService.updateOnlineStatus(!isOnline);
      setIsOnline(!isOnline);
      showSuccess(isOnline ? 'You are now offline' : 'You are now online');
    } catch {
      showError('Failed to change status');
    } finally {
      setTogglingStatus(false);
    }
  };

  const handleAccept = async (deliveryId) => {
    try {
      await driverService.acceptDelivery(deliveryId);
      showSuccess('Delivery accepted!');
      setAvailableDeliveries(prev => prev.filter(d => d.id !== deliveryId));
      navigate(`/driver/active-delivery/${deliveryId}`);
    } catch {
      showError('Unable to accept this delivery');
    }
  };

  const handleReject = async (deliveryId) => {
    try {
      await driverService.rejectDelivery(deliveryId);
      showError('Delivery declined');
      setAvailableDeliveries(prev => prev.filter(d => d.id !== deliveryId));
    } catch {
      showError('Unable to decline this delivery');
    }
  };

  const todayEarnings  = stats?.earnings?.todayEarnings  ?? 0;
  const completedTotal = stats?.completedDeliveries        ?? 0;
  const avgRating      = stats?.averageRating              ?? 0;
  const activeCount    = stats?.activeDeliveries           ?? 0;

  if (loading) {
    return (
      <DashboardShell notificationCount={notifCount} onRefresh={fetchData}>
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }}>
          <div className="dash-loading-wrap">
            <div className="dash-spinner" />
            <p className="dash-loading-text">Loading...</p>
          </div>
        </motion.div>
      </DashboardShell>
    );
  }

  if (error) {
    return (
      <DashboardShell notificationCount={notifCount} onRefresh={fetchData}>
        <div className="dash-loading-wrap">
          <p style={{ color:'#EF4444', marginBottom:12 }}>{error}</p>
          <button className="dash-btn dash-btn-primary" onClick={fetchData}>
            <FaSync size={12} /> Retry
          </button>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell notificationCount={notifCount} onRefresh={fetchData}>
      <div>

        {/* Welcome */}
        <motion.div
          className="dash-welcome"
          initial={{ opacity:0, y:-10 }}
          animate={{ opacity:1, y:0 }}
          transition={{ duration:0.3 }}
          style={{ marginBottom:20 }}
        >
          <div className="dash-welcome-text">
            <h1 className="dash-welcome-title">Hello, {driverName} 👋</h1>
            <p className="dash-welcome-sub">Ready to deliver today?</p>
          </div>
          <div className="dash-welcome-actions">
            <button
              className="dash-topbar-icon-btn"
              onClick={() => navigate('/driver/requests')}
              style={{ background:'#fff', border:'1px solid #E2E8F0', borderRadius:10, width:40, height:40, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'#64748B', position:'relative' }}
            >
              <FaBell size={16} />
              {notifCount > 0 && (
                <span style={{ position:'absolute', top:-4, right:-4, background:'#FF6B35', color:'#fff', borderRadius:'50%', width:16, height:16, fontSize:9, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700 }}>
                  {notifCount > 99 ? '99+' : notifCount}
                </span>
              )}
            </button>
          </div>
        </motion.div>

        {/* Online toggle */}
        <motion.div
          className="dash-toggle-card"
          initial={{ opacity:0, y:8 }}
          animate={{ opacity:1, y:0 }}
          transition={{ delay:0.06 }}
        >
          <div className="dash-toggle-left">
            <span className="dash-toggle-label">Availability Status</span>
            <span
              className="dash-status-pill"
              style={{ background: isOnline ? '#22C55E' : '#94A3B8' }}
            >
              <span className="dash-status-dot" />
              {isOnline ? 'Online' : 'Offline'}
            </span>
          </div>
          <button
            onClick={handleToggleOnline}
            disabled={togglingStatus}
            className="dash-btn"
            style={{
              background: isOnline ? 'linear-gradient(135deg,#EF4444,#DC2626)' : 'linear-gradient(135deg,#22C55E,#16A34A)',
              color:'#fff',
              opacity: togglingStatus ? 0.7 : 1,
              padding:'9px 18px',
              fontSize:13,
              gap:8,
              boxShadow: isOnline ? '0 4px 14px rgba(239,68,68,0.3)' : '0 4px 14px rgba(34,197,94,0.3)',
            }}
          >
            {togglingStatus
              ? <span style={{ width:14, height:14, border:'2px solid rgba(255,255,255,0.4)', borderTopColor:'#fff', borderRadius:'50%', animation:'dash-spin 0.8s linear infinite', display:'inline-block' }} />
              : <FaPowerOff size={12} />
            }
            {isOnline ? 'Go offline' : 'Go online'}
          </button>
        </motion.div>

        {/* Stats */}
        <div className="dash-stats" style={{ marginBottom:20 }}>
          {[
            { icon:<FaMoneyBillWave size={22} color="#FF6B35"/>, bg:'rgba(255,107,53,0.1)', val:`${todayEarnings.toLocaleString('en-US')} DA`, lbl:"Today's Earnings", color:'#FF6B35', path:'/driver/earnings' },
            { icon:<FaCheckCircle   size={22} color="#22C55E"/>, bg:'rgba(34,197,94,0.1)',  val:completedTotal,                               lbl:'Completed Deliveries', color:'#22C55E', path:'/driver/earnings' },
            { icon:<FaTruck         size={22} color="#3B82F6"/>, bg:'rgba(59,130,246,0.1)', val:activeCount,                                  lbl:'In Progress',             color:'#3B82F6', path:'/driver/requests' },
            { icon:<FaStar          size={22} color="#F59E0B"/>, bg:'rgba(245,158,11,0.1)', val:avgRating > 0 ? avgRating.toFixed(1) : '—',  lbl:'Average Rating',         color:'#F59E0B', path:'/driver/stats'   },
          ].map((s, i) => (
            <motion.div
              key={s.lbl}
              className="dash-stat"
              style={{ cursor:'pointer', animationDelay:`${0.1+i*0.06}s` }}
              initial={{ opacity:0, y:10 }}
              animate={{ opacity:1, y:0 }}
              transition={{ delay:0.1 + i*0.06 }}
              onClick={() => navigate(s.path)}
            >
              <div className="dash-stat-icon" style={{ background:s.bg }}>{s.icon}</div>
              <div className="dash-stat-body">
                <h3 className="dash-stat-val" style={{ color:s.color }}>{s.val}</h3>
                <p className="dash-stat-lbl">{s.lbl}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Available requests */}
        <motion.div
          className="dash-card"
          initial={{ opacity:0, y:12 }}
          animate={{ opacity:1, y:0 }}
          transition={{ delay:0.26 }}
        >
          <div className="dash-card-hd">
            <h3 className="dash-card-title">
              <span className="dash-card-title-dot" />
              Available Requests
            </h3>
            <div style={{ display:'flex', gap:8, alignItems:'center' }}>
              <button
                className="dash-topbar-icon-btn"
                onClick={fetchData}
                title="Refresh"
                style={{ width:32, height:32, borderRadius:8, background:'#F8FAFC', border:'1px solid #E2E8F0', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'#64748B' }}
              >
                <FaSync size={11} />
              </button>
              <button className="dash-view-all" onClick={() => navigate('/driver/requests')}>
                View all →
              </button>
            </div>
          </div>

          {availableDeliveries.length === 0 ? (
            <div className="dash-empty">
              <FaInbox size={34} color="#CBD5E1" />
              <p className="dash-empty-title">No requests for now</p>
              {!isOnline && (
                <p className="dash-empty-sub">Go online to receive requests</p>
              )}
            </div>
          ) : (
            availableDeliveries.map((req, idx) => (
              <motion.div
                key={req.id}
                className="dash-req-item"
                initial={{ opacity:0, y:8 }}
                animate={{ opacity:1, y:0 }}
                transition={{ delay:0.3 + idx*0.06 }}
              >
                <div className="dash-req-icon">📦</div>
                <div className="dash-req-info">
                  <p className="dash-req-title">
                    Delivery {`#${String(req.id || '').slice(0,6).toUpperCase()}`}
                  </p>
                  <p className="dash-req-addr">
                    <FaMapMarkerAlt size={10} />
                    {req.pickupAddress || req.pickup_address || 'Departure'} → {req.deliveryAddress || req.delivery_address || 'Arrival'}
                  </p>
                  <p className="dash-req-meta">
                    {req.distanceKm || req.distance ? `${req.distanceKm || req.distance} km` : ''}
                    {(req.distanceKm || req.distance) && (req.totalPrice || req.price) ? ' · ' : ''}
                    {req.totalPrice || req.price ? `${req.totalPrice || req.price} DA` : ''}
                  </p>
                </div>
                <div className="dash-req-actions">
                  <button className="dash-reject-btn" onClick={() => handleReject(req.id)}>Decline</button>
                  <button className="dash-accept-btn" onClick={() => handleAccept(req.id)}>Accept</button>
                </div>
              </motion.div>
            ))
          )}
        </motion.div>

      </div>
    </DashboardShell>
  );
};

export default DriverDashboard;