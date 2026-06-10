import React from 'react';
import '../../styles/design-system.css';

const Badge = ({ children, variant = 'info', className = '', style, ...props }) => {
  return (
    <span className={`ds-badge ds-badge-${variant} ${className}`} style={style} {...props}>
      {children}
    </span>
  );
};

export default Badge;