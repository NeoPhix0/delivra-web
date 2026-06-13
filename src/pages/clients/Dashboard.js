import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FaPlus, FaBox, FaCheckCircle, FaTruck,
  FaUtensils, FaTshirt, FaShoppingBasket,
  FaLaptop, FaFileAlt, FaBoxOpen,
} from 'react-icons/fa';
import ClientLayout from '../../components/layout/ClientLayout';
import Avatar from 'react-avatar';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { deliveryService, categoryService, statsService, notificationService } from '../../services/api';
import { useApiData, useApiPolling } from '../../hooks/useApi';

const recentOrderImages = {
  food:        'https://i.pinimg.com/736x/98/5f/bd/985fbd5ccb14790529a05f41b052cf4d.jpg',
  documents:   'https://i.pinimg.com/736x/3a/44/8b/3a448b36f1117dfdef614bd11eed4409.jpg',
  electronics: 'https://i.pinimg.com/736x/2a/f9/0b/2af90bbded939670905d9dcb707f499d.jpg',
  clothing:    'https://i.pinimg.com/1200x/53/55/cf/5355cf7fa5d2746744e5e7a05c217b84.jpg',
  grocery:     'https://i.pinimg.com/736x/9e/bf/44/9ebf448ab105147e0f12ee824d45b1a4.jpg',
  other:       'https://i.pinimg.com/736x/7f/44/9a/7f449aca8f4ac3be82875710c4f24c15.jpg',
};

