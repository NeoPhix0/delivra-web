/**
 * UNIFIED AUTH CONTEXT - Uses unified AuthService
 * Restores session from localStorage on page reload
 */
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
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
    loading: true, // ← starts true — wait for localStorage check
  });

  // Restore session from localStorage on mount
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const token = await storageAdapter.getToken();
        const user = await storageAdapter.getUser();
        if (token && user) {
          setAuth({
            isAuthenticated: true,
            user,
            token,
            role: user.role || null,
            loading: false,
          });
        } else {
          setAuth(prev => ({ ...prev, loading: false }));
        }
      } catch {
        setAuth(prev => ({ ...prev, loading: false }));
      }
    };
    restoreSession();
  }, []);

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