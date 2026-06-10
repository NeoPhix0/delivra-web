import React from 'react';

const EmptyState = ({
  icon = '📭',
  title = 'Nothing here yet',
  message = '',
  action = null,
  actionLabel = 'Go back',
}) => (
  <div style={{
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '48px 24px',
    textAlign: 'center',
    background: 'white',
    borderRadius: 20,
    gap: 8,
  }}>
    <div style={{ fontSize: 52, lineHeight: 1, marginBottom: 8 }}>{icon}</div>
    <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600, color: '#1E293B' }}>{title}</h3>
    {message && <p style={{ margin: 0, fontSize: 13, color: '#64748B', maxWidth: 280 }}>{message}</p>}
    {action && (
      <button
        onClick={action}
        style={{
          marginTop: 16,
          padding: '10px 24px',
          background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
          color: 'white',
          border: 'none',
          borderRadius: 30,
          fontSize: 14,
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export default EmptyState;
