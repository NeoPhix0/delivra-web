import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaPlus, FaEdit, FaTrash, FaTimes, FaSpinner, FaGlobe, FaCheckCircle } from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import { blogService } from '../../services/api';
import AdminLayout from '../../components/layout/AdminLayout';
import GlobalBackButton from '../../components/common/GlobalBackButton';

const defaultForm = { title: '', body: '', image: '', published: true };

const formatDate = (iso) => { if (!iso) return ''; return new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }); };

const ManageBlogs = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [formData, setFormData] = useState(defaultForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchPosts(); }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const data = await blogService.getAllPosts();
      console.log('ManageBlogs RAW:', JSON.stringify(data, null, 2));
      const list = Array.isArray(data) ? data : (data.posts || []);
      setPosts(list);
    } catch (err) {
      console.error('Failed to load posts:', err);
      showError('Unable to load posts.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => { setEditingPost(null); setFormData(defaultForm); setShowModal(true); };
  const handleOpenEdit = (post) => {
    setEditingPost(post);
    setFormData({
      title: post.title || '',
      body: post.body || '',
      image: post.image || '',
      published: !!post.published,
    });
    setShowModal(true);
  };

  const handleDelete = async (post) => {
    if (!window.confirm('Delete this post permanently?')) return;
    try {
      await blogService.deletePost(post.id);
      setPosts(posts.filter((item) => item.id !== post.id));
      showSuccess('Post deleted.');
    } catch (err) {
      console.error(err);
      showError('Unable to delete the post.');
    }
  };

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.body.trim()) {
      showError('Title and content are required.');
      return;
    }
    try {
      setSaving(true);
      const payload = {
        title: formData.title.trim(),
        body: formData.body.trim(),
        image: formData.image || null,
        published: formData.published,
      };
      if (editingPost) {
        const updated = await blogService.updatePost(editingPost.id, payload);
        setPosts(posts.map((item) => (item.id === editingPost.id ? (updated.post || updated) : item)));
        showSuccess('Post updated.');
      } else {
        const created = await blogService.createPost(payload);
        const newPost = created.post || created;
        setPosts([newPost, ...posts]);
        showSuccess('Post created.');
      }
      setShowModal(false);
    } catch (err) {
      console.error(err);
      showError('Error saving the post.');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field, value) => { setFormData((prev) => ({ ...prev, [field]: value })); };

  const readTimeMinutes = (body) => Math.ceil((body || '').split(' ').length / 200);

  return (
    <AdminLayout>
    <div style={styles.container}>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} style={styles.header}>
        <GlobalBackButton />
        <div><h1 style={styles.title}>Blog Management</h1><p style={styles.subtitle}>Create, edit, and delete Delivra blog posts.</p></div>
        <button type="button" onClick={handleOpenCreate} style={styles.addButton}><FaPlus size={12} /> New post</button>
      </motion.div>

      {loading ? (
        <div style={styles.loadingSection}><FaSpinner size={28} style={{ animation: 'spin 1s linear infinite' }} /><span style={styles.loadingText}>Loading posts…</span></div>
      ) : (
        <div style={styles.grid}>
          {posts.length === 0 ? (<div style={styles.emptyState}><FaGlobe size={36} color="#FF6B35" /><p>No posts found. Create the first blog post.</p></div>) : (
            posts.map((post, index) => (
              <motion.div key={post.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} style={styles.card}>
                <div style={styles.cardHeader}>
                  <div>
                    <span style={{ ...styles.categoryBadge, backgroundColor: post.published ? '#22C55E' : '#94A3B8' }}>
                      {post.published ? 'Published' : 'Draft'}
                    </span>
                    <h3 style={styles.cardTitle}>{post.title}</h3>
                  </div>
                  <div style={styles.cardActions}>
                    <button type="button" onClick={() => handleOpenEdit(post)} style={styles.actionBtn}><FaEdit size={12} /></button>
                    <button type="button" onClick={() => handleDelete(post)} style={styles.actionBtnDelete}><FaTrash size={12} /></button>
                  </div>
                </div>
                <p style={styles.cardExcerpt}>{post.body?.substring(0, 200)}...</p>
                <div style={styles.cardMeta}>
                  <span>{formatDate(post.createdAt)}</span>
                  <span>{readTimeMinutes(post.body)} min</span>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {showModal && (
        <div style={styles.modalOverlay}>
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.2 }} style={styles.modal}>
            <div style={styles.modalHeader}>
              <div>
                <h3 style={styles.modalTitle}>{editingPost ? 'Edit post' : 'Create post'}</h3>
                <p style={styles.modalSubtitle}>{editingPost ? 'Update the blog post content' : 'Enter the new blog post details'}</p>
              </div>
              <button type="button" onClick={() => setShowModal(false)} style={styles.closeModal}><FaTimes size={14} /></button>
            </div>
            <div style={styles.modalBody}>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Title</label>
                <input style={styles.input} value={formData.title} onChange={(e) => handleChange('title', e.target.value)} placeholder="Post title" />
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Content</label>
                <textarea style={styles.textarea} value={formData.body} onChange={(e) => handleChange('body', e.target.value)} placeholder="Full post content (basic markdown supported)" rows={8} />
              </div>
              <div style={styles.formRow}>
                <div style={{ ...styles.fieldGroup, flex: 1, marginRight: '12px' }}>
                  <label style={styles.label}>Image URL</label>
                  <input style={styles.input} value={formData.image} onChange={(e) => handleChange('image', e.target.value)} placeholder="https://..." />
                </div>
                <div style={{ ...styles.fieldGroup, flex: 1 }}>
                  <label style={styles.label}>Status</label>
                  <select style={styles.input} value={formData.published ? 'published' : 'draft'} onChange={(e) => handleChange('published', e.target.value === 'published')}>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>
            </div>
            <div style={styles.modalFooter}>
              <button type="button" onClick={() => setShowModal(false)} style={styles.cancelBtn}>Cancel</button>
              <button type="button" onClick={handleSave} disabled={saving} style={styles.saveBtn}>
                {saving ? <FaSpinner style={{ animation: 'spin 1s linear infinite' }} /> : <FaCheckCircle size={14} />}
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
    </AdminLayout>
  );
};

const styles = {
  container: { minHeight: '100vh', padding: 'var(--ds-space-2xl)', background: 'var(--ds-bg)', color: 'var(--ds-text)' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--ds-space-xl)', flexWrap: 'wrap', marginBottom: 'var(--ds-space-2xl)' },
  title: { margin: 0, fontSize: 'var(--ds-font-2xl)', fontWeight: 700, color: 'var(--ds-text)' },
  subtitle: { margin: 'var(--ds-space-sm) 0 0', fontSize: 'var(--ds-font-md)', color: 'var(--ds-text-secondary)' },
  addButton: { border: 'none', background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', padding: '10px 18px', borderRadius: '999px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, boxShadow: '0 6px 18px rgba(255,107,53,0.25)', fontFamily: 'inherit' },
  loadingSection: { minHeight: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 'var(--ds-space-md)', color: 'var(--ds-primary)' },
  loadingText: { fontSize: 'var(--ds-font-md)' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 'var(--ds-space-lg)' },
  card: { background: 'var(--ds-surface)', borderRadius: 'var(--ds-radius-lg)', padding: 'var(--ds-space-2xl)', boxShadow: 'var(--ds-shadow-md)', display: 'flex', flexDirection: 'column', gap: 'var(--ds-space-lg)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', gap: 'var(--ds-space-lg)', alignItems: 'flex-start' },
  cardTitle: { margin: 'var(--ds-space-sm) 0 0', fontSize: 'var(--ds-font-lg)', fontWeight: 700, color: 'var(--ds-text)' },
  categoryBadge: { display: 'inline-flex', padding: '6px 12px', borderRadius: 'var(--ds-radius-full)', fontSize: 'var(--ds-font-sm)', fontWeight: 600, color: 'white' },
  cardActions: { display: 'flex', gap: 'var(--ds-space-sm)' },
  actionBtn: { border: '1px solid var(--ds-border)', background: 'var(--ds-surface)', color: 'var(--ds-text-secondary)', padding: '10px', borderRadius: 'var(--ds-radius-sm)', cursor: 'pointer' },
  actionBtnDelete: { border: '1px solid #FECACA', background: '#FEF2F2', color: '#B91C1C', padding: '10px', borderRadius: 'var(--ds-radius-sm)', cursor: 'pointer' },
  cardExcerpt: { color: 'var(--ds-text-secondary)', fontSize: 'var(--ds-font-md)', lineHeight: 1.7, minHeight: 72 },
  cardMeta: { display: 'flex', flexWrap: 'wrap', gap: 'var(--ds-space-md)', color: 'var(--ds-muted)', fontSize: 'var(--ds-font-base)' },
  emptyState: { gridColumn: '1 / -1', minHeight: '200px', border: '1px dashed var(--ds-border)', borderRadius: 'var(--ds-radius-lg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 'var(--ds-space-md)', color: 'var(--ds-text-secondary)', background: 'var(--ds-surface)' },
  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 },
  modal: { width: '100%', maxWidth: 860, background: '#fff', borderRadius: 20, boxShadow: '0 24px 64px rgba(0,0,0,0.15)', overflow: 'hidden' },
  modalHeader: { padding: '20px 24px 16px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 },
  modalTitle: { margin: 0, fontSize: 18, fontWeight: 700, color: '#1E293B' },
  modalSubtitle: { margin: '4px 0 0', color: '#64748B', fontSize: 13 },
  closeModal: { border: 'none', background: 'transparent', color: '#94A3B8', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  modalBody: { padding: '20px 24px', display: 'grid', gap: 14, maxHeight: '65vh', overflowY: 'auto' },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: 6 },
  formRow: { display: 'flex', gap: 12, flexWrap: 'wrap' },
  label: { fontSize: 13, fontWeight: 600, color: '#475569' },
  input: { width: '100%', padding: '10px 14px', border: '1.5px solid rgba(0,0,0,0.1)', borderRadius: 12, fontSize: 14, color: '#1E293B', background: '#fff', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color 0.2s' },
  textarea: { width: '100%', padding: '10px 14px', border: '1.5px solid rgba(0,0,0,0.1)', borderRadius: 12, fontSize: 14, color: '#1E293B', background: '#fff', outline: 'none', fontFamily: 'inherit', resize: 'vertical', boxSizing: 'border-box' },
  modalFooter: { display: 'flex', justifyContent: 'flex-end', gap: 10, padding: '16px 24px 20px', borderTop: '1px solid #F1F5F9' },
  cancelBtn: { padding: '10px 20px', borderRadius: '999px', background: 'transparent', border: '1.5px solid rgba(0,0,0,0.1)', fontSize: 14, fontWeight: 600, color: '#475569', cursor: 'pointer', fontFamily: 'inherit' },
  saveBtn: { display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 24px', borderRadius: '999px', background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: '#fff', border: 'none', fontSize: 14, fontWeight: 600, cursor: 'pointer', boxShadow: '0 6px 18px rgba(255,107,53,0.25)', fontFamily: 'inherit' },
};

export default ManageBlogs;