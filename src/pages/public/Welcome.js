import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useLanguage } from '../../context/LanguageContext';
import './Welcome.css';

const Welcome = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.25 },
    },
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1 },
  };

  return (
    <div className="welcome-page">
      <main className="welcome-main">
        <section className="welcome-hero">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="welcome-hero-copy"
          >
            <motion.h1 variants={itemVariants} className="welcome-hero-title">
              {t('hero_title')}
            </motion.h1>
            <motion.p variants={itemVariants} className="welcome-hero-text">
              {t('hero_text')}
            </motion.p>

            <motion.div variants={itemVariants} className="welcome-hero-cta">
              <button className="welcome-action-button" onClick={() => navigate('/register')}>
                {t('hero_cta_start')}
              </button>
              <button className="welcome-link-button" onClick={() => navigate('/login')}>
                {t('hero_cta_login')}
              </button>
            </motion.div>

            <motion.div variants={itemVariants} className="welcome-hero-pill-list">
              <span className="welcome-pill">{t('pill_realtime')}</span>
              <span className="welcome-pill">{t('pill_booking')}</span>
              <span className="welcome-pill">{t('pill_security')}</span>
            </motion.div>
          </motion.div>

          <motion.div
            initial="hidden"
            animate="visible"
            variants={itemVariants}
            className="welcome-hero-visual"
          >
            <div className="welcome-box">
              <h3>{t('box1_title')}</h3>
              <p>{t('box1_text')}</p>
            </div>
            <div className="welcome-box">
              <h3>{t('box2_title')}</h3>
              <p>{t('box2_text')}</p>
            </div>
          </motion.div>
        </section>

        <section id="features" className="welcome-section">
          <div className="welcome-section-content">
            <div>
              <h2>{t('why_title')}</h2>
              <p>{t('why_text')}</p>
            </div>
            <div className="welcome-box">
              <h3>{t('why_box_title')}</h3>
              <p>{t('why_box_text')}</p>
            </div>
          </div>
        </section>

        <section id="partners" className="welcome-section">
          <h2>{t('partners_title')}</h2>
          <div className="welcome-partners">
            <div className="welcome-partner-card">{t('partner_restaurants')}</div>
            <div className="welcome-partner-card">{t('partner_ecommerce')}</div>
            <div className="welcome-partner-card">{t('partner_pharmacies')}</div>
            <div className="welcome-partner-card">{t('partner_grocery')}</div>
          </div>
        </section>

        <section id="how" className="welcome-section">
          <h2>{t('how_title')}</h2>
          <div className="welcome-steps">
            <div className="welcome-step">
              <div className="welcome-step-number">1</div>
              <div className="welcome-step-title">{t('step1_title')}</div>
              <p className="welcome-step-text">{t('step1_text')}</p>
            </div>
            <div className="welcome-step">
              <div className="welcome-step-number">2</div>
              <div className="welcome-step-title">{t('step2_title')}</div>
              <p className="welcome-step-text">{t('step2_text')}</p>
            </div>
            <div className="welcome-step">
              <div className="welcome-step-number">3</div>
              <div className="welcome-step-title">{t('step3_title')}</div>
              <p className="welcome-step-text">{t('step3_text')}</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Welcome;
