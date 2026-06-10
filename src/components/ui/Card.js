import React from 'react';
import '../../styles/design-system.css';

const Card = ({ children, variant = 'default', className = '', style, ...props }) => {
  const variantClass = variant === 'elevated' ? 'ds-card-elevated' 
    : variant === 'outlined' ? 'ds-card-outlined' : '';

  return (
    <div className={`ds-card ${variantClass} ${className}`} style={style} {...props}>
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className = '', ...props }) => (
  <div className={`ds-card-header ${className}`} {...props}>{children}</div>
);

export const CardTitle = ({ children, className = '', as: Tag = 'h3', ...props }) => (
  <Tag className={`ds-card-title ${className}`} {...props}>{children}</Tag>
);

export const CardBody = ({ children, className = '', ...props }) => (
  <div className={`ds-card-body ${className}`} {...props}>{children}</div>
);

export const CardFooter = ({ children, className = '', ...props }) => (
  <div className={`ds-card-footer ${className}`} {...props}>{children}</div>
);

export default Card;