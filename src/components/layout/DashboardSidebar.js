import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaSignOutAlt, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import logoSrc from '../../logo.svg';
import { NAV, ROLE_LABEL, ROLE_HOME } from '../../navigation';
import '../../styles/dashboard.css';

/**
 * Indique si un item de sidebar doit être marqué actif pour la pathname actuelle.
 * Gère les routes imbriquées (ex: /client/orders/123 active "Mes commandes").
 */
const isItemActive = (itemPath, currentPath) => {
  if (currentPath === itemPath) return true;
  if (currentPath.startsWith(itemPath + '/')) return true;
  return false;
};

const DashboardSidebar = ({
  collapsed, onToggleCollapse, mobileOpen, onCloseMobile,
  badges = {}, // ex: { orders: 3, notifications: 5, requests: 2 }
}) => {
  const location = useLocation();
  const navigate  = useNavigate();
  const { role, user, logout } = useAuth();

  const items = NAV[role] || [];
  const userName = user?.full_name || localStorage.getItem('userName') || 'Utilisateur';
  const initial = userName.charAt(0).toUpperCase();

  const go = (path) => {
    navigate(path);
    if (onCloseMobile) onCloseMobile();
  };

  const handleHome = () => {
    navigate(ROLE_HOME[role] || '/welcome');
    if (onCloseMobile) onCloseMobile();
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside
      className={[
        'dash-sidebar',
        collapsed ? 'collapsed' : '',
        mobileOpen ? 'mobile-open' : '',
      ].filter(Boolean).join(' ')}
    >
      {/* Brand row — cliquable vers le dashboard du rôle */}
      <div
        className="dash-sidebar-brand"
        onClick={handleHome}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleHome()}
        style={{ cursor: 'pointer' }}
        title="Aller au tableau de bord"
        aria-label="Aller au tableau de bord"
      >
        <div className="dash-sidebar-logo">
          <img src={logoSrc} alt="Delivra" style={{ height: '24px', width: 'auto' }} />
        </div>
        <button
          className="dash-collapse-btn"
          onClick={(e) => { e.stopPropagation(); onToggleCollapse(); }}
          title={collapsed ? 'Agrandir' : 'Réduire'}
          aria-label={collapsed ? 'Agrandir la sidebar' : 'Réduire la sidebar'}
        >
          {collapsed ? <FaChevronRight size={10} /> : <FaChevronLeft size={10} />}
        </button>
      </div>

      {/* Nav */}
      <nav className="dash-sidebar-nav">
        <div className="dash-nav-section-label">Menu</div>
        {items.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item.path, location.pathname);
          const badgeCount = item.badgeKey ? badges[item.badgeKey] : 0;
          return (
            <button
              key={item.path}
              className={`dash-nav-item${active ? ' active' : ''}`}
              onClick={() => go(item.path)}
              data-tooltip={item.label}
              aria-label={item.label}
            >
              <span className="dash-nav-icon">
                <Icon size={15} />
              </span>
              <span className="dash-nav-label">{item.label}</span>
              {badgeCount > 0 && (
                <span className="dash-nav-badge">{badgeCount > 99 ? '99+' : badgeCount}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="dash-sidebar-sep" />

      {/* Footer */}
      <div className="dash-sidebar-footer">
        <div className="dash-sidebar-user">
          <div className="dash-user-chip">{initial}</div>
          <div className="dash-user-meta">
            <div className="dash-user-name">{userName}</div>
            <div className="dash-user-role">{ROLE_LABEL[role] || role}</div>
          </div>
        </div>
        <button
          className="dash-logout-btn"
          onClick={handleLogout}
          data-tooltip="Déconnexion"
          aria-label="Déconnexion"
        >
          <span className="dash-nav-icon"><FaSignOutAlt size={14} /></span>
          <span className="dash-logout-label">Déconnexion</span>
        </button>
      </div>

      {/* Style inline pour badge sidebar */}
      <style>{`
        .dash-nav-item { position: relative; }
        .dash-nav-badge {
          margin-left: auto;
          min-width: 20px;
          height: 20px;
          padding: 0 6px;
          border-radius: 10px;
          background: #FF6B35;
          color: #fff;
          font-size: 10px;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          animation: dash-pulse 2s infinite;
        }
        @keyframes dash-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(255,107,53,0.5); }
          50% { box-shadow: 0 0 0 6px rgba(255,107,53,0); }
        }
        .dash-sidebar.collapsed .dash-nav-badge {
          position: absolute;
          top: 6px;
          right: 6px;
          margin-left: 0;
        }
      `}</style>
    </aside>
  );
};

export default DashboardSidebar;