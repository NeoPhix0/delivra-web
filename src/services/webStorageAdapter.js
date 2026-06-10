/**
 * WEB STORAGE ADAPTER - localStorage wrapper for web
 * TODO: Remplacer par nouvelle implémentation avec nouvelle API backend
 */

export class WebStorageAdapter {
  /**
   * Adapter for localStorage (Web)
   */
  async getToken() {
    return localStorage.getItem('authToken');
  }

  async setToken(token) {
    localStorage.setItem('authToken', token);
  }

  async clearToken() {
    localStorage.removeItem('authToken');
  }

  async getRefreshToken() {
    return localStorage.getItem('refreshToken');
  }

  async setRefreshToken(token) {
    localStorage.setItem('refreshToken', token);
  }

  async clearAuth() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userId');
  }

  async getUser() {
    const user = {
      id: localStorage.getItem('userId'),
      role: localStorage.getItem('userRole'),
      full_name: localStorage.getItem('userName'),
      email: localStorage.getItem('userEmail'),
    };
    return user.id ? user : null;
  }

  async setUser(user) {
    localStorage.setItem('userId', user.id);
    localStorage.setItem('userRole', user.role);
    localStorage.setItem('userName', user.full_name || user.email?.split('@')[0] || '');
    localStorage.setItem('userEmail', user.email || '');
    localStorage.setItem('isAuthenticated', 'true');
  }

  async setOnUnauthorizedCallback(callback) {
    this.onUnauthorized = callback;
  }
}

export default WebStorageAdapter;
