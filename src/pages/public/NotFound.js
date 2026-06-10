import React from 'react';
import { useNavigate } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #FFF5F0 0%, #FFE8E0 100%)',
      padding: '20px',
      textAlign: 'center'
    }}>
      <div style={{
        fontSize: '80px',
        fontWeight: '900',
        color: '#FF6B35',
        lineHeight: 1,
        marginBottom: '10px'
      }}>404</div>
      <div style={{
        fontSize: '24px',
        fontWeight: '700',
        color: '#1A1A2E',
        marginBottom: '12px'
      }}>Page Not Found</div>
      <p style={{
        color: '#666666',
        fontSize: '14px',
        marginBottom: '30px',
        maxWidth: '360px',
        lineHeight: 1.6
      }}>
        The page you are looking for doesn't exist or has been moved.
      </p>
      <button
        onClick={() => navigate('/')}
        style={{
          background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
          color: '#FFFFFF',
          border: 'none',
          padding: '14px 32px',
          borderRadius: '40px',
          fontSize: '15px',
          fontWeight: '600',
          cursor: 'pointer',
          boxShadow: '0 8px 20px rgba(255,107,53,0.3)'
        }}
      >
        Back to Home
      </button>
    </div>
  );
};

export default NotFound;