/**
 * Reusable back button component
 * Navigates to a fallback route or goes back in history.
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';

const BackButton = ({ fallback, label = 'Back', className = '' }) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else if (fallback) {
      navigate(fallback);
    } else {
      navigate('/');
    }
  };

  return (
    <button
      onClick={handleBack}
      className={`back-button ${className}`}
      aria-label={label}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '8px 14px',
        background: 'white',
        border: '1px solid #E2E8F0',
        borderRadius: '30px',
        cursor: 'pointer',
        fontSize: '13px',
        fontWeight: 500,
        color: '#475569',
        fontFamily: 'inherit',
      }}
    >
      <FaArrowLeft size={12} />
      {label}
    </button>
  );
};

export default BackButton;