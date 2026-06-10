import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaSearch, FaEnvelope, FaCalendarAlt, FaBan, FaEdit, FaCheck, FaTimes, FaPlus, FaUser, FaLock, FaTrash, FaSync } from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import { adminService } from '../../services/api';
import AdminLayout from '../../components/layout/AdminLayout';
import GlobalBackButton from '../../components/common/GlobalBackButton';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate as fmtDate } from '../../utils/formatters';

const roleBadgeVariant = (role) => {
  if (role === 'admin') return 'error';
  if (role === 'driver') return 'warning';
  return 'info';
};

const EMPTY_FORM = { name: '', email: '', role: 'client', password: '' };

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await adminService.getUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch {
      showError('Unable to load users');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const filteredUsers = users.filter(u =>
    (u.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleToggleStatus = async (id, isActive) => {
    setActionLoading(id);
    try {
      if (isActive) { await adminService.blockUser(id); showSuccess('User blocked'); }
      else { await adminService.unblockUser(id); showSuccess('User unblocked'); }
      setUsers(prev => prev.map(u => u.id === id ? { ...u, is_active: !u.is_active } : u));
    } catch { showError('Error changing status'); }
    finally { setActionLoading(null); }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Permanently delete this user?')) return;
    setActionLoading(id);
    try {
      await adminService.deleteUser(id);
      showSuccess('User deleted');
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch { showError('Error deleting user'); }
    finally { setActionLoading(null); }
  };

  const handleAddUser = (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim()) return setFormError('Name is required.');
    if (!form.email.trim() || !form.email.includes('@')) return setFormError('Invalid email.');
    if (users.some(u => u.email === form.email.trim())) return setFormError('Email already exists.');
    if (form.password.length < 6) return setFormError('Password must be at least 6 characters.');
    setSaving(true);
    setTimeout(() => {
      const newUser = { id: Date.now(), full_name: form.name.trim(), email: form.email.trim(), role: form.role.toUpperCase(), is_active: true, created_at: new Date().toISOString() };
      setUsers(prev => [newUser, ...prev]);
      setSaving(false);
      setShowModal(false);
      showSuccess(`User "${newUser.full_name}" added`);
    }, 700);
  };

  if (loading) {
    return (
      <AdminLayout>
        <LoadingSpinner message="Loading users…" />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div style={{ padding: 20, background: 'var(--ds-bg)', minHeight: '100vh' }}>
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--ds-space-xl)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <GlobalBackButton />
            <h1 style={{ fontSize: 'var(--ds-font-xl)', fontWeight: 700, color: 'var(--ds-text)', margin: 0 }}>Users</h1>
            <div style={{ background: 'var(--ds-primary)', color: 'white', minWidth: 28, height: 28, borderRadius: 'var(--ds-radius-full)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 'bold', padding: '0 8px' }}>{users.length}</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={fetchUsers} style={{...styles.iconBtnSmall, color: '#64748B'}} title="Refresh"><FaSync size={13} /></button>
            <button onClick={() => { setForm(EMPTY_FORM); setFormError(''); setShowModal(true); }} style={styles.addBtn}><FaPlus size={12} /> Add</button>
          </div>
        </motion.div>

        <div style={{ marginBottom: 'var(--ds-space-xl)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--ds-surface)', padding: '12px 16px', borderRadius: 'var(--ds-radius-full)', boxShadow: 'var(--ds-shadow-sm)', border: '1px solid var(--ds-border)' }}>
            <FaSearch size={14} color="var(--ds-muted-light)" />
            <input type="text" placeholder="Search users..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              style={{ border: 'none', outline: 'none', fontSize: 14, flex: 1, color: 'var(--ds-text)', background: 'transparent' }} />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-space-md)' }}>
          <AnimatePresence>
            {filteredUsers.map((user, idx) => {
              const displayName = user.full_name || 'User';
              const userRole = (user.role || '').toLowerCase();
              const isActive = user.is_active !== false;
              const joinedDate = fmtDate(user.created_at);
              return (
                <motion.div key={user.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ delay: idx * 0.04 }}>
                  <Card variant="outlined">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg, var(--ds-primary), var(--ds-primary-dark))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 'bold', flexShrink: 0 }}>{displayName.charAt(0)}</div>
                        <div>
                          <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--ds-text)' }}>{displayName}</div>
                          <div style={{ fontSize: 11, color: 'var(--ds-muted)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}><FaEnvelope size={10} /> {user.email || '—'}</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                            <Badge variant={roleBadgeVariant(userRole)}>{userRole}</Badge>
                            <span style={{ fontSize: 10, color: 'var(--ds-muted-light)', display: 'flex', alignItems: 'center', gap: 4 }}><FaCalendarAlt size={10} /> {joinedDate}</span>
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <Badge variant={isActive ? 'success' : 'error'}>{isActive ? <FaCheck size={10} /> : <FaTimes size={10} />} {isActive ? 'active' : 'blocked'}</Badge>
                        <button onClick={() => handleToggleStatus(user.id, isActive)} disabled={actionLoading === user.id} title={isActive ? 'Block' : 'Unblock'} style={{ ...styles.iconBtn, color: isActive ? 'var(--ds-error)' : 'var(--ds-success)' }}><FaBan size={13} /></button>
                        <button onClick={() => handleDeleteUser(user.id)} disabled={actionLoading === user.id} title="Delete" style={{ ...styles.iconBtn, color: 'var(--ds-error)' }}><FaTrash size={13} /></button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {filteredUsers.length === 0 && <EmptyState icon="👥" title="No users found" message={searchTerm ? `No users matching "${searchTerm}"` : 'No users have been registered yet.'} />}
        </div>
      </div>

      <AnimatePresence>{showModal && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)} style={styles.backdrop}>
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 16 }} transition={{ type: 'spring', damping: 25, stiffness: 300 }} onClick={e => e.stopPropagation()} style={styles.modal}>
            <div style={styles.modalHeader}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: 'var(--ds-text)' }}>Add User</h2>
              <button onClick={() => setShowModal(false)} style={styles.closeBtn}><FaTimes size={14} /></button>
            </div>
            <form onSubmit={handleAddUser} style={styles.modalForm}>
              <div style={styles.field}><label style={styles.label}>Full Name</label><div className="input-with-icon"><FaUser className="input-icon" /><input type="text" placeholder="e.g. Amina Benali" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div></div>
              <div style={styles.field}><label style={styles.label}>Email</label><div className="input-with-icon"><FaEnvelope className="input-icon" /><input type="email" placeholder="user@delivra.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></div></div>
              <div style={styles.field}><label style={styles.label}>Password</label><div className="input-with-icon"><FaLock className="input-icon" /><input type="password" placeholder="Min. 6 characters" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required /></div></div>
              <div style={styles.field}><label style={styles.label}>Role</label><div style={{ display: 'flex', gap: 8 }}>{['client', 'driver', 'admin'].map(role => (
                <button key={role} type="button" onClick={() => setForm({ ...form, role })} style={{ ...styles.roleBtn, ...(form.role === role ? styles.roleBtnActive : {}) }}>{role}</button>
              ))}</div></div>
              {formError && <div style={styles.errorBox}>{formError}</div>}
              <div style={styles.modalActions}>
                <button type="button" onClick={() => setShowModal(false)} style={styles.cancelBtn}>Cancel</button>
                <button type="submit" style={styles.submitBtn} disabled={saving}>{saving ? 'Creating...' : <><FaPlus size={12} /> Create</>}</button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>
    </AdminLayout>
  );
};

