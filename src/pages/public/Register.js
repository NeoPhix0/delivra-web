import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaUser, FaEnvelope, FaLock, FaArrowRight, FaEye, FaEyeSlash, FaGoogle, FaApple } from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import '../../styles/auth.css';

const Register = () => {
  const navigate = useNavigate();
  const { authService } = useAuth();
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'client'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.fullName || !formData.email || !formData.password) {
      showError(t('register_btn'));
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      showError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      showError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      await authService.register({
        full_name: formData.fullName,
        email: formData.email,
        password: formData.password,
        phone: '+213555123456',
        role: formData.role
      });

      showSuccess('Account created successfully! Please login to continue.');
      setLoading(false);
      navigate('/login');

    } catch (error) {
      console.error('Registration error:', error);
      setError(error.response?.data?.message || 'Registration failed. Please try again.');
      setLoading(false);
    }
  };

  const registerImageUrl = "https://i.pinimg.com/1200x/9f/ac/e1/9face1f53c9c5837b94373cf7b6409bf.jpg";

  return (
    <div className="page-shell auth-shell">
      <motion.div
        className="site-card auth-split-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="auth-media">
          <img src={registerImageUrl} alt="Delivery" />
          <div className="auth-media-overlay">
            <div>
              <div className="auth-brand-name">Delivra</div>
              <div className="auth-brand-tagline">{t('register_tagline')}</div>
            </div>
          </div>
        </div>

        <div className="auth-form">
          <div>
            <h1 className="auth-title">{t('register_title')}</h1>
            <p className="auth-subtitle">{t('register_subtitle')}</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <label className="auth-label">{t('register_fullname')}</label>
              <div className="input-with-icon">
                <FaUser className="input-icon" />
                <input
                  type="text"
                  placeholder={t('register_fullname_placeholder')}
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">{t('register_email')}</label>
              <div className="input-with-icon">
                <FaEnvelope className="input-icon" />
                <input
                  type="email"
                  placeholder={t('register_email_placeholder')}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">{t('register_password')}</label>
              <div className="auth-input-row">
                <div className="input-with-icon">
                  <FaLock className="input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder={t('register_password_placeholder')}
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

            <div className="auth-field">
              <label className="auth-label">{t('register_confirm_password')}</label>
              <div className="auth-input-row">
                <div className="input-with-icon">
                  <FaLock className="input-icon" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder={t('register_confirm_placeholder')}
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    required
                  />
                </div>
                <button
                  type="button"
                  className="auth-icon-btn"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                </button>
              </div>
            </div>

            <div className="auth-role-toggle">
              <button
                type="button"
                className={formData.role === 'client' ? 'active' : ''}
                onClick={() => setFormData({ ...formData, role: 'client' })}
              >
                {t('register_role_client')}
              </button>
              <button
                type="button"
                className={formData.role === 'driver' ? 'active' : ''}
                onClick={() => setFormData({ ...formData, role: 'driver' })}
              >
                {t('register_role_driver')}
              </button>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <button type="submit" className="btn-primary auth-submit" disabled={loading}>
              {loading ? t('register_btn_loading') : t('register_btn')}
              <FaArrowRight size={14} />
            </button>
          </form>

          <div className="auth-divider">
            <span>{t('register_or')}</span>
          </div>

          <div className="auth-social">
            <button type="button">
              <FaGoogle size={16} /> Google
            </button>
            <button type="button">
              <FaApple size={16} /> Apple
            </button>
          </div>

          <div className="auth-footer">
            {t('register_has_account')}{' '}
            <span onClick={() => navigate('/login')} className="auth-link">
              {t('register_signin_link')}
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
