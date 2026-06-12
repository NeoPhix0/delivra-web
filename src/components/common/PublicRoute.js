import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ROLE_HOME = {
  CLIENT: '/client/dashboard',
  DRIVER: '/driver/dashboard',
  ADMIN: '/admin/dashboard',
};

const PublicRoute = ({ children }) => {
  const auth = useAuth();

  // Wait for auth check (localStorage restore) before deciding
  if (auth.loading) return null;

  if (auth.isAuthenticated) {
    const home = ROLE_HOME[auth.role] || '/client/dashboard';
    return <Navigate to={home} replace />;
  }

  return children;
};

export default PublicRoute;