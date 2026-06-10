/**
 * Error Boundary — Catches unexpected React errors
 * Shows a fallback UI instead of a blank white page
 */

import React from 'react';
import { FaExclamationTriangle, FaRedo } from 'react-icons/fa';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary]', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={styles.container}>
          <div style={styles.card}>
            <div style={styles.icon}>
              <FaExclamationTriangle size={48} color="#EF4444" />
            </div>
            <h1 style={styles.title}>Something went wrong</h1>
            <p style={styles.message}>
              An unexpected error occurred. Please refresh the page or try again.
            </p>
            {this.props.showDetails && this.state.error && (
              <p style={styles.detail}>{this.state.error.message}</p>
            )}
            <div style={styles.actions}>
              <button onClick={this.handleRetry} style={styles.retryBtn}>
                <FaRedo size={14} />
                Try again
              </button>
              <button
                onClick={() => window.location.href = '/'}
                style={styles.homeBtn}
              >
                Go to Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #FFF5F0, #FFE8E0)',
    padding: '20px',
  },
  card: {
    background: 'white',
    borderRadius: '24px',
    padding: '48px',
    maxWidth: '480px',
    width: '100%',
    textAlign: 'center',
    boxShadow: '0 12px 40px rgba(0,0,0,0.1)',
  },
  icon: {
    marginBottom: '20px',
  },
  title: {
    fontSize: '24px',
    fontWeight: 700,
    color: '#1E293B',
    margin: '0 0 12px 0',
  },
  message: {
    fontSize: '15px',
    color: '#64748B',
    lineHeight: '1.6',
    margin: '0 0 24px 0',
  },
  detail: {
    fontSize: '12px',
    color: '#94A3B8',
    background: '#F8FAFC',
    padding: '8px 12px',
    borderRadius: '8px',
    marginBottom: '24px',
    fontFamily: 'monospace',
    wordBreak: 'break-word',
  },
  actions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'center',
  },
  retryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 24px',
    borderRadius: '999px',
    background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
    color: 'white',
    border: 'none',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  homeBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 24px',
    borderRadius: '999px',
    background: 'white',
    color: '#475569',
    border: '1.5px solid #E2E8F0',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
};

export default ErrorBoundary;