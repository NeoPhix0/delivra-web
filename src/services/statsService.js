/**
 * Stats Service — Appels API réels pour les statistiques
 * Utilise httpClient pour communiquer avec delivra-api
 * Toutes les réponses snake_case sont converties en camelCase via adaptKeys()
 */

import httpClient from './httpClient';
import { adaptKeys } from '../utils/formatters';

const statsService = {
  async getUserStats() {
    const data = await httpClient.get('/stats/user');
    return adaptKeys(data);
  },

  async getDriverStats() {
    const data = await httpClient.get('/stats/driver');
    return adaptKeys(data);
  },

  async getAdminStats() {
    const data = await httpClient.get('/stats/admin');
    return adaptKeys(data);
  },
};

export default statsService;