import React from 'react';
import '../../styles/design-system.css';

const Input = ({ label, error, type = 'text', className = '', style, ...props }) => {
  const errorClass = error ? 'ds-input-error' : '';
  const id = props.id || props.name || Math.random().toString(36).slice(2);

  return (
    <div className="ds-input-group" style={style}>
      {label && (
        <label htmlFor={id} className="ds-input-label">
          {label}
        </label>
      )}
      {type === 'textarea' ? (
        <textarea
          id={id}
          className={`ds-input ds-textarea ${errorClass} ${className}`}
          {...props}
        />
      ) : (
        <input
          id={id}
          type={type}
          className={`ds-input ${errorClass} ${className}`}
          {...props}
        />
      )}
      {error && <span style={{ color: 'var(--ds-error)', fontSize: 'var(--ds-font-xs)', marginTop: 2 }}>{error}</span>}
    </div>
  );
};

export default Input;