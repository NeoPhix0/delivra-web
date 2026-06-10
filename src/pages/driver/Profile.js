import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaUser, FaEnvelope, FaPhone, FaCalendarAlt, FaSignOutAlt, FaEdit, FaSave, FaTimes } from 'react-icons/fa';
import Avatar from 'react-avatar';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { driverService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DashboardShell from '../../components/layout/DashboardShell';
import GlobalBackButton from '../../components/common/GlobalBackButton';
import { formatDate } from '../../utils/formatters';

const DriverProfile = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState({ name: '', email: '', phone: '', avatar: '👤', joinDate: '' });
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ name: '', phone: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await driverService.getProfile();
        const profile = response.profile || response;
        const data = {
          name: profile.full_name || localStorage.getItem('userName') || 'Driver',
          email: profile.email || localStorage.getItem('userEmail') || '',
          phone: profile.phone || '',
          avatar: profile.avatar || '👤',
          joinDate: profile.created_at ? formatDate(profile.created_at) : 'January 2024'
        };
        setUserData(data);
        setEditData({ name: data.name, phone: data.phone });
      } catch {
        const data = {
          name: localStorage.getItem('userName') || 'Driver',
          email: localStorage.getItem('userEmail') || '',
          phone: localStorage.getItem('userPhone') || '',
          avatar: '👤',
          joinDate: 'January 2024'
        };
        setUserData(data);
        setEditData({ name: data.name, phone: data.phone });
      } finally { setLoading(false); }
    };
    fetchProfile();
  }, []);

  const handleSave = async () => {
    if (!editData.name.trim()) { showError('Name is required'); return; }
    setSaving(true);
    try {
      await driverService.updateProfile({ full_name: editData.name, phone: editData.phone });
      setUserData(prev => ({ ...prev, name: editData.name, phone: editData.phone }));
      localStorage.setItem('userName', editData.name);
      setIsEditing(false);
      showSuccess('Profile updated successfully');
    } catch { showError('Failed to update profile'); }
    finally { setSaving(false); }
  };

  const { logout } = useAuth();
  const handleLogout = () => { logout(); navigate('/login'); };

  if (loading) {
    return (
      <DashboardShell>
      <div style={styles.container}>
        <Skeleton circle height={100} width={100} style={{ margin: '0 auto' }} />
        <Skeleton height={30} width={200} style={{ margin: '16px auto' }} />
      </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell>
    <div style={styles.container}>
      <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} style={styles.header}>
        <GlobalBackButton />
        <h1 style={styles.title}>Driver Profile</h1>
        <div style={styles.placeholder}></div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={styles.avatarSection}>
        <div style={styles.avatarWrapper}>
          {userData.avatar && userData.avatar !== '👤' ? (
            <img src={userData.avatar} alt={userData.name} style={{...styles.avatar, objectFit: 'cover', borderRadius: '50%'}} />
          ) : null}
          <div style={{display: userData.avatar && userData.avatar !== '👤' ? 'none' : 'flex', ...styles.avatarFallback}}>
            <Avatar name={userData.name} size="100" round color="#FF6B35" />
          </div>
        </div>
        <h2 style={styles.userName}>{userData.name}</h2>
        <p style={styles.joinDate}><FaCalendarAlt size={12} /> Member since {userData.joinDate}</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={styles.infoSection}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ ...styles.sectionTitle, marginBottom: 0 }}>Personal Information</h3>
          {!isEditing ? (
            <button onClick={() => setIsEditing(true)} style={styles.editBtn}><FaEdit size={13} /> Edit</button>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setIsEditing(false)} style={styles.cancelBtn}><FaTimes size={13} /></button>
              <button onClick={handleSave} disabled={saving} style={styles.saveBtn}><FaSave size={13} /> {saving ? 'Saving…' : 'Save'}</button>
            </div>
          )}
        </div>

        {isEditing ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={styles.fieldGroup}>
              <label style={styles.fieldLabel}><FaUser size={13} color="#FF6B35" /> Full Name</label>
              <input value={editData.name} onChange={e => setEditData(p => ({ ...p, name: e.target.value }))} style={styles.input} placeholder="Full name" />
            </div>
            <div style={styles.fieldGroup}>
              <label style={styles.fieldLabel}><FaPhone size={13} color="#FF6B35" /> Phone</label>
              <input value={editData.phone} onChange={e => setEditData(p => ({ ...p, phone: e.target.value }))} style={styles.input} placeholder="+213 555 000 000" />
            </div>
            <div style={styles.infoRow}><div style={styles.infoLabel}><FaEnvelope size={16} color="#FF6B35" /> Email</div><div style={styles.infoValue}>{userData.email}</div></div>
          </div>
        ) : (
          <>
            <div style={styles.infoRow}><div style={styles.infoLabel}><FaUser size={16} color="#FF6B35" /> Full Name</div><div style={styles.infoValue}>{userData.name || '—'}</div></div>
            <div style={styles.infoRow}><div style={styles.infoLabel}><FaEnvelope size={16} color="#FF6B35" /> Email</div><div style={styles.infoValue}>{userData.email || '—'}</div></div>
            <div style={styles.infoRow}><div style={styles.infoLabel}><FaPhone size={16} color="#FF6B35" /> Phone</div><div style={styles.infoValue}>{userData.phone || '—'}</div></div>
          </>
        )}
      </motion.div>

      <motion.button initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleLogout} style={styles.logoutBtn}><FaSignOutAlt size={18} /> Logout</motion.button>
    </div>
    </DashboardShell>
  );
};

