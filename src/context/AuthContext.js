/**
 * UNIFIED AUTH CONTEXT - Uses unified AuthService
 */
import React, { createContext, useContext, useState, useCallback } from 'react';
import { createAuthService } from '../services/unifiedAuthService';
import { WebStorageAdapter } from '../services/webStorageAdapter';

const storageAdapter = new WebStorageAdapter();
const authService = createAuthService(null, storageAdapter);

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState({
    isAuthenticated: false,
    user: null,
    token: null,
    role: null,
    loading: false,
  });

  const login = useCallback(async (email, password) => {
    try {
      const response = await authService.login({ email, password });
      setAuth({
        isAuthenticated: true,
        user: response.user,
        token: response.token,
        role: response.user?.role || null,
        loading: false,
      });
      return response;
    } catch (error) {
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setAuth({
      isAuthenticated: false,
      user: null,
      token: null,
      role: null,
      loading: false,
    });
  }, []);

  return (
    <AuthContext.Provider value={{ ...auth, login, logout, authService }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export default AuthContext;
