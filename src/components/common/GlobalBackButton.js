/**
 * GlobalBackButton — Bouton retour unique pour toute l'application dashboard.
 *
 * Logique :
 *   - Détecte la route actuelle via useLocation
 *   - Cherche un parentPath dans ROUTE_META
 *   - Si trouvé → navigate(parentPath)
 *   - Sinon → navigate(ROLE_HOME correspondant au rôle détecté dans le path)
 *
 * INTERDICTION : n'utilise JAMAIS navigate(-1)
 */
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import { getContextualBackPath, ROLE_HOME } from '../../navigation';

/**
 * Détecte le rôle à partir du pathname.
 * Ex: /admin/users → admin, /client/profile → client, /driver/stats → driver
 */
const detectRoleFromPath = (pathname) => {
  if (pathname.startsWith('/admin')) return 'admin';
  if (pathname.startsWith('/driver')) return 'driver';
  if (pathname.startsWith('/client')) return 'client';
  return null;
};

const GlobalBackButton = ({ label = 'Retour' }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    const pathname = location.pathname;

    // 1. Chercher un parentPath dans ROUTE_META (pages contextuelles)
    const backPath = getContextualBackPath(pathname);
    if (backPath) {
      navigate(backPath);
      return;
    }

    // 2. Sinon, naviguer vers le ROLE_HOME correspondant
    const role = detectRoleFromPath(pathname);
    const homePath = role ? ROLE_HOME[role] : '/welcome';
    navigate(homePath);
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className="global-back-btn"
      aria-label={label}
    >
      <FaArrowLeft size={16} />
      <span className="global-back-btn-label">{label}</span>
      <style>{`
        .global-back-btn {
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
        .global-back-btn:hover {
          color: #FF6B35;
          border-color: rgba(255,107,53,0.4);
          background: rgba(255,107,53,0.04);
          transform: translateX(-2px);
        }
        .global-back-btn-label { font-weight: 600; }
      `}</style>
    </button>
  );
};

export default GlobalBackButton;