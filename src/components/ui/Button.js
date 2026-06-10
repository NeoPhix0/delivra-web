import React from 'react';
import '../../styles/design-system.css';

const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  fullWidth = false,
  disabled = false,
  loading = false,
  className = '',
  style,
  ...props 
}) => {
  const sizeClass = size === 'sm' ? 'ds-btn-sm' : size === 'lg' ? 'ds-btn-lg' : '';
  const widthClass = fullWidth ? 'ds-btn-full' : '';

  return (
    <button
      className={`ds-btn ds-btn-${variant} ${sizeClass} ${widthClass} ${className}`}
      disabled={disabled || loading}
      style={style}
      {...props}
    >
      {loading && <span className="ds-spinner-sm" />}
      {children}
    </button>
  );
};

export default Button;