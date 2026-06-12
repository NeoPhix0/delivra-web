/**
 * User Service — Appels API réels pour le profil utilisateur
 * Utilise httpClient pour communiquer avec delivra-api
 * Toutes les réponses snake_case sont converties en camelCase via adaptKeys()
 */

import httpClient from './httpClient';
import { adaptKeys } from '../utils/formatters';

const userService = {
  /**
   * Récupère le profil de l'utilisateur connecté
   * GET /users/profile
   */
  async getProfile() {
    const response = await httpClient.get('/users/profile');
    return adaptKeys(response);
  },

  /**
   * Met à jour le profil de l'utilisateur
   * PUT /users/profile
   */
  async updateProfile(data) {
    const payload = {};
    if (data.fullName || data.full_name) payload.fullName = data.fullName || data.full_name;
    if (data.phone) payload.phone = data.phone;
    if (data.avatar) payload.avatar = data.avatar;

    const response = await httpClient.put('/users/profile', payload);
    return adaptKeys(response);
  },

  /**
   * Upload de photo de profil
   * POST /users/profile-picture
   */
  async uploadProfilePicture(formData) {
    const response = await httpClient.post('/users/profile-picture', formData, {
      isFormData: true,
    });
    return response;
  },

  /**
   * Change le mot de passe
   * PUT /users/change-password
   */
  async changePassword(oldPassword, newPassword) {
    const response = await httpClient.put('/users/change-password', {
      oldPassword,
      newPassword,
    });
    return response;
  },

  /**
   * Supprime le compte utilisateur
   * DELETE /users/account
   */
  async deleteAccount() {
    const response = await httpClient.delete('/users/account');
    return response;
  },
};

export default userService;