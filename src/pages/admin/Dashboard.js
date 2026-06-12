import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FaUsers, FaTruck, FaBox, FaMoneyBillWave,
  FaUserCog, FaTags, FaClipboardList, FaCog,
  FaCheckCircle, FaClock, FaTimesCircle, FaNewspaper, FaSync,
} from 'react-icons/fa';
import { adminService } from '../../services/api';
import AdminLayout from '../../components/layout/AdminLayout';

const getStatusStyle = (status) => {
  const s = (status || '').toLowerCase();
  switch (s) {
    case 'pending':    return { bg:'#FEF3C7', text:'#D97706', icon:<FaClock size={10}/> };
    case 'accepted':   return { bg:'#DBEAFE', text:'#2563EB', icon:<FaCheckCircle size={10}/> };
    case 'on_the_way':  case 'picked_up': case 'in_transit': return { bg:'#FFEDD5', text:'#EA580C', icon:<FaTruck size={10}/> };
    case 'delivered':  return { bg:'#D1FAE5', text:'#059669', icon:<FaCheckCircle size={10}/> };
    case 'cancelled':  case 'failed': return { bg:'#FEE2E2', text:'#DC2626', icon:<FaTimesCircle size={10}/> };
    default:           return { bg:'#F3F4F6', text:'#6B7280', icon:<FaClock size={10}/> };
  }
};

const getRoleStyle = (role) => {
  if (role === 'admin')  return { bg:'#FEE2E2', color:'#DC2626' };
  if (role === 'driver') return { bg:'#DBEAFE', color:'#2563EB' };
  return { bg:'#D1FAE5', color:'#059669' };
};

