import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  FaChevronDown, FaChevronUp, FaMotorcycle,
  FaSignInAlt, FaUserPlus, FaSignOutAlt,
  FaHome, FaTimes, FaStar, FaNewspaper, FaEnvelope
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import Avatar from 'react-avatar';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { userService } from '../../services/api';
import { SIDEBAR_NAV as NAV, ROLE_HOME } from '../../navigation';
import '../../pages/public/Welcome.css';

/**
 * Construit la navigation rôle pour le SiteHeader public.
 * Convertit les items NAV (format sidebar) en format header
 * avec des labels anglais et des icônes React elements.
 */
const buildRoleNav = (role) => {
  if (!role || !NAV[role]) return [];
  const items = NAV[role] || [];
  return items.map((item) => {
    const IconComp = item.icon;
    return {
      label: item.label,
      to: item.path,
      icon: <IconComp size={14} />,
    };
  });
};

const SiteHeader = () => {
  const location  = useLocation();
  const navigate  = useNavigate();
  const { isAuthenticated, userRole, userName, userEmail, logout } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();

  const [isRoleNavOpen, setIsRoleNavOpen] = useState(false);
  const [profilePicture, setProfilePicture] = useState(null);
  const [avatarError, setAvatarError] = useState(false);

  /* Fetch profile picture once on login */
  useEffect(() => {
    if (!isAuthenticated) {
      setProfilePicture(null);
      setAvatarError(false);
      return;
    }
    userService.getProfile()
      .then((res) => {
        const user = res.user || res;
        if (user.profile_picture) {
          setProfilePicture(user.profile_picture);
          setAvatarError(false);
        }
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const publicLinks = [
    { labelKey: 'nav_home',    to: '/welcome',  icon: <FaHome size={13} /> },
    { labelKey: 'nav_blog',    to: '/blog',     icon: <FaNewspaper size={13} /> },
    { labelKey: 'nav_reviews', to: '/reviews',  icon: <FaStar size={13} /> },
    { labelKey: 'nav_contact', to: '/contact',  icon: <FaEnvelope size={13} /> },
  ];

  const roleNavItems = buildRoleNav(userRole);

  const handleNavigate = (to) => {
    setIsRoleNavOpen(false);
    navigate(to);
  };

  const handleAvatarClick = () => {
    setIsRoleNavOpen(false);
    navigate(ROLE_HOME[userRole] || '/welcome');
  };

  const handleLogout = () => {
    logout();
    setIsRoleNavOpen(false);
    setProfilePicture(null);
    navigate('/welcome');
  };

  const isActive = (to) => location.pathname === to;

  const showPhoto = profilePicture && !avatarError;

  return (
    <header className="welcome-header">

      {/* ── Barre principale ── */}
      <div className="welcome-header-inner">
        <div className="welcome-brand" onClick={() => navigate('/welcome')}>
          <FaMotorcycle size={26} color="#FF6B35" />
          <span>Delivra</span>
        </div>

        {/* Liens publics — côté gauche */}
        <div className="welcome-left-nav">
          {publicLinks.map((link) => (
            <button
              key={link.labelKey}
              type="button"
              className={`welcome-link-button${isActive(link.to) ? ' active' : ''}`}
              onClick={() => navigate(link.to)}
            >
              {link.icon}&nbsp;{t(link.labelKey)}
            </button>
          ))}
        </div>

        <div className="welcome-actions">

          {/* Sélecteur de langue */}
          <button
            type="button"
            className="welcome-lang-btn"
            onClick={toggleLanguage}
            aria-label="Changer de langue"
          >
            {language === 'FR' ? '🇫🇷' : '🇬🇧'} {language}
          </button>

          {/* Actions auth */}
          {isAuthenticated ? (
            /* Bouton avatar + nom — ouvre le dropdown */
            <button
              type="button"
              className={`welcome-nav-toggle-btn welcome-nav-avatar-btn${isRoleNavOpen ? ' active' : ''}`}
              onClick={handleAvatarClick}
              aria-label="Navigation"
            >
              {/* Avatar circulaire */}
              <span className="welcome-nav-avatar">
                {showPhoto ? (
                  <img
                    src={profilePicture}
                    alt={userName || 'avatar'}
                    className="welcome-nav-avatar-img"
                    onError={() => setAvatarError(true)}
                  />
                ) : (
                  <Avatar
                    name={userName || 'U'}
                    size="28"
                    round={true}
                    color="#FF6B35"
                    textSizeRatio={2.5}
                  />
                )}
              </span>
              <span className="welcome-nav-username">{userName || t('nav_my_account')}</span>
              {isRoleNavOpen ? <FaChevronUp size={11} /> : <FaChevronDown size={11} />}
            </button>
          ) : (
            <>
              <button className="welcome-link-button" onClick={() => navigate('/login')}>
                <FaSignInAlt size={14} />&nbsp;{t('nav_login')}
              </button>
              <button className="welcome-action-button" onClick={() => navigate('/register')}>
                <FaUserPlus size={14} />&nbsp;{t('nav_signup')}
              </button>
            </>
          )}
        </div>
      </div>

      {/* ── Barre navigation rôle (dépliable) ── */}
      <AnimatePresence initial={false}>
        {isAuthenticated && isRoleNavOpen && roleNavItems.length > 0 && (
          <motion.div
            className="welcome-subnav welcome-subnav-role"
            key="role-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
          >
            <div className="welcome-subnav-inner">
              {roleNavItems.map((item) => (
                <button
                  key={item.to + item.label}
                  type="button"
                  className={`welcome-subnav-link${isActive(item.to) ? ' active' : ''}`}
                  onClick={() => handleNavigate(item.to)}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}

              {/* Séparateur */}
              <div className="welcome-subnav-divider" />

              {/* Bouton déconnexion */}
              <button
                type="button"
                className="welcome-subnav-link welcome-subnav-logout"
                onClick={handleLogout}
              >
                <FaSignOutAlt size={14} />
                <span>{t('nav_logout')}</span>
              </button>

              <button
                type="button"
                className="welcome-subnav-close"
                onClick={() => setIsRoleNavOpen(false)}
              >
                <FaTimes size={13} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </header>
  );
};

export default SiteHeader;