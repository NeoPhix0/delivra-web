/**
 * User Service — Real API calls for user profile
 * Uses httpClient to communicate with delivra-api
 */

import httpClient from './httpClient';

function mapUser(apiUser) {
  if (!apiUser) return null;
  return {
    id: apiUser.id,
    full_name: apiUser.full_name || apiUser.fullName || '',
    email: apiUser.email || '',
    phone: apiUser.phone || '',
    profile_picture: apiUser.profile_picture || apiUser.avatar || null,
    created_at: apiUser.created_at || apiUser.createdAt || new Date().toISOString(),
    role: apiUser.role || '',
    isActive: apiUser.isActive,
    emailVerified: apiUser.emailVerified,
  };
}

function extractUser(response) {
  if (response.data) return response.data;
  if (response.user) return response.user;
  return response;
}

const userService = {
  async getProfile() {
    const response = await httpClient.get('/users/profile');
    const rawUser = extractUser(response);
    const user = mapUser(rawUser);
    return { user };
  },

  async updateProfile(data) {
    const payload = {};
    if (data.full_name !== undefined) payload.fullName = data.full_name;
    if (data.phone !== undefined) payload.phone = data.phone;
    if (data.avatar !== undefined) payload.avatar = data.avatar;
    const response = await httpClient.put('/users/profile', payload);
    return { message: response.message || 'Profile updated' };
  },

  async uploadProfilePicture(formData) {
    const response = await httpClient.post('/users/profile-picture', formData, { isFormData: true });
    return { url: response.url || 'https://via.placeholder.com/150' };
  },

  async changePassword(current_password, new_password) {
    const response = await httpClient.put('/users/change-password', {
      oldPassword: current_password,
      newPassword: new_password,
    });
    return { message: response.message || 'Password changed' };
  },

  async deleteAccount() {
    const response = await httpClient.delete('/users/account');
    return { message: response.message || 'Account deleted' };
  },
};

export default userService;