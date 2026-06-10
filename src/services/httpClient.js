/**
 * HTTP Client centralisé pour delivra-web
 * - Base URL configurable via REACT_APP_API_URL
 * - Interceptor JWT (Authorization Bearer token)
 * - Gestion centralisée des erreurs
 * - Unwrap automatique de response.data
 * - Refresh token automatique sur 401
 * - Toast notifications globales pour les erreurs HTTP
 */

import apiConfig from '../config/api';
import { showToast } from '../utils/toast';

// État global pour éviter les appels multiples à /auth/refresh
let isRefreshing = false;
let failedQueue = [];

function processQueue(error, token = null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token);
    }
  });
  failedQueue = [];
}

function getAccessToken() {
  return localStorage.getItem(apiConfig.storageTokenKey);
}

function getRefreshToken() {
  return localStorage.getItem('refreshToken');
}

function setTokens(accessToken, refreshToken) {
  localStorage.setItem(apiConfig.storageTokenKey, accessToken);
  if (refreshToken) {
    localStorage.setItem('refreshToken', refreshToken);
  }
}

function clearAuth() {
  localStorage.removeItem(apiConfig.storageTokenKey);
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('isAuthenticated');
  localStorage.removeItem('userRole');
  localStorage.removeItem('userName');
  localStorage.removeItem('userEmail');
  localStorage.removeItem('userId');
}

function redirectToLogin() {
  clearAuth();
  window.location.href = '/login';
}

async function refreshAccessToken() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    throw new Error('No refresh token available');
  }
  const response = await fetch(`${apiConfig.apiUrl}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  if (!response.ok) {
    throw new Error('Refresh token expired or invalid');
  }
  const data = await response.json();
  return { token: data.token, refreshToken: data.refreshToken };
}

/**
 * Effectue une requête HTTP avec fetch et gestion du refresh token
 * @param {string} method - Méthode HTTP
 * @param {string} url - URL relative
 * @param {object} options - Options supplémentaires
 * @param {boolean} options._suppressGlobalToast - Si true, pas de toast automatique
 */
async function request(method, url, options = {}) {
  const { data, params, headers: extraHeaders = {}, isFormData = false, _skipRefresh = false, _suppressGlobalToast = false } = options;

  let fullUrl = `${apiConfig.apiUrl}${url}`;

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, value);
      }
    });
    const qs = searchParams.toString();
    if (qs) fullUrl += `?${qs}`;
  }

  const headers = { ...extraHeaders };
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  // Header pour bypasser la page d'avertissement ngrok (free tier)
  headers['ngrok-skip-browser-warning'] = 'true';

  const token = getAccessToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let body;
  if (data) {
    body = isFormData ? data : JSON.stringify(data);
  }

  const response = await fetch(fullUrl, {
    method,
    headers,
    body,
    signal: AbortSignal.timeout(apiConfig.timeout),
  });

  if (response.status === 204) {
    return {};
  }

  let responseData;
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    responseData = await response.json();
  } else {
    responseData = await response.text();
  }

  // --- Gestion du refresh token sur 401 ---
  if (response.status === 401 && !_skipRefresh) {
    if (url === '/auth/refresh') {
      redirectToLogin();
      throw new Error('Session expired');
    }

    if (!isRefreshing) {
      isRefreshing = true;
      try {
        const { token: newToken, refreshToken: newRefreshToken } = await refreshAccessToken();
        setTokens(newToken, newRefreshToken);
        processQueue(null, newToken);
        return request(method, url, { ...options, _skipRefresh: true, headers: { ...extraHeaders, 'Authorization': `Bearer ${newToken}` } });
      } catch (refreshError) {
        processQueue(refreshError, null);
        if (!_suppressGlobalToast) showToast.error('Session expired. Please log in again.');
        redirectToLogin();
        throw new Error('Session expired. Please log in again.');
      } finally {
        isRefreshing = false;
      }
    } else {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((newToken) => {
        return request(method, url, { ...options, _skipRefresh: true, headers: { ...extraHeaders, 'Authorization': `Bearer ${newToken}` } });
      });
    }
  }

  // Gérer les erreurs HTTP (hors 401 déjà traité)
  if (!response.ok) {
    const errorMessage =
      (responseData && responseData.message) ||
      (responseData && responseData.error) ||
      `Request failed with status ${response.status}`;
    const error = new Error(errorMessage);
    error.status = response.status;
    error.data = responseData;

    // Auto-toast for common HTTP errors (unless suppressed)
    if (!_suppressGlobalToast) {
      const status = response.status;
      if (status === 400) {
        showToast.error(errorMessage || 'Invalid request');
      } else if (status === 403) {
        showToast.error("You don't have permission to perform this action.");
      } else if (status === 404) {
        showToast.error('Resource not found.');
      } else if (status >= 500) {
        showToast.error('Server error. Please try again later.');
      }
    }

    throw error;
  }

  return responseData;
}

const httpClient = {
  get: (url, options = {}) => request('GET', url, options),
  post: (url, data, options = {}) => request('POST', url, { ...options, data }),
  put: (url, data, options = {}) => request('PUT', url, { ...options, data }),
  patch: (url, data, options = {}) => request('PATCH', url, { ...options, data }),
  delete: (url, options = {}) => request('DELETE', url, options),
};

export default httpClient;