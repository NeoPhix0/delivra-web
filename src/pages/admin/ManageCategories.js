import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaPlus, FaEdit, FaTrash, FaTimes, FaSync
} from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import { categoryService } from '../../services/api';
import AdminLayout from '../../components/layout/AdminLayout';
import GlobalBackButton from '../../components/common/GlobalBackButton';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const availableColors = ['#FF6B35', '#22C55E', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#EF4444', '#10B981', '#6366F1', '#14B8A6'];

const imageMap = {
  food:        'https://i.pinimg.com/736x/98/5f/bd/985fbd5ccb14790529a05f41b052cf4d.jpg',
  grocery:     'https://i.pinimg.com/736x/9e/bf/44/9ebf448ab105147e0f12ee824d45b1a4.jpg',
  documents:   'https://i.pinimg.com/736x/3a/44/8b/3a448b36f1117dfdef614bd11eed4409.jpg',
  electronics: 'https://i.pinimg.com/736x/2a/f9/0b/2af90bbded939670905d9dcb707f499d.jpg',
  clothing:    'https://i.pinimg.com/1200x/53/55/cf/5355cf7fa5d2746744e5e7a05c217b84.jpg',
  others:      'https://i.pinimg.com/736x/7f/44/9a/7f449aca8f4ac3be82875710c4f24c15.jpg',
};

const getDefaultImage = (name = '') => {
  const lower = name.toLowerCase();
  for (const [key, url] of Object.entries(imageMap)) {
    if (lower.includes(key)) return url;
  }
  return imageMap.others;
};

const emptyForm = { name: '', image_url: '', color: '#FF6B35', description: '' };

const ManageCategories = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const response = await categoryService.getAllCategories();
      console.log('ManageCategories RAW:', JSON.stringify(response, null, 2));
      const list = Array.isArray(response) ? response : (response.categories || []);
      setCategories(Array.isArray(list) ? list : []);
    } catch (error) {
      console.error('Failed to load categories:', error);
      showError('Failed to load categories');
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const handleAddCategory = () => { setEditingCategory(null); setFormData(emptyForm); setShowModal(true); };
  const handleEditCategory = (cat) => { setEditingCategory(cat); setFormData({ name: cat.name || '', image_url: cat.icon || '', color: cat.color || '#FF6B35', description: cat.description || '' }); setShowModal(true); };

  const handleDeleteCategory = async (categoryId) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      await categoryService.deleteCategory(categoryId);
      setCategories(prev => prev.filter(c => c.id !== categoryId));
      showSuccess('Category deleted successfully');
    } catch (error) {
      showError(error.response?.data?.message || 'Failed to delete category');
    }
  };

  const handleSaveCategory = async () => {
    if (!formData.name.trim()) { showError('Please enter a category name'); return; }
    setSaving(true);
    const payload = {
      name: formData.name.trim().toLowerCase(),
      displayName: formData.name.trim(),
      description: formData.description,
      icon: formData.image_url || getDefaultImage(formData.name),
      color: formData.color || '#FF6B35',
    };
    try {
      if (editingCategory) {
        const res = await categoryService.updateCategory(editingCategory.id, payload);
        const updated = res.category || res;
        setCategories(prev => prev.map(c => c.id === editingCategory.id ? { ...c, ...updated, ...payload } : c));
        showSuccess('Category updated successfully');
      } else {
        const res = await categoryService.createCategory(payload);
        const created = res.category || res;
        setCategories(prev => [...prev, created]);
        showSuccess('Category created successfully!');
      }
      setShowModal(false);
    } catch (error) {
      showError(error.response?.data?.message || 'Failed to save category');
    } finally { setSaving(false); }
  };

  if (loading) {
    return (
      <AdminLayout>
      <div style={styles.loadingContainer}><div style={styles.spinner}></div><p style={styles.loadingText}>Loading categories...</p><style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style></div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
    <div style={styles.container}>
      <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} style={styles.header}>
        <GlobalBackButton />
        <h1 style={styles.title}>Manage Categories</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={fetchCategories} style={styles.iconBtn}><FaSync size={14} /></button>
          <button onClick={handleAddCategory} style={styles.addBtn}><FaPlus size={14} /> Add</button>
        </div>
      </motion.div>

      {categories.length === 0 ? (
        <div style={styles.emptyCard}><div style={{ fontSize: 48, marginBottom: 12 }}>🏷️</div><h3>No categories yet</h3><p style={{ color: '#94A3B8', fontSize: 13 }}>Create your first category to get started</p></div>
      ) : (
        <div style={styles.categoriesWrapper}>
          <div style={styles.categoriesGrid}>
            {categories.map((cat, idx) => {
              const imgSrc = cat.image_url || cat.image || cat.icon || getDefaultImage(cat.name);
              return (
                <motion.div key={cat.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.06 }} whileHover={{ y: -4 }} style={styles.categoryCard}>
                  <div style={styles.cardImageWrapper}><img src={imgSrc} alt={cat.name} style={styles.cardImage} onError={(e) => { e.target.src = getDefaultImage(cat.name); }} /></div>
                  <div style={styles.cardContent}>
                    <div style={styles.cardHeader}><h3 style={styles.categoryName}>{cat.displayName || cat.name}</h3><div style={styles.categoryActions}><button onClick={() => handleEditCategory(cat)} style={styles.editBtn}><FaEdit size={12} /></button><button onClick={() => handleDeleteCategory(cat.id)} style={styles.deleteBtn}><FaTrash size={12} /></button></div></div>
                    <p style={styles.categoryDesc}>{cat.description || 'No description'}</p>
                    <div style={styles.cardFooter}><span style={styles.categoryStats}>📦 {cat._count?.deliveries || 0} orders</span><span style={{...styles.colorBadge, backgroundColor: cat.color || '#FF6B35'}}></span></div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {showModal && (
        <div style={styles.modalOverlay}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={styles.modal}>
            <div style={styles.modalHeader}><h3 style={{ margin: 0, fontSize: 17 }}>{editingCategory ? 'Edit Category' : 'Create New Category'}</h3><button onClick={() => setShowModal(false)} style={styles.modalClose}><FaTimes /></button></div>
            <div style={styles.modalBody}>
              <div style={styles.imagePreviewSection}><div style={styles.imagePreviewWrapper}><img src={formData.image_url || (formData.name ? getDefaultImage(formData.name) : 'https://via.placeholder.com/80')} alt="Preview" style={styles.imagePreview} onError={(e) => { e.target.src = getDefaultImage(formData.name); }} /></div></div>
              <div style={styles.inputGroup}><label style={styles.inputLabel}>Category Name *</label><input type="text" placeholder="e.g., Electronics, Grocery, Pharmacy" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} style={styles.input} /></div>
              <div style={styles.inputGroup}><label style={styles.inputLabel}>Image URL (Optional)</label><input type="text" placeholder="Leave empty for auto-generated image" value={formData.image_url} onChange={(e) => setFormData({ ...formData, image_url: e.target.value })} style={styles.input} /><p style={styles.helperText}>💡 Leave empty to use a default image based on the name</p></div>
              <div style={styles.inputGroup}><label style={styles.inputLabel}>Color Theme</label><div style={styles.colorGrid}>{availableColors.map(color => (<button key={color} onClick={() => setFormData({ ...formData, color })} style={{...styles.colorBtn, backgroundColor: color, border: formData.color === color ? '3px solid #1E293B' : '3px solid transparent'}} />))}</div></div>
              <div style={styles.inputGroup}><label style={styles.inputLabel}>Description</label><textarea rows="3" placeholder="Brief description..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} style={styles.textarea} /></div>
            </div>
            <div style={styles.modalFooter}><button onClick={() => setShowModal(false)} style={styles.cancelBtn}>Cancel</button><button onClick={handleSaveCategory} disabled={saving} style={{...styles.saveBtn, opacity: saving ? 0.7 : 1}}>{saving ? 'Saving...' : (editingCategory ? 'Update' : 'Create')}</button></div>
          </motion.div>
        </div>
      )}
    </div>
    </AdminLayout>
  );
};

const styles = {
  container: { minHeight: '100vh', background: 'var(--ds-bg)', padding: 'var(--ds-space-xl)', paddingBottom: 'var(--ds-space-xl)' },
  loadingContainer: { minHeight: '100vh', background: 'var(--ds-bg)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 16 },
  spinner: { width: 36, height: 36, border: '3px solid #F1F5F9', borderTop: '3px solid #FF6B35', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
  loadingText: { color: '#64748B', fontSize: 14 },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--ds-space-2xl)' },
  iconBtn: { background: '#fff', border: '1.5px solid rgba(0,0,0,0.08)', width: 38, height: 38, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#FF6B35' },
  title: { fontSize: 'var(--ds-font-xl)', fontWeight: 700, color: 'var(--ds-text)', margin: 0 },
  addBtn: { background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '999px', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 6px 18px rgba(255,107,53,0.25)', fontFamily: 'inherit' },
  emptyCard: { background: 'var(--ds-surface)', borderRadius: 'var(--ds-radius-lg)', padding: '48px 24px', textAlign: 'center', boxShadow: 'var(--ds-shadow-md)' },
  categoriesWrapper: { background: 'var(--ds-surface)', borderRadius: 'var(--ds-radius-lg)', padding: 'var(--ds-space-2xl)', marginBottom: 'var(--ds-space-xl)', boxShadow: 'var(--ds-shadow-md)', border: '1px solid rgba(255,107,53,0.15)' },
  categoriesGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--ds-space-2xl)' },
  categoryCard: { background: 'var(--ds-surface)', borderRadius: 'var(--ds-radius-lg)', overflow: 'hidden', boxShadow: 'var(--ds-shadow-md)', transition: 'all var(--ds-transition-md)', cursor: 'pointer', border: '1px solid var(--ds-border-light)' },
  cardImageWrapper: { height: 140, overflow: 'hidden' },
  cardImage: { width: '100%', height: '100%', objectFit: 'cover' },
  cardContent: { padding: 'var(--ds-space-lg)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--ds-space-sm)' },
  categoryName: { fontSize: 'var(--ds-font-lg)', fontWeight: 700, color: 'var(--ds-text)', margin: 0 },
  categoryActions: { display: 'flex', gap: 6 },
  editBtn: { background: '#EFF6FF', border: 'none', width: 28, height: 28, borderRadius: 8, cursor: 'pointer', color: '#3B82F6', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  deleteBtn: { background: '#FEF2F2', border: 'none', width: 28, height: 28, borderRadius: 8, cursor: 'pointer', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  categoryDesc: { fontSize: 'var(--ds-font-xs)', color: 'var(--ds-muted)', marginBottom: 'var(--ds-space-md)', lineHeight: 1.4 },
  cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  categoryStats: { fontSize: 'var(--ds-font-xs)', color: 'var(--ds-muted-light)' },
  colorBadge: { width: 12, height: 12, borderRadius: '50%' },

  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 },
  modal: { width: '100%', maxWidth: 480, background: '#fff', borderRadius: 20, boxShadow: '0 24px 64px rgba(0,0,0,0.15)', overflow: 'hidden' },
  modalHeader: { padding: '20px 24px 16px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 },
  modalClose: { border: 'none', background: 'transparent', color: '#94A3B8', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 },
  modalBody: { padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14, maxHeight: '65vh', overflowY: 'auto' },
  modalFooter: { display: 'flex', justifyContent: 'flex-end', gap: 10, padding: '16px 24px 20px', borderTop: '1px solid #F1F5F9' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: 6 },
  inputLabel: { fontSize: 13, fontWeight: 600, color: '#475569' },
  input: { width: '100%', padding: '10px 14px', border: '1.5px solid rgba(0,0,0,0.1)', borderRadius: 12, fontSize: 14, color: '#1E293B', background: '#fff', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' },
  textarea: { width: '100%', padding: '10px 14px', border: '1.5px solid rgba(0,0,0,0.1)', borderRadius: 12, fontSize: 14, color: '#1E293B', background: '#fff', outline: 'none', fontFamily: 'inherit', resize: 'vertical', boxSizing: 'border-box' },
  helperText: { margin: '4px 0 0', fontSize: 11, color: '#94A3B8' },
  colorGrid: { display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  colorBtn: { width: 30, height: 30, borderRadius: '50%', cursor: 'pointer', transition: 'transform 0.15s', flexShrink: 0 },
  cancelBtn: { padding: '10px 20px', borderRadius: '999px', background: 'transparent', border: '1.5px solid rgba(0,0,0,0.1)', fontSize: 14, fontWeight: 600, color: '#475569', cursor: 'pointer', fontFamily: 'inherit' },
  saveBtn: { display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 24px', borderRadius: '999px', background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: '#fff', border: 'none', fontSize: 14, fontWeight: 600, cursor: 'pointer', boxShadow: '0 6px 18px rgba(255,107,53,0.25)', fontFamily: 'inherit' },
  imagePreviewSection: { display: 'flex', justifyContent: 'center', paddingBottom: 4 },
  imagePreviewWrapper: { width: 72, height: 72, borderRadius: 14, overflow: 'hidden', border: '2px solid #F1F5F9', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' },
  imagePreview: { width: '100%', height: '100%', objectFit: 'cover' },
};

export default ManageCategories;