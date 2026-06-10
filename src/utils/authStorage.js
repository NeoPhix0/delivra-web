export const AUTH_STORAGE_KEYS = [
  'authToken',
  'isAuthenticated',
  'userRole',
  'userName',
  'userEmail',
  'userId',
  'currentDeliveryId',
];

export const clearAuthStorage = () => {
  AUTH_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
};

export const readAuthFromStorage = () => {
  const token = localStorage.getItem('authToken');
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true' && !!token;
  return {
    isAuthenticated,
    userRole: localStorage.getItem('userRole'),
    userName: localStorage.getItem('userName'),
    userEmail: localStorage.getItem('userEmail'),
    userId: localStorage.getItem('userId'),
    token,
  };
};
