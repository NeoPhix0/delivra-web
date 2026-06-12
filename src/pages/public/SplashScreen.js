import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import logoSrc from '../../logo.svg';

const SplashScreen = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/welcome');
    }, 2500);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="page-shell splash-screen">
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, type: 'spring', bounce: 0.5 }}
        style={styles.content}
      >
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          style={styles.logoWrapper}
        >
          <img src={logoSrc} alt="Delivra" style={{ height: '80px', width: 'auto' }} />
        </motion.div>
        
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          style={styles.logo}
        >
          Delivra
        </motion.h1>
        
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          style={styles.tagline}
        >
          Fast. Secure. Smart.
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          style={styles.loadingContainer}
        >
          <div style={styles.dot}></div>
          <div style={{...styles.dot, animationDelay: '0.2s' }}></div>
          <div style={{...styles.dot, animationDelay: '0.4s' }}></div>
        </motion.div>
      </motion.div>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% {
            transform: scale(0);
            opacity: 0.5;
          }
          40% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
  },
  content: {
    textAlign: 'center',
  },
  logoWrapper: {
    marginBottom: '20px',
  },
  logo: {
    fontSize: '48px',
    fontWeight: 'bold',
    color: 'white',
    marginBottom: '16px',
    letterSpacing: '2px',
  },
  tagline: {
    fontSize: '18px',
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: '48px',
  },
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    gap: '12px',
  },
  dot: {
    width: '12px',
    height: '12px',
    backgroundColor: 'white',
    borderRadius: '50%',
    animation: 'bounce 1.4s infinite ease-in-out both',
  },
};

export default SplashScreen;
