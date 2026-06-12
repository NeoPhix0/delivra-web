import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaBox, FaTruck, FaStar, FaClock, FaCheckCircle, FaTimesCircle,
  FaArrowLeft, FaHome, FaClipboardList, FaUser, FaEye, FaCalendarAlt, FaTimes, FaPlus
} from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { deliveryService } from '../../services/api';
import ClientLayout from '../../components/layout/ClientLayout';
import GlobalBackButton from '../../components/common/GlobalBackButton';

// روابط الصور للفئات
const categoryImages = {
  food: 'https://i.pinimg.com/736x/98/5f/bd/985fbd5ccb14790529a05f41b052cf4d.jpg',
  documents: 'https://i.pinimg.com/736x/3a/44/8b/3a448b36f1117dfdef614bd11eed4409.jpg',
  electronics: 'https://i.pinimg.com/736x/2a/f9/0b/2af90bbded939670905d9dcb707f499d.jpg',
  clothing: 'https://i.pinimg.com/1200x/53/55/cf/5355cf7fa5d2746744e5e7a05c217b84.jpg',
  grocery: 'https://i.pinimg.com/736x/9e/bf/44/9ebf448ab105147e0f12ee824d45b1a4.jpg',
  other: 'https://i.pinimg.com/736x/7f/44/9a/7f449aca8f4ac3be82875710c4f24c15.jpg'
};

