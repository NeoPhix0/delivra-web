import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaUser, FaEnvelope, FaPhone, FaCalendarAlt, FaEdit, FaSave, FaTimes, 
  FaSignOutAlt, FaBox, FaCheckCircle, FaStar,
  FaArrowLeft, FaCamera
} from 'react-icons/fa';
import Avatar from 'react-avatar';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { userService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ClientLayout from '../../components/layout/ClientLayout';
import GlobalBackButton from '../../components/common/GlobalBackButton';

const Profile = () => {
  const navigate = useNavigate();
  const fileInputRef = React.useRef(null);
  const [userData, setUserData] = useState({
    name: '',
    email: '',
    phone: '',
    avatar: '👤',
    joinDate: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [loading, setLoading] = useState(true);
  const [stats] = useState({
    totalOrders: 0,
    completedOrders: 0,
    averageRating: 0
  });
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await userService.getProfile();
        const user = response.user || response;
        console.log('Profile loaded:', user);
        
        const avatarUrl = user.profile_picture || null;
        
        setUserData({
          id: user.id,
          name: user.full_name || localStorage.getItem('userName') || 'User',
          email: user.email || localStorage.getItem('userEmail') || '',
          phone: user.phone || '+213 555 123 456',
          avatar: avatarUrl,
          joinDate: new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) || 'January 2024'
        });
        
        setEditData({
          name: user.full_name || '',
          email: user.email || '',
          phone: user.phone || ''
        });
        
        // Mettre à jour localStorage avec les dernières données
        if (user.full_name) localStorage.setItem('userName', user.full_name);
        if (user.phone) localStorage.setItem('userPhone', user.phone);
        
      } catch (error) {
        console.error('Failed to load profile:', error);
        // Fallback sur localStorage
        const name = localStorage.getItem('userName') || 'User';
        const email = localStorage.getItem('userEmail') || '';
        const phone = localStorage.getItem('userPhone') || '+213 555 123 456';
        
        setUserData({
          name: name,
          email: email,
          phone: phone,
          avatar: '👤',
          joinDate: 'January 2024'
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchProfile();
  }, []);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditData({
      name: userData.name,
      email: userData.email,
      phone: userData.phone
    });
  };

  const handleSaveEdit = async () => {
    if (!editData.name || !editData.email) {
      showError('Name and email are required');
      return;
    }
    
    try {
      await userService.updateProfile({
        full_name: editData.name,
        phone: editData.phone
      });
      
      setUserData({
        ...userData,
        name: editData.name,
        email: editData.email,
        phone: editData.phone
      });
      
      setIsEditing(false);
      showSuccess('Profile updated successfully!');
    } catch (error) {
      showError(error.response?.data?.message || 'Failed to update profile');
    }
  };

  const handleChange = (e) => {
    setEditData({
      ...editData,
      [e.target.name]: e.target.value
    });
  };

  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Vérifier le type de fichier
    if (!file.type.startsWith('image/')) {
      showError('Please select an image file');
      return;
    }

    // Vérifier la taille (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      showError('Image size should be less than 5MB');
      return;
    }

    setUploadingAvatar(true);

    try {
      const formData = new FormData();
      formData.append('profilePicture', file);

      const response = await userService.uploadProfilePicture(formData);
      
      console.log('Upload response:', response);
      const imageUrl = response.profile_picture || URL.createObjectURL(file);
      console.log('Setting avatar to:', imageUrl);
      
      setUserData(prev => ({
        ...prev,
        avatar: imageUrl
      }));
      
      showSuccess('Profile picture updated successfully!');
    } catch (error) {
      console.error('Upload error:', error);
      showError(error.response?.data?.message || 'Failed to upload profile picture');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.5, type: 'spring' }
    })
  };

  if (loading) {
    return (
      <ClientLayout>
      <div style={styles.container}>
        <div style={styles.header}>
          <Skeleton circle height={100} width={100} style={{ margin: '0 auto' }} />
          <Skeleton height={30} width={200} style={{ margin: '16px auto' }} />
          <Skeleton height={20} width={150} style={{ margin: '0 auto' }} />
        </div>
        <div style={styles.statsSection}>
          <Skeleton height={80} style={{ borderRadius: 16 }} />
          <Skeleton height={80} style={{ borderRadius: 16 }} />
          <Skeleton height={80} style={{ borderRadius: 16 }} />
        </div>
        <Skeleton height={300} style={{ borderRadius: 20, marginTop: 20 }} />
      </div>
      </ClientLayout>
    );
  }

  return (
    <ClientLayout>
    <div style={styles.container}>
      {/* Header with Back Button */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        style={styles.header}
      >
        <GlobalBackButton />
        <h1 style={styles.title}>My Profile</h1>
        <div style={styles.placeholder}></div>
      </motion.div>

      {/* Avatar Section */}
      <motion.div
        custom={0}
        initial="hidden"
        animate="visible"
        variants={cardVariants}
        style={styles.avatarSection}
      >
        <div style={styles.avatarWrapper} onClick={handleAvatarClick}>
          {userData.avatar && userData.avatar !== '👤' ? (
            <img 
              src={userData.avatar}
              alt={userData.name}
              style={{...styles.avatar, objectFit: 'cover', borderRadius: '50%'}}
              onError={(e) => {
                console.error('Image failed to load:', userData.avatar);
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
          ) : null}
          <div style={{display: userData.avatar && userData.avatar !== '👤' ? 'none' : 'flex', ...styles.avatarFallback}}>
            <Avatar 
              name={userData.name} 
              email={userData.email}
              size="100" 
              round={true}
              color="#FF6B35"
            />
          </div>
          <motion.div
            whileHover={{ scale: 1.1 }}
            style={styles.cameraIcon}
          >
            {uploadingAvatar ? (
              <span style={{ color: 'white', fontSize: '12px' }}>...</span>
            ) : (
              <FaCamera size={16} color="white" />
            )}
          </motion.div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleAvatarUpload}
            accept="image/*"
            style={{ display: 'none' }}
          />
        </div>
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={styles.userName}
        >
          {userData.name}
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={styles.joinDate}
        >
          <FaCalendarAlt size={12} /> Member since {userData.joinDate}
        </motion.p>
      </motion.div>

      {/* Stats Section */}
      <motion.div
        custom={1}
        initial="hidden"
        animate="visible"
        variants={cardVariants}
        style={styles.statsSection}
      >
        <div style={styles.statCard}>
          <div style={styles.statIconWrapper}>
            <FaBox size={24} color="#FF6B35" />
          </div>
          <div style={styles.statInfo}>
            <span style={styles.statValue}>{stats.totalOrders}</span>
            <span style={styles.statLabel}>Total Orders</span>
          </div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIconWrapperGreen}>
            <FaCheckCircle size={24} color="#4CAF50" />
          </div>
          <div style={styles.statInfo}>
            <span style={styles.statValue}>{stats.completedOrders}</span>
            <span style={styles.statLabel}>Completed</span>
          </div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIconWrapperYellow}>
            <FaStar size={24} color="#FFB800" />
          </div>
          <div style={styles.statInfo}>
            <span style={styles.statValue}>{stats.averageRating}</span>
            <span style={styles.statLabel}>Rating</span>
          </div>
        </div>
      </motion.div>

      {/* Profile Info Section */}
      <motion.div
        custom={2}
        initial="hidden"
        animate="visible"
        variants={cardVariants}
        style={styles.infoSection}
      >
        <h3 style={styles.sectionTitle}>Personal Information</h3>
        
        {!isEditing ? (
          // View Mode
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <div style={styles.infoRow}>
              <div style={styles.infoLabel}><FaUser size={16} color="#FF6B35" /> Full Name</div>
              <div style={styles.infoValue}>{userData.name}</div>
            </div>
            <div style={styles.infoRow}>
              <div style={styles.infoLabel}><FaEnvelope size={16} color="#FF6B35" /> Email Address</div>
              <div style={styles.infoValue}>{userData.email}</div>
            </div>
            <div style={styles.infoRow}>
              <div style={styles.infoLabel}><FaPhone size={16} color="#FF6B35" /> Phone Number</div>
              <div style={styles.infoValue}>{userData.phone}</div>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleEdit}
              style={styles.editBtn}
            >
              <FaEdit size={16} /> Edit Profile
            </motion.button>
          </motion.div>
        ) : (
          // Edit Mode
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <div style={styles.inputGroup}>
              <label style={styles.inputLabel}>Full Name</label>
              <input
                type="text"
                name="name"
                value={editData.name}
                onChange={handleChange}
                style={styles.input}
                placeholder="Enter your full name"
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.inputLabel}>Email Address</label>
              <input
                type="email"
                name="email"
                value={editData.email}
                onChange={handleChange}
                style={styles.input}
                placeholder="Enter your email"
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.inputLabel}>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={editData.phone}
                onChange={handleChange}
                style={styles.input}
                placeholder="Enter your phone number"
              />
            </div>
            
            <div style={styles.editButtons}>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleCancelEdit}
                style={styles.cancelBtn}
              >
                <FaTimes size={14} /> Cancel
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSaveEdit}
                style={styles.saveBtn}
              >
                <FaSave size={14} /> Save Changes
              </motion.button>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Logout Button */}
      <motion.button
        custom={3}
        initial="hidden"
        animate="visible"
        variants={cardVariants}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleLogout}
        style={styles.logoutBtn}
      >
        <FaSignOutAlt size={18} /> Logout
      </motion.button>
    </div>
    </ClientLayout>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #FFF5F0 0%, #FFE8E0 100%)',
    padding: '20px',
    paddingBottom: '90px'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '24px'
  },
  backBtn: {
    background: 'white',
    border: 'none',
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    color: '#FF6B35'
  },
  title: {
    fontSize: '22px',
    color: '#1A1A2E',
    margin: 0,
    fontWeight: '600'
  },
  placeholder: {
    width: '40px'
  },
  avatarSection: {
    textAlign: 'center',
    marginBottom: '24px'
  },
  avatarWrapper: {
    position: 'relative',
    display: 'inline-block'
  },
  avatar: {
    border: '3px solid #FF6B35',
    boxShadow: '0 8px 20px rgba(255,107,53,0.2)',
    width: '100px',
    height: '100px'
  },
  avatarFallback: {
    width: '100px',
    height: '100px',
    alignItems: 'center',
    justifyContent: 'center'
  },
  cameraIcon: {
    position: 'absolute',
    bottom: '5px',
    right: '5px',
    background: '#FF6B35',
    borderRadius: '50%',
    width: '30px',
    height: '30px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    border: '2px solid white'
  },
  userName: {
    fontSize: '24px',
    color: '#1A1A2E',
    marginTop: '16px',
    marginBottom: '4px',
    fontWeight: '700'
  },
  joinDate: {
    fontSize: '12px',
    color: '#999',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px'
  },
  statsSection: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '12px',
    marginBottom: '24px'
  },
  statCard: {
    background: 'white',
    padding: '16px 12px',
    borderRadius: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
  },
  statIconWrapper: {
    background: 'rgba(255,107,53,0.1)',
    borderRadius: '12px',
    padding: '10px'
  },
  statIconWrapperGreen: {
    background: 'rgba(76,175,80,0.1)',
    borderRadius: '12px',
    padding: '10px'
  },
  statIconWrapperYellow: {
    background: 'rgba(255,184,0,0.1)',
    borderRadius: '12px',
    padding: '10px'
  },
  statInfo: {
    display: 'flex',
    flexDirection: 'column'
  },
  statValue: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#1A1A2E'
  },
  statLabel: {
    fontSize: '10px',
    color: '#999'
  },
  infoSection: {
    background: 'white',
    borderRadius: '24px',
    padding: '24px',
    marginBottom: '24px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
  },
  sectionTitle: {
    fontSize: '18px',
    color: '#1A1A2E',
    marginBottom: '20px',
    fontWeight: '600'
  },
  infoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '14px 0',
    borderBottom: '1px solid #F0F0F0'
  },
  infoLabel: {
    color: '#666',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  infoValue: {
    color: '#1A1A2E',
    fontSize: '14px',
    fontWeight: '500'
  },
  editBtn: {
    width: '100%',
    background: 'white',
    color: '#FF6B35',
    border: '2px solid #FF6B35',
    padding: '14px',
    borderRadius: '40px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px'
  },
  inputGroup: {
    marginBottom: '20px'
  },
  inputLabel: {
    display: 'block',
    marginBottom: '8px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#333'
  },
  input: {
    width: '100%',
    padding: '14px',
    border: '1px solid #E5E5E5',
    borderRadius: '12px',
    fontSize: '14px',
    background: '#F9F9F9',
    outline: 'none',
    transition: 'all 0.3s'
  },
  editButtons: {
    display: 'flex',
    gap: '12px',
    marginTop: '20px'
  },
  cancelBtn: {
    flex: 1,
    padding: '12px',
    background: 'white',
    border: '1px solid #E5E5E5',
    borderRadius: '40px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    color: '#666',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px'
  },
  saveBtn: {
    flex: 1,
    padding: '12px',
    background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
    border: 'none',
    borderRadius: '40px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px'
  },
  logoutBtn: {
    width: '100%',
    background: '#FF4444',
    color: 'white',
    border: 'none',
    padding: '14px',
    borderRadius: '40px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px'
  },
};

export default Profile;