/**
 * Category Service — Appels API réels pour les catégories
 * Utilise httpClient pour communiquer avec delivra-api
 * Toutes les réponses snake_case sont converties en camelCase via adaptKeys()
 */

import httpClient from './httpClient';
import { adaptKeys } from '../utils/formatters';

const categoryService = {
  async getAllCategories() {
    const data = await httpClient.get('/categories');
    if (Array.isArray(data)) return adaptKeys(data);
    if (data.categories) {
      data.categories = adaptKeys(data.categories);
    }
    return adaptKeys(data);
  },

  async getCategoryById(id) {
    const data = await httpClient.get(`/categories/${id}`);
    return adaptKeys(data);
  },

  async getPopularCategories() {
    const data = await httpClient.get('/categories/popular');
    if (Array.isArray(data)) return adaptKeys(data);
    if (data.categories) {
      data.categories = adaptKeys(data.categories);
    }
    return adaptKeys(data);
  },

  async createCategory(categoryData) {
    const data = await httpClient.post('/categories', categoryData);
    return adaptKeys(data);
  },

  async updateCategory(id, categoryData) {
    const data = await httpClient.put(`/categories/${id}`, categoryData);
    return adaptKeys(data);
  },

  async deleteCategory(id) {
    const data = await httpClient.delete(`/categories/${id}`);
    return data;
  },
};

export default categoryService;