const MyOrders = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('active');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await deliveryService.getDeliveryHistory();
      console.log('Orders response:', response);
      if (response.deliveries?.length > 0) {
        console.log('First delivery:', JSON.stringify(response.deliveries[0], null, 2));
      }
      
      const deliveriesList = response.deliveries || [];
      
      const formattedOrders = deliveriesList.map(delivery => ({
        id: delivery.id,
        trackingNumber: delivery.trackingNumber,
        categoryName: delivery.category?.displayName || delivery.category?.name || 'Other',
        category: delivery.category?.icon || delivery.category?.name || 'other',
        status: formatStatus(delivery.status),
        pickupAddress: delivery.pickupAddress,
        deliveryAddress: delivery.deliveryAddress,
        totalPrice: delivery.totalPrice || 0,
        date: delivery.createdAt,
        price: delivery.totalPrice || 0,
        createdAt: delivery.createdAt,
        driverName: delivery.driver?.fullName || delivery.driverName || 'Not assigned',
        rating: delivery.rating || 0
      }));
      
      setOrders(formattedOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch (error) {
      console.error('Failed to load orders:', error);
      showError('Failed to load orders');
      const storedOrders = localStorage.getItem('orders');
      if (storedOrders) {
        setOrders(JSON.parse(storedOrders).reverse());
      }
    } finally {
      setLoading(false);
    }
  };

  const formatStatus = (status) => {
    const s = (status || '').toLowerCase();
    const statusMap = {
      'pending':    'pending',
      'accepted':   'accepted',
      'picked_up':  'onTheWay',
      'in_transit': 'onTheWay',
      'on_the_way': 'onTheWay',
      'delivered':  'delivered',
      'cancelled':  'cancelled',
      'failed':     'cancelled',
    };
    return statusMap[s] || s;
  };

  const handleCancelOrder = async (orderId, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to cancel this order?')) {
      return;
    }
    
    try {
      await deliveryService.cancelDelivery(orderId);
      showSuccess('Order cancelled successfully');
      setOrders(orders.map(o => 
        o.id === orderId ? { ...o, status: 'cancelled' } : o
      ));
    } catch (error) {
      console.error('Failed to cancel order:', error);
      showError(error.response?.data?.message || 'Failed to cancel order');
    }
  };

  const canCancel = (status) => {
    return status === 'pending' || status === 'accepted';
  };

  const getFilteredOrders = () => {
    if (activeTab === 'active') {
      return orders.filter(order => 
        order.status === 'pending' || 
        order.status === 'accepted' || 
        order.status === 'onTheWay'
      );
    } else if (activeTab === 'completed') {
      return orders.filter(order => order.status === 'delivered');
    } else if (activeTab === 'cancelled') {
      return orders.filter(order => order.status === 'cancelled');
    }
    return orders;
  };

  const getStatusInfo = (status) => {
    const statusMap = {
      pending: { label: 'Pending', color: '#FFC107', icon: <FaClock size={12} />, bgColor: 'rgba(255,193,7,0.1)', borderColor: '#FFC107' },
      accepted: { label: 'Accepted', color: '#2196F3', icon: <FaCheckCircle size={12} />, bgColor: 'rgba(33,150,243,0.1)', borderColor: '#2196F3' },
      onTheWay: { label: 'On the Way', color: '#FF6B35', icon: <FaTruck size={12} />, bgColor: 'rgba(255,107,53,0.1)', borderColor: '#FF6B35' },
      delivered: { label: 'Delivered', color: '#4CAF50', icon: <FaCheckCircle size={12} />, bgColor: 'rgba(76,175,80,0.1)', borderColor: '#4CAF50' },
      cancelled: { label: 'Cancelled', color: '#FF4444', icon: <FaTimesCircle size={12} />, bgColor: 'rgba(255,68,68,0.1)', borderColor: '#FF4444' }
    };
    return statusMap[status] || { label: status, color: '#666', icon: <FaBox size={12} />, bgColor: 'rgba(102,102,102,0.1)', borderColor: '#666' };
  };

  const getCategoryImage = (category) => {
    const images = {
      food: categoryImages.food,
      documents: categoryImages.documents,
      electronics: categoryImages.electronics,
      clothing: categoryImages.clothing,
      grocery: categoryImages.grocery,
      other: categoryImages.other
    };
    return images[category] || categoryImages.other;
  };

  const getCategoryName = (category) => {
    const names = { food: 'Food', documents: 'Documents', electronics: 'Electronics', clothing: 'Clothing', other: 'Other', grocery: 'Groceries' };
    return names[category] || category;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  const filteredOrders = getFilteredOrders();

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.08, duration: 0.4, type: 'spring' }
    })
  };

  if (loading) {
    return (
      <ClientLayout>
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Loading your orders...</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
      </ClientLayout>
    );
  }

  const getTabCount = (tab) => {
    if (tab === 'active') return orders.filter(o => ['pending', 'accepted', 'onTheWay'].includes(o.status)).length;
    if (tab === 'completed') return orders.filter(o => o.status === 'delivered').length;
    return orders.filter(o => o.status === 'cancelled').length;
  };

  return (
    <ClientLayout>
    <div style={styles.container}>
      <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} style={styles.header}>
        <GlobalBackButton />
        <h1 style={styles.title}>My Orders</h1>
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/client/create-delivery')} 
          style={styles.createBtn}
        >
          <FaPlus size={16} /> New
        </motion.button>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={styles.tabsContainer}>
        <button onClick={() => setActiveTab('active')} style={{...styles.tab, ...(activeTab === 'active' ? styles.tabActive : {})}}>
          <FaTruck size={14} /> Active <span style={styles.tabCount}>{getTabCount('active')}</span>
          {activeTab === 'active' && <motion.div layoutId="tabIndicator" style={styles.tabIndicator} />}
        </button>
        <button onClick={() => setActiveTab('completed')} style={{...styles.tab, ...(activeTab === 'completed' ? styles.tabActive : {})}}>
          <FaCheckCircle size={14} /> Completed <span style={styles.tabCount}>{getTabCount('completed')}</span>
          {activeTab === 'completed' && <motion.div layoutId="tabIndicator" style={styles.tabIndicator} />}
        </button>
        <button onClick={() => setActiveTab('cancelled')} style={{...styles.tab, ...(activeTab === 'cancelled' ? styles.tabActive : {})}}>
          <FaTimesCircle size={14} /> Cancelled <span style={styles.tabCount}>{getTabCount('cancelled')}</span>
          {activeTab === 'cancelled' && <motion.div layoutId="tabIndicator" style={styles.tabIndicator} />}
        </button>
      </motion.div>

      <AnimatePresence mode="wait">
        {filteredOrders.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} style={styles.emptyState}>
            <div style={styles.emptyIcon}>📦</div>
            <h3 style={styles.emptyTitle}>No orders found</h3>
            <p style={styles.emptyText}>
              {activeTab === 'active' && "You don't have any active orders"}
              {activeTab === 'completed' && "You haven't completed any orders yet"}
              {activeTab === 'cancelled' && "You don't have any cancelled orders"}
            </p>
            <button onClick={() => navigate('/client/create-delivery')} style={styles.emptyBtn}>Create New Order</button>
          </motion.div>
        ) : (
          <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={styles.ordersList}>
            {filteredOrders.map((order, index) => {
              const statusInfo = getStatusInfo(order.status);
              return (
                <motion.div
                  key={order.id}
                  custom={index}
                  initial="hidden"
                  animate="visible"
                  variants={cardVariants}
                  whileHover={{ y: -4, scale: 1.01 }}
                  onClick={() => navigate(`/client/tracking/${order.id}`)}
                  style={styles.orderCard}
                >
                  <div style={styles.orderHeader}>
                    <div style={styles.orderLeft}>
                      <div style={styles.orderIcon}>
                        <img 
                          src={getCategoryImage(order.category)} 
                          alt={getCategoryName(order.category)}
                          style={styles.categoryImage}
                        />
                      </div>
                      <div style={styles.orderInfo}>
                        <div style={styles.orderCategory}>{getCategoryName(order.category)}</div>
                        <div style={styles.orderDriver}><FaTruck size={12} color="#666" /> {order.driverName || 'Pending'}</div>
                        <div style={styles.orderDate}><FaCalendarAlt size={10} color="#999" /> {formatDate(order.date)}</div>
                      </div>
                    </div>
                    <div style={styles.orderPrice}>{order.totalPrice} DA</div>
                  </div>
                  
                  <div style={styles.orderFooter}>
                    <div style={{...styles.orderStatus, backgroundColor: statusInfo.bgColor, color: statusInfo.color, borderLeft: `3px solid ${statusInfo.borderColor}` }}>
                      {statusInfo.icon} {statusInfo.label}
                    </div>
                    <div style={styles.actionButtons}>
                      {canCancel(order.status) && (
                        <button 
                          onClick={(e) => handleCancelOrder(order.id, e)} 
                          style={styles.cancelBtn}
                        >
                          <FaTimes size={12} /> Cancel
                        </button>
                      )}
                      {order.status === 'delivered' && !order.rating ? (
                        <button onClick={(e) => { e.stopPropagation(); navigate(`/client/rating/${order.id}`); }} style={styles.rateBtn}>
                          <FaStar size={12} /> Rate
                        </button>
                      ) : (
                        <button onClick={(e) => { e.stopPropagation(); navigate(`/client/tracking/${order.id}`); }} style={styles.viewDetailsBtn}>
                          <FaEye size={12} /> Track
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </ClientLayout>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #FFF5F0 0%, #FFE8E0 100%)',
    padding: '20px',
    paddingBottom: '90px'
  },
  loadingContainer: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #FFF5F0 0%, #FFE8E0 100%)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '20px'
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '4px solid #E5E5E5',
    borderTopColor: '#FF6B35',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  },
  loadingText: {
    color: '#FF6B35',
    fontSize: '16px'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '24px'
  },
  backBtn: {
    background: 'white',
    border: 'none',
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    color: '#FF6B35'
  },
  title: {
    fontSize: '22px',
    color: '#1A1A2E',
    margin: 0,
    fontWeight: '600'
  },
  createBtn: {
    background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
    color: 'white',
    border: 'none',
    padding: '10px 16px',
    borderRadius: '30px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    boxShadow: '0 4px 12px rgba(255,107,53,0.3)'
  },
  tabsContainer: {
    display: 'flex',
    background: 'white',
    borderRadius: '50px',
    padding: '6px',
    marginBottom: '24px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
    position: 'relative'
  },
  tab: {
    flex: 1,
    padding: '12px 8px',
    background: 'none',
    border: 'none',
    borderRadius: '40px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    color: '#999',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    position: 'relative'
  },
  tabActive: {
    color: '#FF6B35',
    background: 'white'
  },
  tabCount: {
    background: '#F0F0F0',
    padding: '2px 8px',
    borderRadius: '20px',
    fontSize: '11px',
    marginLeft: '6px'
  },
  tabIndicator: {
    position: 'absolute',
    bottom: '0',
    left: '0',
    right: '0',
    height: '3px',
    background: '#FF6B35',
    borderRadius: '3px'
  },
  ordersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  orderCard: {
    background: 'white',
    borderRadius: '24px',
    padding: '20px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
    cursor: 'pointer',
    transition: 'all 0.3s',
    border: '1px solid rgba(255,107,53,0.1)'
  },
  orderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '16px'
  },
  orderLeft: {
    display: 'flex',
    gap: '14px',
    flex: 1
  },
  orderIcon: {
    width: '60px',
    height: '60px',
    background: '#F9F9F9',
    borderRadius: '18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden'
  },
  categoryImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  orderInfo: {
    flex: 1
  },
  orderCategory: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1A1A2E',
    marginBottom: '6px'
  },
  orderDriver: {
    fontSize: '12px',
    color: '#666',
    marginBottom: '4px',
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  orderDate: {
    fontSize: '11px',
    color: '#999',
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  orderPrice: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#FF6B35'
  },
  orderFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '12px',
    borderTop: '1px solid #F0F0F0'
  },
  orderStatus: {
    padding: '8px 16px',
    borderRadius: '30px',
    fontSize: '12px',
    fontWeight: '600',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px'
  },
  actionButtons: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center'
  },
  viewDetailsBtn: {
    background: 'none',
    border: 'none',
    color: '#FF6B35',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 16px',
    borderRadius: '30px',
    transition: 'all 0.3s'
  },
  cancelBtn: {
    background: 'none',
    border: '1px solid #FF4444',
    color: '#FF4444',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 16px',
    borderRadius: '30px',
    transition: 'all 0.3s'
  },
  rateBtn: {
    background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '30px',
    color: 'white',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  emptyState: {
    textAlign: 'center',
    padding: '60px 20px',
    background: 'white',
    borderRadius: '28px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.05)'
  },
  emptyIcon: {
    fontSize: '64px',
    marginBottom: '16px'
  },
  emptyTitle: {
    fontSize: '20px',
    color: '#1A1A2E',
    marginBottom: '8px',
    fontWeight: '600'
  },
  emptyText: {
    fontSize: '14px',
    color: '#666',
    marginBottom: '24px'
  },
  emptyBtn: {
    background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '40px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer'
  },
};

export default MyOrders;