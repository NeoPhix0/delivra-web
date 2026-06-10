/**
 * Blog Service — Appels API réels pour les articles de blog
 * Utilise httpClient pour communiquer avec delivra-api
 */

import httpClient from './httpClient';

function mapPost(p) {
  if (!p) return null;
  return {
    id: p.id,
    title: p.title || '',
    content: p.content || '',
    excerpt: p.excerpt || p.description || '',
    author: p.author || p.author_name || '',
    image: p.image || p.cover_image || '',
    slug: p.slug || '',
    published: p.published !== undefined ? p.published : p.is_published ?? true,
    created_at: p.createdAt || p.created_at || new Date().toISOString(),
    updated_at: p.updatedAt || p.updated_at || new Date().toISOString(),
  };
}

const blogService = {
  /**
   * Liste des articles de blog
   * GET /blog/posts
   */
  async getPosts() {
    const response = await httpClient.get('/blog/posts');
    const list = Array.isArray(response) ? response : response.posts || [];
    return list.map(mapPost);
  },

  /**
   * Créer un article (Admin uniquement)
   * POST /blog/posts
   */
  async createPost(data) {
    const payload = {
      title: data.title,
      content: data.content,
      excerpt: data.excerpt || data.description,
      image: data.image || data.cover_image,
      slug: data.slug,
      published: data.published !== undefined ? data.published : true,
    };
    const response = await httpClient.post('/blog/posts', payload);
    return { post: mapPost(response.post || response), message: response.message || 'Article créé' };
  },

  /**
   * Modifier un article (Admin uniquement)
   * PATCH /blog/posts/:id
   */
  async updatePost(id, data) {
    const payload = {};
    if (data.title !== undefined) payload.title = data.title;
    if (data.content !== undefined) payload.content = data.content;
    if (data.excerpt !== undefined) payload.excerpt = data.excerpt;
    if (data.image !== undefined) payload.image = data.image;
    if (data.slug !== undefined) payload.slug = data.slug;
    if (data.published !== undefined) payload.published = data.published;

    const response = await httpClient.patch(`/blog/posts/${id}`, payload);
    return { message: response.message || 'Article mis à jour' };
  },

  /**
   * Supprimer un article (Admin uniquement)
   * DELETE /blog/posts/:id
   */
  async deletePost(id) {
    const response = await httpClient.delete(`/blog/posts/${id}`);
    return { message: response.message || 'Article supprimé' };
  },
};

export default blogService;