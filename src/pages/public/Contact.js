import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaPaperPlane, FaCheckCircle, FaSpinner, FaTwitter, FaLinkedin, FaInstagram } from 'react-icons/fa';
import { useLanguage } from '../../context/LanguageContext';
import './Contact.css';

const Contact = () => {
  const { t } = useLanguage();

  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError(t('contact_error_required'));
      return;
    }
    setError('');
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 1000));
    setSubmitting(false);
    setSubmitted(true);
  };

  const handleReset = () => {
    setForm({ name: '', email: '', subject: '', message: '' });
    setSubmitted(false);
    setError('');
  };

  const infos = [
    { icon: <FaEnvelope size={20} color="#FF6B35" />, label: t('contact_info_email_label'), value: 'hello@delivra.app' },
    { icon: <FaPhone size={20} color="#FF6B35" />, label: t('contact_info_phone_label'), value: '+33 1 23 45 67 89' },
    { icon: <FaMapMarkerAlt size={20} color="#FF6B35" />, label: t('contact_info_address_label'), value: t('contact_info_address_value') },
  ];

  return (
    <div className="ct-page">
      <section className="ct-hero">
        <motion.div className="ct-hero-inner" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <span className="ct-hero-eyebrow">{t('contact_eyebrow')}</span>
          <h1 className="ct-hero-title">{t('contact_title')}</h1>
          <p className="ct-hero-sub">{t('contact_sub')}</p>
        </motion.div>
      </section>

      <div className="ct-body">
        <motion.div className="ct-info-col" initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
          <h2 className="ct-section-title">{t('contact_info_title')}</h2>
          <div className="ct-info-list">
            {infos.map((info) => (
              <div className="ct-info-item" key={info.label}>
                <div className="ct-info-icon">{info.icon}</div>
                <div>
                  <div className="ct-info-label">{info.label}</div>
                  <div className="ct-info-value">{info.value}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="ct-social">
            <p className="ct-social-title">{t('contact_follow_us')}</p>
            <div className="ct-social-links">
              <a href="#twitter" className="ct-social-btn" aria-label="Twitter"><FaTwitter size={18} /></a>
              <a href="#linkedin" className="ct-social-btn" aria-label="LinkedIn"><FaLinkedin size={18} /></a>
              <a href="#instagram" className="ct-social-btn" aria-label="Instagram"><FaInstagram size={18} /></a>
            </div>
          </div>
        </motion.div>

        <motion.div className="ct-form-col" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.15 }}>
          <h2 className="ct-section-title">{t('contact_form_title')}</h2>
          <AnimatePresence mode="wait">
            {submitted ? (
              <motion.div key="success" className="ct-success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <FaCheckCircle size={48} color="#22C55E" />
                <h3>{t('contact_success_title')}</h3>
                <p>{t('contact_success_text')}</p>
                <button type="button" className="ct-btn ct-btn--outline" onClick={handleReset}>{t('contact_success_btn')}</button>
              </motion.div>
            ) : (
              <motion.form key="form" className="ct-form" onSubmit={handleSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="ct-row">
                  <div className="ct-field">
                    <label className="ct-label" htmlFor="ct-name">{t('contact_name_label')}</label>
                    <input id="ct-name" name="name" type="text" className="ct-input" placeholder={t('contact_name_placeholder')} value={form.name} onChange={handleChange} maxLength={80} />
                  </div>
                  <div className="ct-field">
                    <label className="ct-label" htmlFor="ct-email">{t('contact_email_label')}</label>
                    <input id="ct-email" name="email" type="email" className="ct-input" placeholder={t('contact_email_placeholder')} value={form.email} onChange={handleChange} />
                  </div>
                </div>

                <div className="ct-field">
                  <label className="ct-label" htmlFor="ct-subject">{t('contact_subject_label')}</label>
                  <input id="ct-subject" name="subject" type="text" className="ct-input" placeholder={t('contact_subject_placeholder')} value={form.subject} onChange={handleChange} maxLength={120} />
                </div>

                <div className="ct-field">
                  <label className="ct-label" htmlFor="ct-message">{t('contact_message_label')}</label>
                  <textarea id="ct-message" name="message" className="ct-textarea" placeholder={t('contact_message_placeholder')} value={form.message} onChange={handleChange} rows={5} maxLength={1000} />
                  <span className="ct-char-count">{form.message.length}/1000</span>
                </div>

                {error && <p className="ct-error">{error}</p>}

                <button type="submit" className="ct-btn ct-btn--primary" disabled={submitting}>
                  {submitting ? <FaSpinner style={{ animation: 'spin 1s linear infinite' }} /> : <FaPaperPlane size={14} />}
                  {submitting ? t('contact_submitting') : t('contact_submit')}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default Contact;
