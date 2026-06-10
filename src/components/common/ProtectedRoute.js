import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children, role }) => {
  const { isAuthenticated, role: userRole } = useAuth();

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