const styles = {
  loadingContainer: { minHeight: '100vh', background: 'var(--ds-bg)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 'var(--ds-space-lg)' },
  addBtn: { display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: '999px', background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: '#fff', border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer', boxShadow: '0 6px 18px rgba(255,107,53,0.25)', fontFamily: 'inherit' },
  iconBtn: { background: 'transparent', border: 'none', cursor: 'pointer', padding: 6, borderRadius: 8, display: 'flex', alignItems: 'center' },
  iconBtnSmall: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, background: 'white', border: '1px solid #E2E8F0', borderRadius: '50%', cursor: 'pointer' },
  backdrop: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 },
  modal: { background: '#fff', borderRadius: 20, width: 'min(480px, 100%)', boxShadow: '0 24px 64px rgba(0,0,0,0.15)', overflow: 'hidden' },
  modalHeader: { padding: '20px 24px 16px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 },
  closeBtn: { background: 'transparent', border: 'none', cursor: 'pointer', color: '#94A3B8', padding: 6, borderRadius: 8, display: 'flex', alignItems: 'center', fontFamily: 'inherit' },
  modalForm: { padding: '20px 24px 24px', display: 'flex', flexDirection: 'column', gap: 16 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 13, fontWeight: 600, color: '#475569' },
  roleBtn: { flex: 1, padding: '9px 12px', borderRadius: '999px', background: '#fff', border: '1.5px solid rgba(0,0,0,0.1)', fontSize: 13, fontWeight: 600, color: '#475569', cursor: 'pointer', textTransform: 'capitalize', fontFamily: 'inherit' },
  roleBtnActive: { background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', borderColor: 'transparent', color: '#fff', boxShadow: '0 4px 12px rgba(255,107,53,0.25)' },
  errorBox: { background: '#FEE2E2', color: '#EF4444', padding: '10px 14px', borderRadius: 12, fontSize: 13, fontWeight: 500, border: '1px solid rgba(239,68,68,0.2)' },
  modalActions: { display: 'flex', gap: 10, marginTop: 4 },
  cancelBtn: { flex: 1, padding: '11px 16px', borderRadius: '999px', background: 'transparent', border: '1.5px solid rgba(0,0,0,0.1)', fontSize: 14, fontWeight: 600, color: '#475569', cursor: 'pointer', fontFamily: 'inherit' },
  submitBtn: { flex: 2, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '11px 20px', borderRadius: '999px', background: 'linear-gradient(135deg, #FF6B35, #E85D2E)', color: '#fff', border: 'none', fontSize: 14, fontWeight: 600, cursor: 'pointer', boxShadow: '0 6px 18px rgba(255,107,53,0.25)', fontFamily: 'inherit' },
};

export default ManageUsers;