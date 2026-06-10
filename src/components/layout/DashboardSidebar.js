/**
 * DashboardSidebar — Sidebar navigation for dashboard pages
 */

import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaSignOutAlt } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { ROLE_LABEL } from '../../navigation';

const DashboardSidebar = ({ items = [], role, isOpen, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleLabel = ROLE_LABEL[role] || 'User';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="dash-sidebar-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />
      )}
      <aside className={`dash-sidebar ${isOpen ? 'dash-sidebar--open' : ''}`}>
        <div className="dash-sidebar-header">
          <span className="dash-sidebar-role">{roleLabel}</span>
          <button className="dash-sidebar-close" onClick={onClose} aria-label="Close">
            <FaTimes size={16} />
          </button>
        </div>

        <nav className="dash-sidebar-nav">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                className={`dash-nav-item ${isActive ? 'dash-nav-item--active' : ''}`}
                onClick={() => { navigate(item.path); onClose(); }}
              >
                <span className="dash-nav-icon"><Icon size={14} /></span>
                <span className="dash-nav-label">{item.label}</span>
                {item.badgeKey && (
                  <span className="dash-nav-badge" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="dash-sidebar-footer">
          <button
            className="dash-nav-item dash-nav-item--logout"
            onClick={handleLogout}
            data-tooltip="Logout"
            aria-label="Logout"
          >
            <span className="dash-nav-icon"><FaSignOutAlt size={14} /></span>
            <span className="dash-logout-label">Logout</span>
          </button>
        </div>
      </aside>
    </AnimatePresence>
  );
};

export default DashboardSidebar;