import React from 'react';

const LoadingSpinner = ({ message = 'Loading…', fullPage = true, color = '#FF6B35', size = 48 }) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: fullPage ? '60vh' : '200px',
      background: 'transparent',
      gap: '16px',
      padding: '20px'
    }}>
      <div style={{
        width: size,
        height: size,
        border: '4px solid #E5E5E5',
        borderTopColor: color,
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
        flexShrink: 0,
      }} />
      {message && <p style={{ color, fontSize: '14px', fontWeight: '500', margin: 0 }}>{message}</p>}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default LoadingSpinner;
