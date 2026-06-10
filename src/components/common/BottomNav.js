import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaHome, FaClipboardList, FaUser, FaPlus, FaBell } from 'react-icons/fa';
import { NAV, ROLE_HOME } from '../../navigation';

/**
 * BottomNav — Navigation mobile inférieure.
 * S'adapte automatiquement au rôle de l'utilisateur via navigation.js.
 * Affiché uniquement sur mobile (< 768px).
 */
const BottomNav = ({ notificationCount = 0 }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Hide on desktop
  if (!isMobile) return null;

  // Déterminer le rôle à partir du chemin actuel
  const getRole = () => {
    const path = location.pathname;
    if (path.startsWith('/admin')) return 'admin';
    if (path.startsWith('/driver')) return 'driver';
    if (path.startsWith('/client')) return 'client';
    return null;
  };

  const role = getRole();
  if (!role) return null;

  // Icônes spéciales pour les items mobiles
  const SPECIAL_ICONS = {
    '/client/create-delivery': FaPlus,
    '/driver/requests': FaBell,
  };

  // Construire les items depuis navigation.js
  const navItems = (NAV[role] || []).map((item) => {
    const SpecialIcon = SPECIAL_ICONS[item.path];
    return {
      icon: SpecialIcon ? <SpecialIcon size={20} /> : null,
      label: item.label,
      path: item.path,
      active: location.pathname === item.path || location.pathname.startsWith(item.path + '/'),
      special: !!SpecialIcon,
      hasBadge: !!item.badgeKey,
      FaIcon: !SpecialIcon ? item.icon : null,
    };
  });

  const handleNavClick = (path) => {
    navigate(path);
  };

  // Rendu de l'icône (soit le composant spécial, soit l'icône Fa* du NAV)
  const renderIcon = (item, isActive) => {
    if (item.icon) {
      // item.icon est un React element (FaPlus ou FaBell)
      return item.icon;
    }
    if (item.FaIcon) {
      const IconComp = item.FaIcon;
      return <IconComp size={20} />;
    }
    return null;
  };

  return (
    <motion.nav
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.3, type: 'spring' }}
      style={styles.bottomNav}
    >
      <div style={styles.container}>
        {navItems.map((item, index) => (
          <motion.button
            key={index}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleNavClick(item.path)}
            style={{
              ...styles.navItem,
              ...(item.active ? styles.navItemActive : {}),
              ...(item.special ? styles.createBtn : {}),
            }}
          >
            {item.special && (
              <div style={styles.createBtnBg} />
            )}
            <span style={styles.navIcon}>
              {renderIcon(item, item.active)}
            </span>
            <span style={styles.navLabel}>
              {item.label}
            </span>
            {item.hasBadge && notificationCount > 0 && (
              <span style={styles.notificationBadge}>
                {notificationCount > 99 ? '99+' : notificationCount}
              </span>
            )}
          </motion.button>
        ))}
      </div>
    </motion.nav>
  );
};

const styles = {
  bottomNav: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    background: 'rgba(255, 255, 255, 0.98)',
    backdropFilter: 'blur(20px)',
    borderTop: '1px solid rgba(255, 107, 53, 0.1)',
    boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.08)',
    zIndex: 1000,
  },
  container: {
    display: 'flex',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: '8px 12px',
    maxWidth: '600px',
    margin: '0 auto',
  },
  navItem: {
    background: 'none',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '20px',
    color: '#999999',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    transition: 'all 0.3s ease',
    position: 'relative',
    minWidth: '60px',
  },
  navItemActive: {
    background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
    color: '#FFFFFF',
    boxShadow: '0 4px 12px rgba(255, 107, 53, 0.3)',
  },
  createBtn: {
    padding: '12px',
    borderRadius: '50%',
    width: '56px',
    height: '56px',
    position: 'relative',
    overflow: 'hidden',
  },
  createBtnBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
    borderRadius: '50%',
    zIndex: -1,
  },
  navIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabel: {
    fontSize: '11px',
    fontWeight: '500',
    textAlign: 'center',
  },
  notificationBadge: {
    position: 'absolute',
    top: '4px',
    right: '8px',
    background: '#FF4444',
    color: '#FFFFFF',
    borderRadius: '50%',
    width: '16px',
    height: '16px',
    fontSize: '9px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    border: '2px solid white',
  },
};

export default BottomNav;