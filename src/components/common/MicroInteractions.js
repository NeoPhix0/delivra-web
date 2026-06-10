import React from 'react';
import { motion } from 'framer-motion';

// Bouton avec micro-interactions améliorées
export const InteractiveButton = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  size = 'medium',
  loading = false,
  disabled = false,
  icon = null,
  style = {}
}) => {
  const baseStyles = {
    border: 'none',
    borderRadius: '12px',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    position: 'relative',
    overflow: 'hidden',
    ...style
  };

  const variantStyles = {
    primary: {
      background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
      color: 'white',
      boxShadow: '0 4px 15px rgba(255, 107, 53, 0.3)',
    },
    secondary: {
      background: 'white',
      color: '#FF6B35',
      border: '2px solid #FF6B35',
    },
    ghost: {
      background: 'rgba(255, 107, 53, 0.1)',
      color: '#FF6B35',
    }
  };

  const sizeStyles = {
    small: { padding: '8px 16px', fontSize: '14px' },
    medium: { padding: '12px 24px', fontSize: '16px' },
    large: { padding: '16px 32px', fontSize: '18px' },
  };

  return (
    <motion.button
      whileHover={!disabled && !loading ? { scale: 1.02, y: -2 } : {}}
      whileTap={!disabled && !loading ? { scale: 0.98 } : {}}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        ...baseStyles,
        ...variantStyles[variant],
        ...sizeStyles[size],
        opacity: disabled || loading ? 0.6 : 1,
      }}
    >
      {loading && (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          style={{ width: '16px', height: '16px', border: '2px solid white', borderTop: '2px solid transparent', borderRadius: '50%' }}
        />
      )}
      {!loading && icon}
      {children}
    </motion.button>
  );
};

// Carte avec effet de levage et ombre dynamique
export const InteractiveCard = ({ 
  children, 
  onClick, 
  hover = true,
  style = {}
}) => {
  return (
    <motion.div
      whileHover={hover ? { 
        y: -5, 
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
        transition: { duration: 0.3 }
      } : {}}
      whileTap={onClick ? { scale: 0.98 } : {}}
      onClick={onClick}
      style={{
        background: 'white',
        borderRadius: '16px',
        padding: '20px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.3s ease',
        ...style
      }}
    >
      {children}
    </motion.div>
  );
};

// Input avec animation de focus
export const InteractiveInput = ({ 
  placeholder, 
  value, 
  onChange, 
  type = 'text',
  icon = null,
  error = false,
  style = {}
}) => {
  return (
    <div style={{ position: 'relative', width: '100%', ...style }}>
      {icon && (
        <div style={{
          position: 'absolute',
          left: '16px',
          top: '50%',
          transform: 'translateY(-50%)',
          color: '#999',
          pointerEvents: 'none'
        }}>
          {icon}
        </div>
      )}
      <motion.input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        whileFocus={{ 
          scale: 1.02,
          boxShadow: '0 0 0 3px rgba(255, 107, 53, 0.1)'
        }}
        style={{
          width: '100%',
          padding: icon ? '12px 16px 12px 48px' : '12px 16px',
          border: `2px solid ${error ? '#FF4444' : '#E0E0E0'}`,
          borderRadius: '12px',
          fontSize: '16px',
          outline: 'none',
          transition: 'all 0.3s ease',
          background: 'white',
        }}
      />
    </div>
  );
};

// Badge avec animation d'entrée
export const AnimatedBadge = ({ 
  children, 
  color = '#FF6B35',
  size = 'medium'
}) => {
  const sizeStyles = {
    small: { padding: '4px 8px', fontSize: '10px' },
    medium: { padding: '6px 12px', fontSize: '12px' },
    large: { padding: '8px 16px', fontSize: '14px' },
  };

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.3, type: 'spring' }}
      style={{
        ...sizeStyles[size],
        background: color,
        color: 'white',
        borderRadius: '20px',
        fontWeight: '600',
        display: 'inline-block',
      }}
    >
      {children}
    </motion.div>
  );
};

// Skeleton loader avec effet shimmer
export const ShimmerLoader = ({ 
  width = '100%', 
  height = 20, 
  borderRadius = 8,
  lines = 1 
}) => {
  return (
    <div style={{ width, gap: '8px' }}>
      {Array.from({ length: lines }).map((_, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: index * 0.1 }}
          style={{
            width: index === lines - 1 ? '70%' : '100%',
            height: `${height}px`,
            borderRadius: `${borderRadius}px`,
            background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 1.5s infinite',
          }}
        />
      ))}
    </div>
  );
};

const MicroInteractions = {
  InteractiveButton,
  InteractiveCard,
  InteractiveInput,
  AnimatedBadge,
  ShimmerLoader
};

export default MicroInteractions;
