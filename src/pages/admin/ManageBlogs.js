import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaPlus, FaEdit, FaTrash, FaTimes, FaSpinner, FaGlobe, FaCheckCircle, FaSync } from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import { blogService } from '../../services/api';
import AdminLayout from '../../components/layout/AdminLayout';
import GlobalBackButton from '../../components/common/GlobalBackButton';

const defaultForm = { title: '', excerpt: '', content: '', author: '', image: '', published: true };

const formatDate = (iso) => { if (!iso) return ''; return new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }); };

const ManageBlogs = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [formData, setFormData] = useState(defaultForm);
  const [saving, setSaving] = useState(false);

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await blogService.getPosts();
      setPosts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      showError('Unable to load posts');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleOpenCreate = () => { setEditingPost(null); setFormData(defaultForm); setShowModal(true); };
  const handleOpenEdit = (post) => {
    setEditingPost(post);
    setFormData({ title: post.title || '', excerpt: post.excerpt || '', content: post.content || '', author: post.author || '', image: post.image || '', published: post.published !== false });
    setShowModal(true);
  };

  const handleDelete = async (post) => {
    if (!window.confirm('Permanently delete this post?')) return;
    try {
      await blogService.deletePost(post.id);
      setPosts(p => p.filter(item => item.id !== post.id));
      showSuccess('Post deleted');
    } catch (err) { showError('Error deleting post'); }
  };

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.content.trim()) { showError('Title and content are required'); return; }
    try {
      setSaving(true);
      if (editingPost) { await blogService.updatePost(editingPost.id, formData); showSuccess('Post updated'); }
      else { await blogService.createPost(formData); showSuccess('Post created'); }
      setShowModal(false);
      fetchPosts();
    } catch (err) { showError('Error saving post'); }
    finally { setSaving(false); }
  };

  const handleChange = (field, value) => { setFormData((prev) => ({ ...prev, [field]: value })); };

  return (
    <AdminLayout>
    <div style={styles.container}>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} style={styles.header}>
        <GlobalBackButton />
        <div><h1 style={styles.title}>Blog</h1><p style={styles.subtitle}>Manage Delivra blog posts</p></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={fetchPosts} style={{ ...styles.addButton, background: 'white', color: '#FF6B35', boxShadow: 'none', border: '1px solid #E2E8F0', padding: '10px' }}><FaSync size={13} /></button>
          <button type="button" onClick={handleOpenCreate} style={styles.addButton}><FaPlus size={12} /> New Post</button>
        </div>
      </motion.div>

      {loading ? (
        <div style={styles.loadingSection}><FaSpinner size={28} style={{ animation: 'spin 1s linear infinite' }} /><span style={styles.loadingText}>Loading posts…</span></div>
      ) : (
        <div style={styles.grid}>
          {posts.length === 0 ? (
            <div style={styles.emptyState}><FaGlobe size={36} color="#FF6B35" /><p>No posts found. Create the first blog post.</p></div>
          ) : (
            posts.map((post, index) => (
              <motion.div key={post.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} style={styles.card}>
                <div style={styles.cardHeader}>
                  <div>
                    {post.image && <img src={post.image} alt={post.title} style={styles.cardImage} onError={(e) => { e.target.style.display = 'none'; }} />}
                    <h3 style={styles.cardTitle}>{post.title}</h3>
                  </div>
                  <div style={styles.cardActions}>
                    <button type="button" onClick={() => handleOpenEdit(post)} style={styles.actionBtn}><FaEdit size={12} /></button>
                    <button type="button" onClick={() => handleDelete(post)} style={styles.actionBtnDelete}><FaTrash size={12} /></button>
                  </div>
                </div>
                <p style={styles.cardExcerpt}>{post.excerpt || post.content?.substring(0, 150) || ''}</p>
                <div style={styles.cardMeta}>
                  <span>{post.author || 'Author'}</span>
                  <span>{formatDate(post.created_at)}</span>
                </div>
                <div style={styles.cardFooter}>
                  <span style={styles.statusBadge(post.published)}>{post.published ? 'Published' : 'Draft'}</span>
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
              <div><h3 style={styles.modalTitle}>{editingPost ? 'Edit Post' : 'New Post'}</h3></div>
              <button type="button" onClick={() => setShowModal(false)} style={styles.closeModal}><FaTimes size={14} /></button>
            </div>
            <div style={styles.modalBody}>
              <div style={styles.fieldGroup}><label style={styles.label}>Title *</label><input style={styles.input} value={formData.title} onChange={(e) => handleChange('title', e.target.value)} placeholder="Post title" /></div>
              <div style={styles.fieldGroup}><label style={styles.label}>Excerpt</label><textarea style={styles.textarea} value={formData.excerpt} onChange={(e) => handleChange('excerpt', e.target.value)} placeholder="Short summary" rows={3} /></div>
              <div style={styles.fieldGroup}><label style={styles.label}>Content *</label><textarea style={styles.textarea} value={formData.content} onChange={(e) => handleChange('content', e.target.value)} placeholder="Full post content" rows={8} /></div>
              <div style={styles.formRow}>
                <div style={{ ...styles.fieldGroup, flex: 1, marginRight: '12px' }}><label style={styles.label}>Author</label><input style={styles.input} value={formData.author} onChange={(e) => handleChange('author', e.target.value)} placeholder="Delivra Team" /></div>
                <div style={{ ...styles.fieldGroup, flex: 1 }}><label style={styles.label}>Image URL</label><input style={styles.input} value={formData.image} onChange={(e) => handleChange('image', e.target.value)} placeholder="https://..." /></div>
              </div>
              <div style={styles.checkboxRow}>
                <label style={styles.checkboxLabel}><input type="checkbox" checked={formData.published} onChange={(e) => handleChange('published', e.target.checked)} /> Published</label>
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
  cardImage: { width: '100%', height: 120, objectFit: 'cover', borderRadius: 'var(--ds-radius-sm)', marginBottom: 'var(--ds-space-sm)' },
  cardTitle: { margin: 0, fontSize: 'var(--ds-font-lg)', fontWeight: 700, color: 'var(--ds-text)' },
  cardActions: { display: 'flex', gap: 'var(--ds-space-sm)' },
  actionBtn: { border: '1px solid var(--ds-border)', background: 'var(--ds-surface)', color: 'var(--ds-text-secondary)', padding: '10px', borderRadius: 'var(--ds-radius-sm)', cursor: 'pointer' },
  actionBtnDelete: { border: '1px solid #FECACA', background: '#FEF2F2', color: '#B91C1C', padding: '10px', borderRadius: 'var(--ds-radius-sm)', cursor: 'pointer' },
  cardExcerpt: { color: 'var(--ds-text-secondary)', fontSize: 'var(--ds-font-md)', lineHeight: 1.7, minHeight: 48 },
  cardMeta: { display: 'flex', flexWrap: 'wrap', gap: 'var(--ds-space-md)', color: 'var(--ds-muted)', fontSize: 'var(--ds-font-base)' },
  cardFooter: { display: 'flex', gap: 'var(--ds-space-sm)', flexWrap: 'wrap' },
  statusBadge: (published) => ({ padding: '6px 10px', borderRadius: 'var(--ds-radius-full)', fontSize: 'var(--ds-font-sm)', fontWeight: 600, color: published ? 'var(--ds-success)' : 'var(--ds-text-secondary)', background: published ? 'var(--ds-success-bg)' : 'var(--ds-bg)' }),
  emptyState: { gridColumn: '1 / -1', minHeight: '200px', border: '1px dashed var(--ds-border)', borderRadius: 'var(--ds-radius-lg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 'var(--ds-space-md)', color: 'var(--ds-text-secondary)', background: 'var(--ds-surface)' },
  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 },
  modal: { width: '100%', maxWidth: 860, background: '#fff', borderRadius: 20, boxShadow: '0 24px 64px rgba(0,0,0,0.15)', overflow: 'hidden' },
  modalHeader: { padding: '20px 24px 16px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 },
  modalTitle: { margin: 0, fontSize: 18, fontWeight: 700, color: '#1E293B' },
  closeModal: { border: 'none', background: 'transparent', color: '#94A3B8', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  modalBody: { padding: '20px 24px', display: 'grid', gap: 14, maxHeight: '65vh', overflowY: 'auto' },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: 6 },
  formRow: { display: 'flex', gap: 12, flexWrap: 'wrap' },
  label: { fontSize: 13, fontWeight: 600, color: '#475569' },
  input: { width: '100%', padding: '10px 14px', border: '1.5px solid rgba(0,0,0,0.1)', borderRadius: 12, fontSize: 14, color: '#1E293B', background: '#fff', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' },
  textarea: { width: '100%', padding: '10px 14px', border: '1.5px solid rgba(0,0,0,0.1)', borderRadius: 12, fontSize: 14, color: '#1E293B', background: '#fff', outline: 'none', fontFamily: 'inherit', resize: 'vertical', boxSizing: 'border-box' },
  checkboxRow: { display: 'flex', alignItems: 'center', gap: 8 },
  checkboxLabel: { fontSize: 13, fontWeight: 600, color: '#475569', display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' },
  modalFooter: { display: 'flex', justifyContent: 'flex-end', gap: 10, padding: '16px 24px 20px', borderTop: '1px solid #F1F5F9' },
  cancelBtn: { padding: '10px 20px', borderRadius: '999px', background: 'transparent', border: '1.5px solid rgba(0,0,0,0.1)', fontSize: 14, fontWeight: 600, color: '#475569', cursor: 'pointer', fontFamily: 'inherit' },
  saveBtn: { display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 24px', borderRadius: '999px', background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: '#fff', border: 'none', fontSize: 14, fontWeight: 600, cursor: 'pointer', boxShadow: '0 6px 18px rgba(255,107,53,0.25)', fontFamily: 'inherit' },
};

export default ManageBlogs;