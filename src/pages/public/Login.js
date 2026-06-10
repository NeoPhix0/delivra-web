import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaEnvelope, FaLock, FaArrowRight, FaEye, FaEyeSlash } from 'react-icons/fa';
import { showError, showSuccess } from '../../components/common/ToastNotifications';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import '../../styles/auth.css';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { t } = useLanguage();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email || !formData.password) {
      showError(t('login_btn'));
      return;
    }

    setLoading(true);

    try {
      const response = await login(formData.email, formData.password);
      
      // Role-based redirection
      const redirectPath = getRedirectPath(response.user.role);
      showSuccess(`${t('nav_hello')}, ${response.user.full_name}!`);
      navigate(redirectPath);

    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const getRedirectPath = (role) => {
    switch (role) {
      case 'admin':
        return '/admin/dashboard';
      case 'driver':
        return '/driver/dashboard';
      case 'client':
      default:
        return '/client/dashboard';
    }
  };

  const loginImageUrl = "https://i.pinimg.com/736x/7f/2f/b0/7f2fb01c9a18e0d541f232621affac18.jpg";

  return (
    <motion.div className="page-shell auth-shell" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <motion.div className="site-card auth-split-card" initial={{ y: 20 }} animate={{ y: 0 }}>
        <div className="auth-media">
          <img src={loginImageUrl} alt="Delivery" />
          <div className="auth-media-overlay">
            <div>
              <div className="auth-brand-name">Delivra</div>
              <div className="auth-brand-tagline">{t('login_tagline')}</div>
            </div>
          </div>
        </div>

        <div className="auth-form">
          <div>
            <h1 className="auth-title">{t('login_title')}</h1>
            <p className="auth-subtitle">{t('login_subtitle')}</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <label className="auth-label">{t('login_email')}</label>
              <div className="input-with-icon">
                <FaEnvelope className="input-icon" />
                <input
                  type="email"
                  placeholder="john.doe@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">{t('login_password')}</label>
              <div className="auth-input-row">
                <div className="input-with-icon">
                  <FaLock className="input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="············"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                  />
                </div>
                <button
                  type="button"
                  className="auth-icon-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                </button>
              </div>
            </div>

            <div className="auth-forgot">
              <span onClick={() => showError('Fonctionnalité bientôt disponible')} className="auth-forgot-link">
                Mot de passe oublié ?
              </span>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <motion.button
              type="submit"
              className="btn-primary auth-submit"
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {loading ? t('login_btn_loading') : t('login_btn')}
              <FaArrowRight size={14} />
            </motion.button>
          </form>

          <div className="auth-footer">
            {t('login_no_account')}{' '}
            <span onClick={() => navigate('/register')} className="auth-link">
              {t('login_signup_link')}
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Login;
