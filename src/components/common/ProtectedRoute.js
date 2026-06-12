import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const LoadingSpinner = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
    <div className="dash-spinner" />
  </div>
);

const ProtectedRoute = ({ children, role }) => {
  const { isAuthenticated, role: userRole, loading } = useAuth();

  // Wait for localStorage session restore before deciding
  if (loading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role && userRole !== role) {
    const redirectMap = {
      client: '/client/dashboard',
      driver: '/driver/dashboard',
      admin: '/admin/dashboard',
    };
    return <Navigate to={redirectMap[userRole] || '/login'} replace />;
  }

  return children;
};

export default ProtectedRoute;