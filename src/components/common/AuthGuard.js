/**
 * AUTH GUARD - Protects routes based on authentication and role
 * TODO: Remplacer par nouvelle implémentation avec nouvelle API backend
 */

import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const AuthGuard = ({ children, requiredRole = null }) => {
  const { isAuthenticated, role, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;

    // Check if user is authenticated
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // Check if user has required role
    if (requiredRole && role !== requiredRole) {
      // Redirect to appropriate dashboard based on actual role
      switch (role) {
        case 'admin':
          navigate('/admin/dashboard');
          break;
        case 'driver':
          navigate('/driver/dashboard');
          break;
        case 'client':
        default:
          navigate('/client/dashboard');
          break;
      }
      return;
    }
  }, [isAuthenticated, role, loading, requiredRole, navigate]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  if (requiredRole && role !== requiredRole) {
    return null; // Will redirect in useEffect
  }

  return children;
};

export default AuthGuard;
