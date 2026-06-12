import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaSearch, FaTimes } from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import { adminService } from '../../services/api';
import AdminLayout from '../../components/layout/AdminLayout';
import GlobalBackButton from '../../components/common/GlobalBackButton';
import Button from '../../components/ui/Button';

const STATUS_LOWER = ['pending', 'accepted', 'on_the_way', 'onTheWay', 'delivered', 'cancelled'];
const STATUS_UPPER = ['PENDING', 'ACCEPTED', 'ON_THE_WAY', 'DELIVERED', 'CANCELLED'];

const formatStatusForDisplay = (status) => {
  const s = (status || '').toLowerCase();
  if (s === 'on_the_way' || s === 'ontheway') return 'onTheWay';
  if (s === 'picked_up') return 'onTheWay';
  return s;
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

  const statusOptions = [
    { value: 'PENDING', label: 'Pending', color: '#F59E0B', icon: '⏳', bg: '#FEF3C7' },
    { value: 'ACCEPTED', label: 'Accepted', color: '#3B82F6', icon: '✅', bg: '#DBEAFE' },
    { value: 'ON_THE_WAY', label: 'On the Way', color: '#FF6B35', icon: '🚗', bg: '#FFEDD5' },
    { value: 'DELIVERED', label: 'Delivered', color: '#22C55E', icon: '🎉', bg: '#D1FAE5' },
    { value: 'CANCELLED', label: 'Cancelled', color: '#EF4444', icon: '❌', bg: '#FEE2E2' }
  ];

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await adminService.getOrders({ limit: 100 });
      console.log('ManageOrders RAW:', JSON.stringify(response, null, 2));
      const list = response.orders || [];
      const mapped = list.map((d) => ({
        id: d.id,
        trackingNumber: d.trackingNumber,
        status: d.status,
        categoryName: d.category?.displayName || d.category?.name || 'Other',
        pickupAddress: d.pickupAddress || '',
        deliveryAddress: d.deliveryAddress || '',
        driverName: d.driver?.fullName || 'Not assigned',
        clientName: d.client?.fullName || '',
        totalPrice: d.totalPrice || 0,
        createdAt: d.createdAt,
        date: d.createdAt,
      }));
      setOrders(mapped);
    } catch (err) {
      console.error('Failed to load orders:', err);
      showError('Failed to load orders');
    } finally { setLoading(false); }
  };

  useEffect(() => { loadOrders(); }, []);

  const getFilteredOrders = () => {
    let filtered = orders;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(order => 
        String(order.id).includes(term) || 
        (order.driverName || '').toLowerCase().includes(term) || 
        (order.pickupAddress || '').toLowerCase().includes(term)
      );
    }
    if (filterStatus !== 'all') {
      const displayStatus = formatStatusForDisplay(filterStatus);
      filtered = filtered.filter(order => formatStatusForDisplay(order.status) === displayStatus);
    }
    return filtered;
  };

  const getCategoryIcon = (category) => { const icons = { food: '🍕', documents: '📄', electronics: '📱', clothing: '👕', other: '📦' }; return icons[category?.toLowerCase()] || '📦'; };
  const getCategoryName = (category) => { const names = { food: 'Food', documents: 'Documents', electronics: 'Electronics', clothing: 'Clothing', other: 'Other' }; return names[category?.toLowerCase()] || category || 'Other'; };

  const getStatusInfo = (status) => {
    const s = (status || '').toLowerCase();
    const statusMap = {
      pending: { label: 'Pending', color: '#F59E0B', icon: '⏳', bg: '#FEF3C7' },
      accepted: { label: 'Accepted', color: '#3B82F6', icon: '✅', bg: '#DBEAFE' },
      on_the_way: { label: 'On the Way', color: '#FF6B35', icon: '🚗', bg: '#FFEDD5' },
      delivered: { label: 'Delivered', color: '#22C55E', icon: '🎉', bg: '#D1FAE5' },
      cancelled: { label: 'Cancelled', color: '#EF4444', icon: '❌', bg: '#FEE2E2' },
      failed: { label: 'Cancelled', color: '#EF4444', icon: '❌', bg: '#FEE2E2' },
    };
    return statusMap[s] || { label: status, color: '#666', icon: '📦', bg: '#F3F4F6' };
  };

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleChangeStatus = (order) => {
    setSelectedOrder(order);
    // Convert current status to display format for the select
    const s = (order.status || '').toLowerCase();
    if (s === 'pending') setNewStatus('PENDING');
    else if (s === 'accepted') setNewStatus('ACCEPTED');
    else if (s === 'on_the_way' || s === 'ontheway') setNewStatus('ON_THE_WAY');
    else if (s === 'delivered') setNewStatus('DELIVERED');
    else if (s === 'cancelled' || s === 'failed') setNewStatus('CANCELLED');
    else setNewStatus('PENDING');
    setShowStatusModal(true);
  };

  const handleUpdateStatus = async () => {
    try {
      await adminService.updateOrderStatus(selectedOrder.id, newStatus);
      setShowStatusModal(false);
      showSuccess(`Order status updated to ${getStatusInfo(newStatus).label}`);
      loadOrders();
    } catch (err) {
      showError(err.message || 'Failed to update order status');
    }
  };

  const filteredOrders = getFilteredOrders();

  const getStats = () => {
    const total = orders.length;
    const pending = orders.filter(o => formatStatusForDisplay(o.status) === 'pending').length;
    const accepted = orders.filter(o => formatStatusForDisplay(o.status) === 'accepted').length;
    const onTheWay = orders.filter(o => formatStatusForDisplay(o.status) === 'onTheWay').length;
    const delivered = orders.filter(o => formatStatusForDisplay(o.status) === 'delivered').length;
    const cancelled = orders.filter(o => formatStatusForDisplay(o.status) === 'cancelled').length;
    return { total, pending, accepted, onTheWay, delivered, cancelled };
  };

  const stats = getStats();

  const statColor = (key) => {
    const map = { pending: '#F59E0B', accepted: '#3B82F6', onTheWay: '#FF6B35', delivered: '#22C55E', cancelled: '#EF4444' };
    return map[key] || 'var(--ds-primary)';
  };

  if (loading) {
    return (
      <AdminLayout>
      <div style={{ minHeight: '100vh', background: 'var(--ds-bg)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 'var(--ds-space-xl)' }}>
        <div className="dash-spinner"></div>
        <p className="dash-loading-text">Loading orders...</p>
      </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
    <div style={{ minHeight: '100vh', background: 'var(--ds-bg)', padding: 'var(--ds-space-xl)', paddingBottom: '90px' }}>
      <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--ds-space-2xl)' }}>
        <GlobalBackButton />
        <h1 style={{ fontSize: 'var(--ds-font-xl)', color: 'var(--ds-text)', margin: 0, fontWeight: 700 }}>Manage Orders</h1>
        <div style={{ width: 45 }}></div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 'var(--ds-space-sm)', marginBottom: 'var(--ds-space-xl)' }}>
        {['total', 'pending', 'accepted', 'onTheWay', 'delivered', 'cancelled'].map(key => (
          <div key={key} style={{ background: 'var(--ds-surface)', borderRadius: 'var(--ds-radius-sm)', padding: 'var(--ds-space-md) var(--ds-space-sm)', textAlign: 'center', borderBottom: '3px solid ' + (key === 'total' ? 'var(--ds-primary)' : statColor(key)), boxShadow: 'var(--ds-shadow-sm)' }}>
            <span style={{ display: 'block', fontSize: 'var(--ds-font-xl)', fontWeight: 700, color: 'var(--ds-text)', marginBottom: 'var(--ds-space-xs)' }}>{stats[key]}</span>
            <span style={{ fontSize: 'var(--ds-font-xs)', color: 'var(--ds-muted-light)', textTransform: 'capitalize' }}>{key === 'onTheWay' ? 'On Way' : key}</span>
          </div>
        ))}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} style={{ marginBottom: 'var(--ds-space-xl)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-space-md)', background: 'var(--ds-surface)', borderRadius: 'var(--ds-radius-sm)', padding: 'var(--ds-space-md) var(--ds-space-lg)', marginBottom: 'var(--ds-space-lg)', boxShadow: 'var(--ds-shadow-sm)' }}>
          <FaSearch size={16} color="var(--ds-muted-light)" />
          <input type="text" placeholder="Search by order ID, driver, or address..." style={{ flex: 1, border: 'none', outline: 'none', fontSize: 'var(--ds-font-md)', background: 'transparent', color: 'var(--ds-text)', fontFamily: 'inherit' }} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 'var(--ds-space-md)', overflowX: 'auto', paddingBottom: 'var(--ds-space-sm)' }}>
          {['all', 'pending', 'accepted', 'onTheWay', 'delivered', 'cancelled'].map(status => (
            <button key={status} onClick={() => setFilterStatus(status)} style={{ padding: '8px 16px', background: filterStatus === status ? 'linear-gradient(135deg, var(--ds-primary), var(--ds-primary-dark))' : 'var(--ds-surface)', border: filterStatus === status ? 'none' : '1px solid var(--ds-border)', borderRadius: 'var(--ds-radius-full)', fontSize: 'var(--ds-font-base)', cursor: 'pointer', color: filterStatus === status ? 'white' : 'var(--ds-text-secondary)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'inherit', transition: 'all var(--ds-transition)' }}>
              {status === 'all' ? 'All' : <><span>{getStatusInfo(status).icon}</span> {getStatusInfo(status).label}</>}
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ background: 'var(--ds-surface)', borderRadius: 'var(--ds-radius-lg)', overflow: 'hidden', boxShadow: 'var(--ds-shadow-md)', marginBottom: 'var(--ds-space-xl)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '1000px' }}>
            <thead><tr style={{ borderBottom: '2px solid var(--ds-border-light)' }}>
              {['Order ID', 'Category', 'Pickup', 'Delivery', 'Driver', 'Amount', 'Date', 'Status', 'Actions'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', fontWeight: 600, color: 'var(--ds-muted)' }}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr><td colSpan="9" style={{ textAlign: 'center', padding: 40, color: 'var(--ds-muted-light)' }}>No orders found</td></tr>
              ) : (
                filteredOrders.map((order, idx) => {
                  const si = getStatusInfo(order.status);
                  return (
                    <motion.tr key={order.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.03 }} style={{ borderBottom: '1px solid var(--ds-border-light)' }}>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)', fontWeight: 600, color: 'var(--ds-primary)' }}>{order.id}</td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}><span style={{ background: 'var(--ds-bg)', padding: '4px 10px', borderRadius: 'var(--ds-radius-full)', fontSize: 'var(--ds-font-sm)', display: 'inline-block' }}>{getCategoryIcon(order.categoryName)} {getCategoryName(order.categoryName)}</span></td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}><span style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-secondary)' }}>{order.pickupAddress?.substring(0, 20)}...</span></td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}><span style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-secondary)' }}>{order.deliveryAddress?.substring(0, 20)}...</span></td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}>{order.driverName}</td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)', fontWeight: 600, color: 'var(--ds-success)' }}>{order.totalPrice} DA</td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}>{formatDate(order.date)}</td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}><span style={{ padding: '6px 12px', borderRadius: 'var(--ds-radius-full)', fontSize: 'var(--ds-font-sm)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4, backgroundColor: si.bg, color: si.color }}>{si.icon} {si.label}</span></td>
                      <td style={{ padding: 'var(--ds-space-lg) var(--ds-space-md)', fontSize: 'var(--ds-font-base)', color: 'var(--ds-text)' }}><Button variant="ghost" size="sm" onClick={() => handleChangeStatus(order)}>Change</Button></td>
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
              <p style={{ fontSize: 'var(--ds-font-md)', color: 'var(--ds-text-secondary)', marginBottom: 'var(--ds-space-lg)' }}>Order ID: <strong>{selectedOrder.id}</strong></p>
              <div className="ds-input-group" style={{ marginBottom: 0 }}>
                <label className="ds-input-label">Select New Status</label>
                <select className="ds-select" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                  {statusOptions.map(option => (<option key={option.value} value={option.value}>{option.icon} {option.label}</option>))}
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 'var(--ds-space-md)', padding: 'var(--ds-space-lg) var(--ds-space-2xl)', borderTop: '1px solid var(--ds-border-light)' }}>
              <Button variant="secondary" onClick={() => setShowStatusModal(false)} style={{ flex: 1 }}>Cancel</Button>
              <Button variant="primary" onClick={handleUpdateStatus} style={{ flex: 1 }}>Update Status</Button>
            </div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>
    </div>
    </AdminLayout>
  );
};

export default ManageOrders;