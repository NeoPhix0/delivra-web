/**
 * HTTP Client centralisé pour delivra-web
 * - Base URL configurable via REACT_APP_API_URL
 * - Interceptor JWT (Authorization Bearer token)
 * - Gestion centralisée des erreurs
 * - Unwrap automatique de { success, data } responses
 */

import apiConfig from '../config/api';

/**
 * Effectue une requête HTTP avec fetch
 * @param {string} method - Méthode HTTP (GET, POST, PUT, PATCH, DELETE)
 * @param {string} url - URL relative (ex: /auth/login)
 * @param {object} options - Options supplémentaires
 * @param {object} options.data - Corps de la requête (pour POST/PUT/PATCH)
 * @param {object} options.params - Paramètres query string
 * @param {object} options.headers - Headers supplémentaires
 * @param {boolean} options.isFormData - Si true, ne pas stringifier le body
 * @returns {Promise<any>} - Données de réponse unwrappées
 */
async function request(method, url, options = {}) {
  const { data, params, headers: extraHeaders = {}, isFormData = false } = options;

  // Construire l'URL complète
  let fullUrl = `${apiConfig.apiUrl}${url}`;

  // Ajouter les paramètres query string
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

  // Construire les headers
  const headers = {
    'ngrok-skip-browser-warning': 'true',
    ...extraHeaders,
  };

  // Ajouter Content-Type par défaut (sauf pour FormData)
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  // Ajouter le token JWT s'il existe
  const token = localStorage.getItem(apiConfig.storageTokenKey);
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Construire le body
  let body;
  if (data) {
    body = isFormData ? data : JSON.stringify(data);
  }

  // Effectuer la requête
  const response = await fetch(fullUrl, {
    method,
    headers,
    body,
    signal: AbortSignal.timeout(apiConfig.timeout),
  });

  // Gérer les réponses vides (204 No Content)
  if (response.status === 204) {
    return {};
  }

  // Extraire le body JSON
  let responseData;
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    responseData = await response.json();
  } else {
    responseData = await response.text();
  }

  // Gérer les erreurs HTTP
  if (!response.ok) {
    const errorMessage =
      (responseData && responseData.message) ||
      (responseData && responseData.error) ||
      `Request failed with status ${response.status}`;
    const error = new Error(errorMessage);
    error.status = response.status;
    error.data = responseData;
    throw error;
  }

  // Unwrap automatique de { success, data } → data
  if (responseData && responseData.success === true && 'data' in responseData) {
    return responseData.data;
  }

  return responseData;
}

/**
 * HTTP Client avec méthodes HTTP standards
 * Chaque méthode retourne directement les données (pas de wrapper AxiosResponse)
 */
const httpClient = {
  get: (url, options = {}) => request('GET', url, options),
  post: (url, data, options = {}) => request('POST', url, { ...options, data }),
  put: (url, data, options = {}) => request('PUT', url, { ...options, data }),
  patch: (url, data, options = {}) => request('PATCH', url, { ...options, data }),
  delete: (url, options = {}) => request('DELETE', url, options),
};

export default httpClient;