const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { day:'numeric', month:'short' }) : '—';
const formatId   = (id) => id ? `#${String(id).slice(0,8).toUpperCase()}` : '—';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [loading,           setLoading]           = useState(true);
  const [error,             setError]             = useState(null);
  const [stats,             setStats]             = useState(null);
  const [recentDeliveries,  setRecentDeliveries]  = useState([]);
  const [recentUsers,       setRecentUsers]       = useState([]);

  const fetchDashboard = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const data = await adminService.getDashboard();
      console.log('Admin dashboard RAW:', JSON.stringify(data, null, 2));
      setStats(data);
      setRecentDeliveries(data.recentOrders || []);
      setRecentUsers(data.recentUsers || []);
    } catch (err) {
      console.error('Admin dashboard error:', err);
      setError('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);

  if (loading) {
    return (
      <AdminLayout onRefresh={fetchDashboard}>
        <div className="dash-loading-wrap">
          <div className="dash-spinner" />
          <p className="dash-loading-text">Loading dashboard...</p>
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout onRefresh={fetchDashboard}>
        <div className="dash-loading-wrap">
          <p style={{ color:'#EF4444', marginBottom:12 }}>{error}</p>
          <button className="dash-btn dash-btn-primary" onClick={fetchDashboard}>
            <FaSync size={12} /> Retry
          </button>
        </div>
      </AdminLayout>
    );
  }

  const statCards = [
    { lbl:'Users',  val:stats?.totalUsers    ?? 0, icon:<FaUsers        size={22} color="#FF6B35"/>, bg:'rgba(255,107,53,0.1)', color:'#FF6B35' },
    { lbl:'Drivers',      val:stats?.totalDrivers   ?? 0, icon:<FaTruck        size={22} color="#22C55E"/>, bg:'rgba(34,197,94,0.1)',  color:'#22C55E' },
    { lbl:'Orders',     val:stats?.totalDeliveries ?? 0, icon:<FaBox          size={22} color="#3B82F6"/>, bg:'rgba(59,130,246,0.1)', color:'#3B82F6' },
    { lbl:'Revenue (DA)',  val:(stats?.totalRevenue ?? 0).toLocaleString('en-US'), icon:<FaMoneyBillWave size={22} color="#8B5CF6"/>, bg:'rgba(139,92,246,0.1)', color:'#8B5CF6' },
  ];

  return (
    <AdminLayout onRefresh={fetchDashboard}>
      <div>

        {/* Welcome */}
        <motion.div
          className="dash-welcome"
          initial={{ opacity:0, y:-10 }}
          animate={{ opacity:1, y:0 }}
          transition={{ duration:0.3 }}
          style={{ marginBottom:24 }}
        >
          <div className="dash-welcome-text">
            <h1 className="dash-welcome-title">Dashboard</h1>
            <p className="dash-welcome-sub" style={{ textTransform:'capitalize' }}>
              {new Date().toLocaleDateString('en-US', { weekday:'long', day:'numeric', month:'long', year:'numeric' })}
            </p>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="dash-stats" style={{ marginBottom:24 }}>
          {statCards.map((c, i) => (
            <motion.div
              key={c.lbl}
              className="dash-stat"
              initial={{ opacity:0, y:10 }}
              animate={{ opacity:1, y:0 }}
              transition={{ delay:0.05 * i }}
            >
              <div className="dash-stat-icon" style={{ background:c.bg }}>{c.icon}</div>
              <div className="dash-stat-body">
                <h3 className="dash-stat-val" style={{ color:c.color }}>{c.val}</h3>
                <p className="dash-stat-lbl">{c.lbl}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Orders + Users */}
        <div className="dash-row dash-row-3-1" style={{ marginBottom:20 }}>
          {/* Recent orders */}
          <motion.div
            className="dash-card"
            initial={{ opacity:0, y:10 }}
            animate={{ opacity:1, y:0 }}
            transition={{ delay:0.2 }}
          >
            <div className="dash-card-hd">
              <h3 className="dash-card-title">
                <span className="dash-card-title-dot" />
                Recent Orders
              </h3>
              <button className="dash-view-all" onClick={() => navigate('/admin/orders')}>Manage →</button>
            </div>

            {recentDeliveries.length === 0 ? (
              <div className="dash-empty">
                <FaBox size={30} color="#CBD5E1" />
                <p className="dash-empty-title">No orders</p>
              </div>
            ) : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Client</th>
                      <th>Driver</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentDeliveries.map((order, idx) => {
                      const s = getStatusStyle(order.status);
                      return (
                        <motion.tr
                          key={order.id}
                          initial={{ opacity:0 }}
                          animate={{ opacity:1 }}
                          transition={{ delay:0.25 + idx*0.04 }}
                        >
                          <td><span className="dash-table-id">{formatId(order.id)}</span></td>
                          <td>{order.client?.fullName || '—'}</td>
                          <td>{order.driver?.fullName || '—'}</td>
                          <td><span className="dash-table-amt">{order.totalPrice ? `${order.totalPrice} DA` : '—'}</span></td>
                          <td>
                            <span className="dash-badge" style={{ background:s.bg, color:s.text }}>
                              {s.icon}&nbsp;{order.status}
                            </span>
                          </td>
                          <td>{formatDate(order.createdAt)}</td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>

          {/* Recent users */}
          <motion.div
            className="dash-card"
            initial={{ opacity:0, y:10 }}
            animate={{ opacity:1, y:0 }}
            transition={{ delay:0.25 }}
          >
            <div className="dash-card-hd">
              <h3 className="dash-card-title">
                <span className="dash-card-title-dot" />
                Recent Users
              </h3>
              <button className="dash-view-all" onClick={() => navigate('/admin/users')}>Manage →</button>
            </div>

            {recentUsers.length === 0 ? (
              <div className="dash-empty">
                <p className="dash-empty-title">No users</p>
              </div>
            ) : (
              recentUsers.slice(0, 6).map((user, idx) => {
                const rs = getRoleStyle(user.role);
                const initial = (user.fullName || user.email || 'U').charAt(0).toUpperCase();
                return (
                  <motion.div
                    key={user.id}
                    className="dash-user-row"
                    initial={{ opacity:0, x:10 }}
                    animate={{ opacity:1, x:0 }}
                    transition={{ delay:0.3 + idx*0.05 }}
                  >
                    <div className="dash-avatar dash-avatar-sm">{initial}</div>
                    <div className="dash-user-info">
                      <p className="dash-avatar-name">{user.fullName}</p>
                      <p className="dash-avatar-email">{user.email}</p>
                    </div>
                    <span
                      className="dash-badge"
                      style={{ background:rs.bg, color:rs.color, fontSize:10 }}
                    >
                      {user.role}
                    </span>
                  </motion.div>
                );
              })
            )}
          </motion.div>
        </div>

        {/* Quick actions */}
        <motion.div
          className="dash-card"
          initial={{ opacity:0, y:10 }}
          animate={{ opacity:1, y:0 }}
          transition={{ delay:0.35 }}
        >
          <div className="dash-card-hd">
            <h3 className="dash-card-title">
              <span className="dash-card-title-dot" />
              Quick Access
            </h3>
          </div>
          <div className="dash-actions-grid">
            {[
              { icon:<FaUserCog    size={20} color="#FF6B35"/>, label:'Users', path:'/admin/users'       },
              { icon:<FaTags       size={20} color="#8B5CF6"/>, label:'Categories',   path:'/admin/categories'  },
              { icon:<FaNewspaper  size={20} color="#0EA5E9"/>, label:'Blog',         path:'/admin/blog'        },
              { icon:<FaClipboardList size={20} color="#22C55E"/>, label:'Orders', path:'/admin/orders'      },
              { icon:<FaCog        size={20} color="#94A3B8"/>, label:'Settings',  path:'/admin/settings'    },
            ].map((a) => (
              <button key={a.label} className="dash-action-btn" onClick={() => navigate(a.path)}>
                <div className="dash-action-icon">{a.icon}</div>
                {a.label}
              </button>
            ))}
          </div>
        </motion.div>

      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;