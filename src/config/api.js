/**
 * Configuration API pour delivra-web
 * Utilise les variables d'environnement REACT_APP_*
 */

const apiConfig = {
  apiUrl: process.env.REACT_APP_API_URL || 'http://localhost:3001/api',
  timeout: parseInt(process.env.REACT_APP_API_TIMEOUT || '10000', 10),
  storageTokenKey: 'authToken',
};

export default apiConfig;