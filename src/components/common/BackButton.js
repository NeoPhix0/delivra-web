import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import { getContextualBackPath, ROLE_HOME } from '../../navigation';
import '../../styles/animations.css';

const detectRoleFromPath = (pathname) => {
  if (pathname.startsWith('/admin')) return 'admin';
  if (pathname.startsWith('/driver')) return 'driver';
  if (pathname.startsWith('/client')) return 'client';
  return null;
};

const BackButton = ({ fallback, label = 'Back', className = '' }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    const pathname = location.pathname;
    const backPath = getContextualBackPath(pathname);
    if (backPath) {
      navigate(backPath);
      return;
    }
    const role = detectRoleFromPath(pathname);
    const homePath = role ? ROLE_HOME[role] : (fallback || '/welcome');
    navigate(homePath);
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className={`back-btn fade-in ${className}`}
      aria-label={label}
    >
      <FaArrowLeft size={16} />
      <span className="back-btn-label">{label}</span>
      <style>{`
        .back-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 16px;
          background: white;
          border: 1px solid #E5E5E5;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 600;
          color: #4D4D62;
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
          transition: background 0.2s, color 0.2s, border-color 0.2s, transform 0.2s;
          font-family: inherit;
        }
        .back-btn:hover {
          color: #FF6B35;
          border-color: rgba(255,107,53,0.4);
          background: rgba(255,107,53,0.04);
          transform: translateX(-2px);
        }
        .back-btn-label { font-weight: 600; }
      `}</style>
    </button>
  );
};

export default BackButton;