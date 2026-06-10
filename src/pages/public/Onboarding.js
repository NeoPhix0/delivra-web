import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Autoplay, EffectFade } from 'swiper/modules';
import { motion } from 'framer-motion';
import { FaTruck, FaMapMarkerAlt, FaShieldAlt } from 'react-icons/fa';

import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';

const Onboarding = () => {
  const [swiper, setSwiper] = useState(null);
  const navigate = useNavigate();

  const slides = [
    {
      icon: <FaTruck size={80} />,
      title: "Choose your own driver",
      description: "Select from our trusted drivers based on ratings and price",
      color: "#FF6B35"
    },
    {
      icon: <FaMapMarkerAlt size={80} />,
      title: "Track deliveries in real time",
      description: "Follow your package from pickup to delivery with live updates",
      color: "#2196F3"
    },
    {
      icon: <FaShieldAlt size={80} />,
      title: "Fast. Secure. Smart.",
      description: "Experience the future of delivery services with Delivra",
      color: "#4CAF50"
    }
  ];

  const handleComplete = () => {
    localStorage.setItem('hasSeenOnboarding', 'true');
    navigate('/welcome');
  };

  return (
    <div className="page-shell onboarding-shell">
      <button onClick={handleComplete} className="link-button" style={styles.skipBtn}>
        Skip
      </button>

      <Swiper
        modules={[Pagination, Autoplay, EffectFade]}
        pagination={{ clickable: true, dynamicBullets: true }}
        autoplay={{ delay: 4000, disableOnInteraction: false }}
        effect="fade"
        onSwiper={setSwiper}
        style={{ width: '100%', height: '70vh' }}
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={index}>
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              style={styles.slideContent}
            >
              <div style={{...styles.iconWrapper, color: slide.color}}>
                {slide.icon}
              </div>
              <h2 style={styles.title}>{slide.title}</h2>
              <p style={styles.description}>{slide.description}</p>
            </motion.div>
          </SwiperSlide>
        ))}
      </Swiper>

      <button onClick={() => swiper?.slideNext()} className="btn-primary" style={styles.nextBtn}>
        {swiper && swiper.activeIndex === slides.length - 1 ? 'Get Started' : 'Next'}
      </button>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '40px 20px',
  },
  skipBtn: {
    alignSelf: 'flex-end',
    background: 'none',
    border: 'none',
    color: 'rgba(255,255,255,0.7)',
    fontSize: '14px',
    cursor: 'pointer',
  },
  slideContent: {
    textAlign: 'center',
    padding: '20px',
  },
  iconWrapper: {
    marginBottom: '30px',
  },
  title: {
    fontSize: '28px',
    color: 'white',
    marginBottom: '16px',
    fontWeight: '700',
  },
  description: {
    fontSize: '16px',
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 1.5,
    maxWidth: '300px',
    margin: '0 auto',
  },
  nextBtn: {
    background: 'white',
    color: '#eaa166',
    border: 'none',
    padding: '14px 32px',
    borderRadius: '40px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '20px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
  },
};

export default Onboarding;