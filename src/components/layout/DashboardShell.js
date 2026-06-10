/**
 * DashboardShell — Main layout shell for all dashboard pages
 */

import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaBell, FaSync } from 'react-icons/fa';
import DashboardSidebar from './DashboardSidebar';
import { SIDEBAR_NAV, getRouteMeta, ROLE_LABEL } from '../../navigation';
import useDocumentTitle from '../../hooks/useDocumentTitle';

const detectRole = (pathname) => {
  if (pathname.startsWith('/admin')) return 'admin';
  if (pathname.startsWith('/driver')) return 'driver';
  if (pathname.startsWith('/client')) return 'client';
  return null;
};

const DashboardShell = ({ children, notificationCount = 0, onRefresh }) => {
  const location = useLocation();
  const role = detectRole(location.pathname);
  const navItems = role ? SIDEBAR_NAV[role] || [] : [];

  const meta = getRouteMeta(location.pathname);
  const title = meta?.title || 'Dashboard';
  const section = ROLE_LABEL[role] || '';

  useDocumentTitle(title, section);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="dash-shell">
      <DashboardSidebar
        items={navItems}
        role={role}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="dash-main">
        <header className="dash-topbar">
          <button
            className="dash-hamburger"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle menu"
          >
            <span /><span /><span />
          </button>

          <div className="dash-topbar-right">
            {onRefresh && (
              <button className="dash-topbar-icon-btn" onClick={onRefresh} aria-label="Refresh">
                <FaSync size={13} />
              </button>
            )}
            <div className="dash-topbar-notif" onClick={() => {}} aria-label="Notifications">
              <FaBell size={16} />
              {notificationCount > 0 && (
                <span className="dash-topbar-badge">
                  {notificationCount > 99 ? '99+' : notificationCount}
                </span>
              )}
            </div>
          </div>
        </header>

        <div className="dash-content">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default DashboardShell;