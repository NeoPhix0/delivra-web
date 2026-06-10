/**
 * UNIFIED AUTH SERVICE - Real API implementation
 * Uses httpClient for all API calls to delivra-api backend
 */

import httpClient from './httpClient';

/**
 * Transforme la réponse API en objet utilisateur standardisé pour le web
 * Gère la compatibilité camelCase (API) et snake_case (web)
 */
function mapUser(apiUser, token) {
  return {
    id: apiUser.id,
    email: apiUser.email,
    full_name: apiUser.full_name || apiUser.fullName || '',
    role: (apiUser.role || '').toLowerCase(),
    token,
  };
}

export const createAuthService = (_api, storageAdapter) => {
  const authService = {
    /**
     * Login with email and password via real API
     * POST /auth/login
     */
    async login(credentials) {
      const { email, password } = credentials;

      const response = await httpClient.post('/auth/login', { email, password });

      const token = response.token;
      const user = mapUser(response.user, token);

      // Stocker le token et l'utilisateur
      await storageAdapter.setToken(token);
      if (response.refreshToken) {
        await storageAdapter.setRefreshToken(response.refreshToken);
      }
      await storageAdapter.setUser(user);

      return { token, user };
    },

    /**
     * Register new user via real API
     * POST /auth/register
     */
    async register(userData) {
      const { email, full_name, role = 'client' } = userData;

      const response = await httpClient.post('/auth/register', {
        email,
        full_name,
        role: role.toUpperCase(),
      });

      const token = response.token;
      const user = mapUser(response.user, token);

      await storageAdapter.setToken(token);
      await storageAdapter.setUser(user);

      return { token, user };
    },

    /**
     * Logout and clear session
     * POST /auth/logout (best-effort)
     */
    async logout() {
      try {
        const refreshToken = await storageAdapter.getRefreshToken();
        if (refreshToken) {
          await httpClient.post('/auth/logout', { refreshToken });
        }
      } catch (e) {
        // Ignorer les erreurs de logout côté serveur
      }
      await storageAdapter.clearAuth();
    },

    /**
     * Get current user from storage
     */
    async getCurrentUser() {
      return await storageAdapter.getUser();
    },

    /**
     * Get stored user (alias for getCurrentUser)
     */
    async getStoredUser() {
      return await storageAdapter.getUser();
    },

    /**
     * Check if user is authenticated
     */
    async isAuthenticated() {
      const token = await storageAdapter.getToken();
      const user = await storageAdapter.getUser();
      return !!token && !!user;
    },

    /**
     * Get current token
     */
    async getToken() {
      return await storageAdapter.getToken();
    },

    /**
     * Get user role
     */
    async getUserRole() {
      const user = await storageAdapter.getUser();
      return user?.role || null;
    },

    /**
     * Forgot password via real API
     * POST /auth/forgot-password
     */
    async forgotPassword(email) {
      return await httpClient.post('/auth/forgot-password', { email });
    },

    /**
     * Reset password via real API
     * POST /auth/reset-password
     */
    async resetPassword(token, password) {
      return await httpClient.post('/auth/reset-password', { token, password });
    },

    /**
     * Verify email via real API
     * POST /auth/verify-email
     */
    async verifyEmail(token) {
      return await httpClient.post('/auth/verify-email', { token });
    },

    /**
     * Refresh token via real API
     * POST /auth/refresh
     */
    async refreshToken() {
      const storedRefreshToken = await storageAdapter.getRefreshToken();
      if (!storedRefreshToken) {
        throw new Error('No refresh token found');
      }

      const response = await httpClient.post('/auth/refresh', {
        refreshToken: storedRefreshToken,
      });

      await storageAdapter.setToken(response.token);
      if (response.refreshToken) {
        await storageAdapter.setRefreshToken(response.refreshToken);
      }

      return { token: response.token };
    },
  };

  return authService;
};
