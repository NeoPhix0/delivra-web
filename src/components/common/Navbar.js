import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaHome, FaClipboardList, FaUser, FaBell, FaSignOutAlt, 
  FaBars, FaTimes
} from 'react-icons/fa';
import Avatar from 'react-avatar';

const Navbar = ({ userName, userAvatar, onLogout, onProfile, onNotifications, notificationCount }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const menuItems = [
    { icon: <FaHome size={18} />, label: 'Dashboard', path: '/client' },
    { icon: <FaClipboardList size={18} />, label: 'My Orders', path: '/client/my-orders' },
    { icon: <FaUser size={18} />, label: 'Profile', path: '/client/profile' },
  ];

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.3 }}
      style={styles.navbar}
    >
      <div style={styles.container}>
        {/* Logo */}
        <div style={styles.logo}>
          <img src="/logo.svg" alt="Delivra" style={{ height: '28px', width: 'auto' }} />
          <span style={styles.logoText}>Delivra</span>
        </div>

        {/* Desktop Navigation */}
        <div style={styles.desktopNav}>
          {menuItems.map((item, index) => (
            <motion.button
              key={index}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={styles.navItem}
              onClick={() => window.location.href = item.path}
            >
              {item.icon}
              <span style={styles.navLabel}>{item.label}</span>
            </motion.button>
          ))}
        </div>

        {/* Right Actions */}
        <div style={styles.rightActions}>
          {/* Notifications */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onNotifications}
            style={styles.notificationBtn}
          >
            <FaBell size={18} color="#FF6B35" />
            {notificationCount > 0 && (
              <span style={styles.badge}>{notificationCount}</span>
            )}
          </motion.button>

          {/* User Avatar */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onProfile}
            style={styles.avatarWrapper}
          >
            <Avatar 
              name={userName} 
              size="40" 
              round={true} 
              color="#FF6B35" 
            />
          </motion.div>

          {/* Mobile Menu Toggle */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleMenu}
            style={styles.menuToggle}
          >
            {isMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
          </motion.button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            style={styles.mobileMenu}
          >
            <div style={styles.mobileMenuContent}>
              {menuItems.map((item, index) => (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.02, x: 5 }}
                  whileTap={{ scale: 0.98 }}
                  style={styles.mobileNavItem}
                  onClick={() => {
                    window.location.href = item.path;
                    setIsMenuOpen(false);
                  }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </motion.button>
              ))}
              
              <motion.button
                whileHover={{ scale: 1.02, x: 5 }}
                whileTap={{ scale: 0.98 }}
                style={styles.logoutBtn}
                onClick={onLogout}
              >
                <FaSignOutAlt size={18} />
                <span>Logout</span>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

const styles = {
  navbar: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    borderBottom: '1px solid rgba(255, 107, 53, 0.1)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    boxShadow: '0 2px 20px rgba(0, 0, 0, 0.05)',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '12px 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
  },
  logoText: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1A1A2E',
    letterSpacing: '1px',
  },
  desktopNav: {
    display: 'none',
    gap: '8px',
    '@media (min-width: 768px)': {
      display: 'flex',
    },
  },
  navItem: {
    background: 'none',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '25px',
    color: '#666666',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    transition: 'all 0.3s',
    fontSize: '14px',
    fontWeight: '500',
  },
  navLabel: {
    fontSize: '14px',
    fontWeight: '500',
  },
  rightActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  notificationBtn: {
    position: 'relative',
    background: '#FFFFFF',
    border: '1px solid rgba(255, 107, 53, 0.2)',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
    transition: 'all 0.3s',
  },
  badge: {
    position: 'absolute',
    top: '-4px',
    right: '-4px',
    background: '#FF6B35',
    color: '#FFFFFF',
    borderRadius: '50%',
    width: '16px',
    height: '16px',
    fontSize: '9px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
  },
  avatarWrapper: {
    cursor: 'pointer',
    border: '2px solid #FF6B35',
    borderRadius: '50%',
    padding: '2px',
    transition: 'all 0.3s',
  },
  menuToggle: {
    background: 'none',
    border: 'none',
    color: '#1A1A2E',
    cursor: 'pointer',
    padding: '8px',
    borderRadius: '8px',
    display: 'block',
    '@media (min-width: 768px)': {
      display: 'none',
    },
  },
  mobileMenu: {
    background: 'rgba(255, 255, 255, 0.98)',
    backdropFilter: 'blur(10px)',
    borderBottom: '1px solid rgba(255, 107, 53, 0.1)',
    overflow: 'hidden',
  },
  mobileMenuContent: {
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  mobileNavItem: {
    background: 'none',
    border: 'none',
    padding: '12px 16px',
    borderRadius: '12px',
    color: '#1A1A2E',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    fontSize: '16px',
    fontWeight: '500',
    transition: 'all 0.3s',
    textAlign: 'left',
    width: '100%',
  },
  logoutBtn: {
    background: 'rgba(255, 107, 53, 0.1)',
    border: 'none',
    padding: '12px 16px',
    borderRadius: '12px',
    color: '#FF6B35',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    fontSize: '16px',
    fontWeight: '600',
    transition: 'all 0.3s',
    textAlign: 'left',
    width: '100%',
    marginTop: '8px',
  },
};

export default Navbar;