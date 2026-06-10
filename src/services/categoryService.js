/**
 * Category Service — Appels API réels pour les catégories
 * Utilise httpClient pour communiquer avec delivra-api
 */

import httpClient from './httpClient';

function mapCategory(c) {
  if (!c) return null;
  return {
    id: c.id,
    name: c.name || '',
    description: c.description || '',
    icon: c.icon || '',
    image: c.image || '',
    color: c.color || '',
    is_active: c.isActive !== undefined ? c.isActive : c.is_active ?? true,
    delivery_count: c.deliveryCount || c.delivery_count || 0,
    created_at: c.createdAt || c.created_at || new Date().toISOString(),
  };
}

const categoryService = {
  /**
   * Récupère toutes les catégories actives
   * GET /categories
   */
  async getAllCategories() {
    const response = await httpClient.get('/categories');
    const list = Array.isArray(response) ? response : response.categories || [];
    return list.map(mapCategory);
  },

  /**
   * Récupère les catégories les plus populaires
   * GET /categories/popular
   */
  async getPopularCategories() {
    const response = await httpClient.get('/categories/popular');
    const list = Array.isArray(response) ? response : response.categories || [];
    return list.map(mapCategory);
  },

  /**
   * Récupère une catégorie par ID
   * GET /categories/:id
   */
  async getCategoryById(id) {
    const response = await httpClient.get(`/categories/${id}`);
    return mapCategory(response.category || response);
  },

  /**
   * Crée une nouvelle catégorie (Admin uniquement)
   * POST /categories
   */
  async createCategory(data) {
    const payload = {
      name: data.name,
      description: data.description,
      icon: data.icon,
      image: data.image,
      color: data.color,
    };
    const response = await httpClient.post('/categories', payload);
    return { category: mapCategory(response.category || response), message: response.message || 'Catégorie créée' };
  },

  /**
   * Met à jour une catégorie (Admin uniquement)
   * PUT /categories/:id
   */
  async updateCategory(id, data) {
    const payload = {};
    if (data.name !== undefined) payload.name = data.name;
    if (data.description !== undefined) payload.description = data.description;
    if (data.icon !== undefined) payload.icon = data.icon;
    if (data.image !== undefined) payload.image = data.image;
    if (data.color !== undefined) payload.color = data.color;
    if (data.is_active !== undefined) payload.isActive = data.is_active;

    const response = await httpClient.put(`/categories/${id}`, payload);
    return { message: response.message || 'Catégorie mise à jour' };
  },

  /**
   * Supprime une catégorie (soft delete, Admin uniquement)
   * DELETE /categories/:id
   */
  async deleteCategory(id) {
    const response = await httpClient.delete(`/categories/${id}`);
    return { message: response.message || 'Catégorie supprimée' };
  },
};

export default categoryService;