const styles = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #FFF5F0 0%, #FFE8E0 100%)', padding: '20px', paddingBottom: '90px' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' },
  title: { fontSize: '22px', color: '#1A1A2E', margin: 0, fontWeight: '600' },
  placeholder: { width: '40px' },
  avatarSection: { textAlign: 'center', marginBottom: '24px' },
  avatarWrapper: { position: 'relative', display: 'inline-block' },
  avatar: { border: '3px solid #FF6B35', boxShadow: '0 8px 20px rgba(255,107,53,0.2)', width: '100px', height: '100px' },
  avatarFallback: { width: '100px', height: '100px', alignItems: 'center', justifyContent: 'center' },
  userName: { fontSize: '24px', color: '#1A1A2E', marginTop: '16px', marginBottom: '4px', fontWeight: '700' },
  joinDate: { fontSize: '12px', color: '#999', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' },
  infoSection: { background: 'white', borderRadius: '24px', padding: '24px', marginBottom: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' },
  sectionTitle: { fontSize: '18px', color: '#1A1A2E', marginBottom: '20px', fontWeight: '600' },
  infoRow: { display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid #F0F0F0' },
  infoLabel: { color: '#666', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' },
  infoValue: { color: '#1A1A2E', fontSize: '14px', fontWeight: '500' },
  logoutBtn: { width: '100%', background: '#FF4444', color: 'white', border: 'none', padding: '14px', borderRadius: '40px', fontSize: '16px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
  editBtn: { display: 'flex', alignItems: 'center', gap: 6, padding: '7px 16px', background: 'rgba(255,107,53,0.08)', border: '1px solid rgba(255,107,53,0.2)', color: '#FF6B35', borderRadius: 30, fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  saveBtn: { display: 'flex', alignItems: 'center', gap: 6, padding: '7px 16px', background: 'linear-gradient(135deg,#FF6B35,#E85D2E)', border: 'none', color: 'white', borderRadius: 30, fontSize: 13, fontWeight: 600, cursor: 'pointer', opacity: 1 },
  cancelBtn: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, background: '#F1F5F9', border: 'none', color: '#64748B', borderRadius: '50%', cursor: 'pointer' },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: 6 },
  fieldLabel: { fontSize: 12, fontWeight: 600, color: '#64748B', display: 'flex', alignItems: 'center', gap: 6 },
  input: { padding: '10px 14px', border: '1.5px solid rgba(0,0,0,0.1)', borderRadius: 12, fontSize: 14, color: '#1A1A2E', background: '#fff', outline: 'none', fontFamily: 'inherit', width: '100%', boxSizing: 'border-box' },
};

export default DriverProfile;