const Dashboard = () => {
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId') || 'current-user';

  const { data: userData }       = useApiData(deliveryService.getDeliveryHistory, []);
  const { data: categoriesData } = useApiData(categoryService.getAllCategories, []);
  if (categoriesData) console.log('Categories RAW:', JSON.stringify(categoriesData, null, 2));
  const { data: statsData }      = useApiData(() => statsService.getUserStats(userId), [userId]);
  const { data: unreadCountData } = useApiPolling(() => notificationService.getUnreadCount(userId), 15000, [userId]);

  const [userName]  = useState(localStorage.getItem('userName') || 'User');
  const [userAvatar] = useState(localStorage.getItem('userEmail') || 'user@delivra.com');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userData || categoriesData || statsData) setLoading(false);
  }, [userData, categoriesData, statsData]);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 5000);
    return () => clearTimeout(t);
  }, []);

  const notificationCount = unreadCountData?.count || 0;
  const activeOrders    = statsData?.activeOrders || statsData?.active_orders || 0;
  const completedOrders = statsData?.completedOrders || statsData?.completed_orders || 0;

  const getCategoryIcon = (c) => ({ food:'🍕', documents:'📄', electronics:'📱', clothing:'👕', other:'📦', groceries:'🛒' }[c] || '📦');
  const getCategoryName = (c) => ({ food:'Food', documents:'Documents', electronics:'Electronics', clothing:'Clothing', other:'Other', groceries:'Groceries' }[c] || c);
  const getStatusLabel  = (s) => ({ pending:'Pending', accepted:'Accepted', picked_up:'Picked Up', on_the_way:'On the Way', delivered:'Delivered', cancelled:'Cancelled' }[s] || s);
  const getStatusColors = (s) => ({ pending:['#FEF3C7','#D97706'], accepted:['#DBEAFE','#2563EB'], picked_up:['#F3E8FF','#7C3AED'], on_the_way:['#FFEDD5','#EA580C'], delivered:['#D1FAE5','#059669'], cancelled:['#FEE2E2','#DC2626'] }[s] || ['#F1F5F9','#64748B']);
  const formatDate      = (d) => d ? new Date(d).toLocaleDateString('en-US', { month:'short', day:'numeric' }) : '—';
  const getOrderImage   = (cat) => recentOrderImages[cat?.toLowerCase()] || recentOrderImages.other;

  const deliveriesList = userData?.deliveries || [];
  const recentOrders   = Array.isArray(deliveriesList)
    ? [...deliveriesList]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3)
        .map(o => {
          const catName = o.category?.displayName || o.category?.name || o.categoryName || 'other';
          return {
            id: o.id,
            icon: getCategoryIcon(catName),
            title: catName,
            driver: o.driverName || o.driver?.fullName || 'No driver',
            statusLabel: getStatusLabel(o.status),
            statusColors: getStatusColors(o.status),
            price: `${o.totalPrice || 0} DA`,
            time: formatDate(o.createdAt),
          };
        })
    : [];

  const getCategoryImage = (cat) => {
    if (cat.image) return cat.image;
    if (cat.image_url) return cat.image_url;
    if (cat.icon) return cat.icon;
    const images = {
      food: recentOrderImages.food,
      documents: recentOrderImages.documents,
      electronics: recentOrderImages.electronics,
      clothing: recentOrderImages.clothing,
      grocery: recentOrderImages.grocery,
      other: recentOrderImages.other,
    };
    const key = String(cat.name || '').toLowerCase();
    return images[key] || recentOrderImages.other;
  };

  const popularCategories = Array.isArray(categoriesData) ? categoriesData : (categoriesData?.categories || [
    { id:1, name:'Food',   icon:<FaUtensils size={20}/>,      image:recentOrderImages.food,        color:'#FF6B35', bgColor:'rgba(255,107,53,0.1)',  count:342 },
    { id:2, name:'Clothing',    icon:<FaTshirt size={20}/>,        image:recentOrderImages.clothing,    color:'#E91E63', bgColor:'rgba(233,30,99,0.1)',   count:189 },
    { id:3, name:'Grocery',     icon:<FaShoppingBasket size={20}/>,image:recentOrderImages.grocery,     color:'#4CAF50', bgColor:'rgba(76,175,80,0.1)',   count:267 },
    { id:4, name:'Electronics', icon:<FaLaptop size={20}/>,        image:recentOrderImages.electronics, color:'#00BCD4', bgColor:'rgba(0,188,212,0.1)',   count:156 },
    { id:5, name:'Documents',    icon:<FaFileAlt size={20}/>,       image:recentOrderImages.documents,   color:'#2196F3', bgColor:'rgba(33,150,243,0.1)',  count:134 },
    { id:6, name:'Others',       icon:<FaBoxOpen size={20}/>,       image:recentOrderImages.other,       color:'#795548', bgColor:'rgba(121,85,72,0.1)',   count:98  },
  ]);

  if (loading) {
    return (
      <ClientLayout notificationCount={notificationCount}>
        <div>
          <Skeleton height={72} borderRadius={14} style={{ marginBottom: 24 }} />
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:24 }}>
            <Skeleton height={96} borderRadius={14} />
            <Skeleton height={96} borderRadius={14} />
          </div>
          <Skeleton height={200} borderRadius={14} style={{ marginBottom:24 }} />
          <Skeleton height={280} borderRadius={14} />
        </div>
      </ClientLayout>
    );
  }

  return (
    <ClientLayout notificationCount={notificationCount}>
      <div>

        {/* Welcome banner */}
        <motion.div
          initial={{ opacity:0, y:-12 }}
          animate={{ opacity:1, y:0 }}
          transition={{ duration:0.3 }}
          className="dash-welcome"
          style={{ marginBottom: 24 }}
        >
          <div className="dash-welcome-text">
            <h1 className="dash-welcome-title">Hello, {userName} 👋</h1>
            <p className="dash-welcome-sub">Ready to send a package?</p>
          </div>
          <div className="dash-welcome-actions">
            <Avatar
              name={userName}
              size="44"
              round
              color="#FF6B35"
              style={{ cursor:'pointer', border:'2px solid #FF6B35', boxShadow:'0 4px 12px rgba(255,107,53,0.2)' }}
              onClick={() => navigate('/client/profile')}
            />
          </div>
        </motion.div>

        {/* CTA button */}
        <motion.button
          initial={{ opacity:0, scale:0.97 }}
          animate={{ opacity:1, scale:1 }}
          transition={{ duration:0.25, delay:0.05 }}
          whileHover={{ scale:1.01 }}
          whileTap={{ scale:0.98 }}
          onClick={() => navigate('/client/create-delivery')}
          className="dash-btn dash-btn-primary"
          style={{ width:'100%', justifyContent:'center', padding:'16px', borderRadius:14, fontSize:15, marginBottom:24, letterSpacing:'-0.1px' }}
        >
          <FaPlus size={16} />
          Create a new delivery
        </motion.button>

        {/* Stats */}
        <div className="dash-stats" style={{ gridTemplateColumns:'1fr 1fr', marginBottom:24 }}>
          {[
            { icon:<FaBox size={22} color="#FF6B35"/>,       bg:'rgba(255,107,53,0.1)',  val:activeOrders,    lbl:'Active Orders',   color:'#FF6B35', trend:'↑ 12%' },
            { icon:<FaCheckCircle size={22} color="#22C55E"/>, bg:'rgba(34,197,94,0.1)', val:completedOrders, lbl:'Delivered Orders',   color:'#22C55E', trend:'↑ 8%' },
          ].map((s, i) => (
            <motion.div
              key={s.lbl}
              className="dash-stat"
              initial={{ opacity:0, y:12 }}
              animate={{ opacity:1, y:0 }}
              transition={{ delay:0.08 + i*0.06 }}
              style={{ animationDelay:`${0.08+i*0.06}s` }}
            >
              <div className="dash-stat-icon" style={{ background:s.bg }}>{s.icon}</div>
              <div className="dash-stat-body">
                <h3 className="dash-stat-val" style={{ color:s.color }}>{s.val}</h3>
                <p className="dash-stat-lbl">{s.lbl}</p>
                <span className="dash-stat-trend up">{s.trend}</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Popular Categories */}
        <motion.div
          className="dash-card"
          initial={{ opacity:0, y:12 }}
          animate={{ opacity:1, y:0 }}
          transition={{ delay:0.16 }}
          style={{ marginBottom:20 }}
        >
          <div className="dash-card-hd">
            <h3 className="dash-card-title">
              <span className="dash-card-title-dot" />
              Popular Categories
            </h3>
            <button className="dash-view-all" onClick={() => navigate('/client/create-delivery')}>
              View all →
            </button>
          </div>
          <div className="dash-categories">
            {popularCategories.map((cat, idx) => (
              <motion.div
                key={cat.id}
                className="dash-category-card"
                style={{ backgroundColor: cat.bgColor }}
                initial={{ opacity:0, y:8 }}
                animate={{ opacity:1, y:0 }}
                transition={{ delay:0.2 + idx*0.05 }}
                whileHover={{ y:-2 }}
                onClick={() => navigate('/client/create-delivery')}
              >
                <img src={getCategoryImage(cat)} alt={cat.displayName || cat.name} className="dash-cat-img" loading="lazy" onError={(e) => { e.target.src = recentOrderImages.other; }} />
                <div>
                  <p className="dash-cat-name">{cat.displayName || cat.name}</p>
                  <p className="dash-cat-count">{cat._count?.deliveries || cat.count || 0} orders</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Recent Orders */}
        <motion.div
          className="dash-card"
          initial={{ opacity:0, y:12 }}
          animate={{ opacity:1, y:0 }}
          transition={{ delay:0.22 }}
        >
          <div className="dash-card-hd">
            <h3 className="dash-card-title">
              <span className="dash-card-title-dot" />
              Recent Orders
            </h3>
            <button className="dash-view-all" onClick={() => navigate('/client/my-orders')}>
              View all →
            </button>
          </div>

          {recentOrders.length === 0 ? (
            <div className="dash-empty">
              <FaBox size={32} color="#CBD5E1" />
              <p className="dash-empty-title">No orders</p>
              <p className="dash-empty-sub">Create your first delivery to get started</p>
              <button
                className="dash-btn dash-btn-primary"
                style={{ marginTop:8, padding:'9px 18px', fontSize:13 }}
                onClick={() => navigate('/client/create-delivery')}
              >
                <FaPlus size={12} /> Create Order
              </button>
            </div>
          ) : (
            recentOrders.map((order, idx) => {
              const [bgColor, textColor] = order.statusColors;
              return (
                <motion.div
                  key={order.id}
                  className="dash-order-row"
                  initial={{ opacity:0, x:-8 }}
                  animate={{ opacity:1, x:0 }}
                  transition={{ delay:0.28 + idx*0.06 }}
                  onClick={() => navigate(`/client/tracking/${order.id}`)}
                >
                  <img
                    src={getOrderImage(order.title?.toLowerCase())}
                    alt={order.title}
                    className="dash-order-thumb"
                  />
                  <div className="dash-order-info">
                    <p className="dash-order-name">{order.title}</p>
                    <p className="dash-order-meta">
                      <FaTruck size={10} />
                      {order.driver} · {order.time}
                    </p>
                  </div>
                  <div className="dash-order-right">
                    <p className="dash-order-price">{order.price}</p>
                    <span
                      className="dash-badge"
                      style={{ background:bgColor, color:textColor, fontSize:10 }}
                    >
                      {order.statusLabel}
                    </span>
                  </div>
                </motion.div>
              );
            })
          )}
        </motion.div>

      </div>
    </ClientLayout>
  );
};

export default Dashboard;