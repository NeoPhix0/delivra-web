import React, { useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import DashboardSidebar from './DashboardSidebar';
import { FaBars, FaBell, FaSync, FaHome } from 'react-icons/fa';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { useNotifications } from '../../hooks/useNotifications';
import { ROLE_LABEL, ROLE_HOME, NAV, resolveRouteMeta, buildBreadcrumbs } from '../../navigation';
import '../../styles/dashboard.css';

const DashboardShell = ({ children, notificationCount: propNotificationCount = 0, onRefresh }) => {
  const location = useLocation();
  const navigate  = useNavigate();
  const { role, user }  = useAuth();
  const { unreadCount } = useNotifications(user);
  const notificationCount = unreadCount || propNotificationCount;

  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem('sb-collapsed') === 'true'; } catch { return false; }
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  // Résolution du titre, de la section, des breadcrumbs et de l'icône active
  const { title, section, breadcrumbs, PageIcon } = useMemo(() => {
    const path = location.pathname;
    const meta = resolveRouteMeta(path);
    const navItem = (NAV[role] || []).find(
      (item) => path === item.path || path.startsWith(item.path + '/')
    );
    if (meta) {
      return {
        title: meta.title,
        section: meta.section,
        breadcrumbs: buildBreadcrumbs(path, role),
        PageIcon: navItem?.icon || null,
      };
    }
    return {
      title: 'Tableau de bord',
      section: ROLE_LABEL[role] || '',
      breadcrumbs: [{ label: 'Dashboard', path: ROLE_HOME[role] || '/welcome' }],
      PageIcon: navItem?.icon || null,
    };
  }, [location.pathname, role]);

  // Mise à jour du document.title
  useDocumentTitle(title, section);

  const handleHomeClick = () => {
    navigate(ROLE_HOME[role] || '/welcome');
  };

  const handleNotificationClick = () => {
    if (role === 'client') navigate('/client/notifications');
    else if (role === 'driver') navigate('/driver/requests');
    else if (role === 'admin') navigate('/admin/notifications');
  };

  return (
    <div className="dash-shell">
      {/* Mobile overlay */}
      <div
        className={`dash-overlay${mobileOpen ? ' show' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      {/* Sidebar */}
      <DashboardSidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => {
          const next = !c;
          try { localStorage.setItem('sb-collapsed', next); } catch {}
          return next;
        })}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      {/* Main */}
      <div className="dash-main">
        {/* Topbar */}
        <header className="dash-topbar">
          <div className="dash-topbar-left">
            <button
              className="dash-topbar-hamburger"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Ouvrir le menu"
            >
              <FaBars size={18} />
            </button>
            <nav className="dash-topbar-breadcrumb" aria-label="Fil d'Ariane">
              <button
                type="button"
                onClick={handleHomeClick}
                className="dash-breadcrumb-home"
                aria-label="Aller au tableau de bord"
              >
                <FaHome size={12} />
              </button>
              <span className="dash-topbar-sep">›</span>
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={idx}>
                  {crumb.path ? (
                    <button
                      type="button"
                      onClick={() => navigate(crumb.path)}
                      className="dash-breadcrumb-link"
                    >
                      {crumb.label}
                    </button>
                  ) : (
                    <span className="dash-topbar-title">
                      {PageIcon && idx === breadcrumbs.length - 1 && (
                        <span className="dash-topbar-page-icon">
                          <PageIcon size={11} />
                        </span>
                      )}
                      {crumb.label}
                    </span>
                  )}
                  {idx < breadcrumbs.length - 1 && (
                    <span className="dash-topbar-sep">›</span>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="dash-topbar-right">
            {onRefresh && (
              <button className="dash-topbar-icon-btn" onClick={onRefresh} aria-label="Actualiser">
                <FaSync size={13} />
              </button>
            )}
            <button
              className="dash-topbar-icon-btn"
              onClick={handleNotificationClick}
              aria-label="Notifications"
            >
              <FaBell size={15} />
              {notificationCount > 0 && (
                <span className="dash-topbar-notif">
                  {notificationCount > 99 ? '99+' : notificationCount}
                </span>
              )}
            </button>
            <span className="dash-topbar-role-badge">{ROLE_LABEL[role] || role}</span>
          </div>
        </header>

        {/* Content */}
        <main className="dash-page">
          {children}
        </main>
      </div>

      {/* Styles inline pour breadcrumb + responsive */}
      <style>{`
        .dash-breadcrumb-home {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 24px; height: 24px;
          border-radius: 6px;
          background: transparent;
          border: none;
          color: var(--db-muted, #64748B);
          cursor: pointer;
          transition: background 0.15s, color 0.15s;
        }
        .dash-breadcrumb-home:hover {
          background: rgba(255,107,53,0.1);
          color: #FF6B35;
        }
        .dash-breadcrumb-link {
          background: none;
          border: none;
          font-size: 11px;
          font-weight: 500;
          color: var(--db-muted, #64748B);
          cursor: pointer;
          padding: 2px 4px;
          border-radius: 4px;
          font-family: inherit;
          transition: color 0.15s, background 0.15s;
        }
        .dash-breadcrumb-link:hover {
          color: #FF6B35;
          background: rgba(255,107,53,0.08);
        }
      `}</style>
    </div>
  );
};

export default DashboardShell;