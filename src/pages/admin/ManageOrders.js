import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaSearch, FaTimes, FaSync } from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import { adminService } from '../../services/api';
import AdminLayout from '../../components/layout/AdminLayout';
import GlobalBackButton from '../../components/common/GlobalBackButton';
import Button from '../../components/ui/Button';
import { formatPrice, formatDate, getStatusLabel, safeStr } from '../../utils/formatters';

const statusOptions = [
  { value: 'pending',    label: 'Pending',    color: '#92400E', icon: '⏳', bg: '#FEF3C7' },
  { value: 'accepted',   label: 'Accepted',   color: '#1E40AF', icon: '✅', bg: '#DBEAFE' },
  { value: 'picked_up',  label: 'Picked Up',  color: '#3730A3', icon: '📦', bg: '#EDE9FE' },
  { value: 'in_transit', label: 'In Transit', color: '#7C3AED', icon: '🚚', bg: '#F3E8FF' },
  { value: 'on_the_way', label: 'On The Way', color: '#7C3AED', icon: '🚗', bg: '#F3E8FF' },
  { value: 'delivered',  label: 'Delivered',  color: '#166534', icon: '🎉', bg: '#DCFCE7' },
  { value: 'cancelled',  label: 'Cancelled',  color: '#991B1B', icon: '❌', bg: '#FEE2E2' },
  { value: 'failed',     label: 'Failed',     color: '#991B1B', icon: '🚫', bg: '#FEE2E2' },
];

const getStatusInfo = (status) => {
  const key = (status || '').toLowerCase();
  return statusOptions.find(s => s.value === key) || { label: getStatusLabel(status), color: '#475569', icon: '📦', bg: '#F1F5F9' };
};

const ManageOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [updating, setUpdating] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      const data = await adminService.getOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) { showError('Unable to load orders'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  const getFilteredOrders = () => {
    let filtered = orders;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(order =>
        String(order.id).toLowerCase().includes(term) || (order.client?.full_name || '').toLowerCase().includes(term) ||
        (order.driver?.full_name || '').toLowerCase().includes(term) || (order.pickup_address || '').toLowerCase().includes(term) ||
        (order.delivery_address || '').toLowerCase().includes(term));
    }
    if (filterStatus !== 'all') filtered = filtered.filter(order => (order.status || '').toLowerCase() === filterStatus);
    return filtered;
  };

  const handleUpdateStatus = async () => {
    if (!selectedOrder || newStatus === selectedOrder.status) { setShowStatusModal(false); return; }
    setUpdating(true);
    try {
      await adminService.updateOrderStatus(selectedOrder.id, newStatus);
      showSuccess(`Status updated: ${getStatusInfo(newStatus).label}`);
      setShowStatusModal(false);
      loadOrders();
    } catch (err) { showError('Error updating status'); }
    finally { setUpdating(false); }
  };

  const filteredOrders = getFilteredOrders();
  const normalizeStatus = (s) => (s || '').toLowerCase();
  const stats = {
    total: orders.length,
    pending: orders.filter(o => normalizeStatus(o.status) === 'pending').length,
    accepted: orders.filter(o => normalizeStatus(o.status) === 'accepted').length,
    on_the_way: orders.filter(o => ['on_the_way', 'in_transit', 'picked_up'].includes(normalizeStatus(o.status))).length,
    delivered: orders.filter(o => normalizeStatus(o.status) === 'delivered').length,
    cancelled: orders.filter(o => ['cancelled', 'failed'].includes(normalizeStatus(o.status))).length,
  };

  const statColor = (key) => {
    const map = { pending: '#F59E0B', accepted: '#3B82F6', on_the_way: '#FF6B35', delivered: '#22C55E', cancelled: '#EF4444' };
    return map[key] || 'var(--ds-primary)';
  };

  if (loading) {
    return (
      <AdminLayout><div style={{ minHeight: '100vh', background: 'var(--ds-bg)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 'var(--ds-space-xl)' }}>
        <div className="dash-spinner"></div><p className="dash-loading-text">Loading orders...</p>
      </div></AdminLayout>
    );
  }

  return (
    <AdminLayout>
    <div style={{ minHeight: '100vh', background: 'var(--ds-bg)', padding: 'var(--ds-space-xl)', paddingBottom: '90px' }}>
      <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--ds-space-2xl)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><GlobalBackButton /><h1 style={{ fontSize: 'var(--ds-font-xl)', color: 'var(--ds-text)', margin: 0, fontWeight: 700 }}>Orders</h1></div>
        <button onClick={loadOrders} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 38, height: 38, background: 'white', border: '1px solid #E2E8F0', borderRadius: '50%', cursor: 'pointer', color: '#64748B' }}><FaSync size={13} /></button>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 'var(--ds-space-sm)', marginBottom: 'var(--ds-space-xl)' }}>
        {['total', 'pending', 'accepted', 'on_the_way', 'delivered', 'cancelled'].map(key => (
          <div key={key} style={{ background: 'var(--ds-surface)', borderRadius: 'var(--ds-radius-sm)', padding: 'var(--ds-space-md) var(--ds-space-sm)', textAlign: 'center', borderBottom: '3px solid ' + (key === 'total' ? 'var(--ds-primary)' : statColor(key)), boxShadow: 'var(--ds-shadow-sm)' }}>
            <span style={{ display: 'block', fontSize: 'var(--ds-font-xl)', fontWeight: 700, color: 'var(--ds-text)', marginBottom: 'var(--ds-space-xs)' }}>{stats[key]}</span>
            <span style={{ fontSize: 'var(--ds-font-xs)', color: 'var(--ds-muted-light)', textTransform: 'capitalize' }}>{key}</span>
          </div>
        ))}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} style={{ marginBottom: 'var(--ds-space-xl)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-space-md)', background: 'var(--ds-surface)', borderRadius: 'var(--ds-radius-sm)', padding: 'var(--ds-space-md) var(--ds-space-lg)', marginBottom: 'var(--ds-space-lg)', boxShadow: 'var(--ds-shadow-sm)' }}>
          <FaSearch size={16} color="var(--ds-muted-light)" />
          <input type="text" placeholder="Search by ID, client, driver or address..." style={{ flex: 1, border: 'none', outline: 'none', fontSize: 'var(--ds-font-md)', background: 'transparent', color: 'var(--ds-text)', fontFamily: 'inherit' }} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 'var(--ds-space-md)', overflowX: 'auto', paddingBottom: 'var(--ds-space-sm)' }}>
          {['all', 'pending', 'accepted', 'picked_up', 'in_transit', 'on_the_way', 'delivered', 'cancelled', 'failed'].map(status => {
            const si = getStatusInfo(status);
            return (
              <button key={status} onClick={() => setFilterStatus(status)} style={{ padding: '8px 16px', background: filterStatus === status ? 'linear-gradient(135deg, var(--ds-primary), var(--ds-primary-dark))' : 'var(--ds-surface)', border: filterStatus === status ? 'none' : '1px solid var(--ds-border)', borderRadius: 'var(--ds-radius-full)', fontSize: 'var(--ds-font-base)', cursor: 'pointer', color: filterStatus === status ? 'white' : 'var(--ds-text-secondary)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'inherit' }}>
                {status === 'all' ? 'All' : <><span>{si.icon}</span> {si.label}</>}
              </button>
            );
          })}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ background: 'var(--ds-surface)', borderRadius: 'var(--ds-radius-lg)', overflow: 'hidden', boxShadow: 'var(--ds-shadow-md)', marginBottom: 'var(--ds-space-xl)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '1000px' }}>
            <thead><tr style={{ borderBottom: '2px solid var(--ds-border-light)' }}>
              {['ID', 'Client', 'Pickup', 'Dropoff', 'Driver', 'Amount', 'Date', 'Status', 'Actions'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', fontWeight: 600, color: 'var(--ds-muted)' }}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr><td colSpan="9" style={{ textAlign: 'center', padding: 40, color: 'var(--ds-muted-light)' }}>No orders found</td></tr>
              ) : (
                filteredOrders.map((order, idx) => {
                  const si = getStatusInfo(order.status);
                  const price = Number(order.price || 0);
                  return (
                    <motion.tr key={order.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.03 }} style={{ borderBottom: '1px solid var(--ds-border-light)' }}>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', fontWeight: 600, color: 'var(--ds-primary)' }}>#{String(order.id).slice(0,8).toUpperCase()}</td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}>{safeStr(order.client?.full_name || order.client_name)}</td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}><span style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-secondary)' }}>{(order.pickup_address || '').substring(0, 20)}</span></td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}><span style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-secondary)' }}>{(order.delivery_address || '').substring(0, 20)}</span></td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}>{safeStr(order.driver?.full_name || order.driver_name, 'Not assigned')}</td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', fontWeight: 600, color: 'var(--ds-success)' }}>{formatPrice(price)}</td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}>{formatDate(order.created_at, true)}</td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}>
                        <span style={{ padding: '6px 12px', borderRadius: 'var(--ds-radius-full)', fontSize: 'var(--ds-font-sm)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4, backgroundColor: si.bg, color: si.color }}>{si.icon} {si.label}</span>
                      </td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}><Button variant="ghost" size="sm" onClick={() => { setSelectedOrder(order); setNewStatus(order.status); setShowStatusModal(true); }}>Change</Button></td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      <AnimatePresence>{showStatusModal && selectedOrder && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} style={{ background: 'var(--ds-surface)', borderRadius: 'var(--ds-radius-lg)', maxWidth: 400, width: '90%', boxShadow: 'var(--ds-shadow-xl)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--ds-space-xl) var(--ds-space-2xl)', borderBottom: '1px solid var(--ds-border-light)' }}>
              <h3 style={{ fontSize: 'var(--ds-font-xl)', color: 'var(--ds-text)', margin: 0, fontWeight: 600 }}>Change Order Status</h3>
              <button onClick={() => setShowStatusModal(false)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: 'var(--ds-muted-light)' }}><FaTimes /></button>
            </div>
            <div style={{ padding: 'var(--ds-space-xl) var(--ds-space-2xl)' }}>
              <p style={{ fontSize: 'var(--ds-font-md)', color: 'var(--ds-text-secondary)', marginBottom: 'var(--ds-space-lg)' }}>Order <strong>#{String(selectedOrder.id).slice(0,8).toUpperCase()}</strong></p>
              <div className="ds-input-group" style={{ marginBottom: 0 }}>
                <label className="ds-input-label">New Status</label>
                <select className="ds-select" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                  {statusOptions.map(option => (<option key={option.value} value={option.value}>{option.icon} {option.label}</option>))}
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 'var(--ds-space-md)', padding: 'var(--ds-space-lg) var(--ds-space-2xl)', borderTop: '1px solid var(--ds-border-light)' }}>
              <Button variant="secondary" onClick={() => setShowStatusModal(false)} style={{ flex: 1 }}>Cancel</Button>
              <Button variant="primary" onClick={handleUpdateStatus} disabled={updating} style={{ flex: 1 }}>{updating ? 'Updating...' : 'Update Status'}</Button>
            </div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>
    </div>
    </AdminLayout>
  );
};

export default ManageOrders;