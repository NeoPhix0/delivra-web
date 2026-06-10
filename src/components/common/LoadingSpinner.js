import React from 'react';

const LoadingSpinner = ({ message = 'Loading...', fullPage = true }) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: fullPage ? '100vh' : '200px',
      background: fullPage ? 'linear-gradient(135deg, #FFF5F0 0%, #FFE8E0 100%)' : 'transparent',
      gap: '16px',
      padding: '20px'
    }}>
      <div style={{
        width: '48px',
        height: '48px',
        border: '4px solid #FFE0CC',
        borderTopColor: '#FF6B35',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
      }} />
      <p style={{
        color: '#FF6B35',
        fontSize: '15px',
        fontWeight: '500',
        margin: 0
      }}>{message}</p>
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