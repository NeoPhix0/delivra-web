/**
 * Blog Service — Appels API réels pour les articles de blog
 * Utilise httpClient pour communiquer avec delivra-api
 * Toutes les réponses snake_case sont converties en camelCase via adaptKeys()
 */

import httpClient from './httpClient';
import { adaptKeys } from '../utils/formatters';

const blogService = {
  async getAllPosts() {
    const data = await httpClient.get('/blog/posts');
    if (Array.isArray(data)) return adaptKeys(data);
    if (data.posts) {
      data.posts = adaptKeys(data.posts);
    }
    return adaptKeys(data);
  },

  async createPost(postData) {
    const data = await httpClient.post('/blog/posts', postData);
    return adaptKeys(data);
  },

  async updatePost(id, postData) {
    const data = await httpClient.patch(`/blog/posts/${id}`, postData);
    return adaptKeys(data);
  },

  async deletePost(id) {
    const data = await httpClient.delete(`/blog/posts/${id}`);
    return data;
  },
};

export default blogService;