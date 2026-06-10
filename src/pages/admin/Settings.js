import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaSave, FaUndo, FaCog, FaBell, FaTruck, FaShieldAlt,
  FaCheckCircle, FaSignOutAlt, FaTrashAlt
} from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import { useAuth } from '../../context/AuthContext';
import AdminLayout from '../../components/layout/AdminLayout';
import GlobalBackButton from '../../components/common/GlobalBackButton';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const AdminSettings = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(true);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [settings, setSettings] = useState({ siteName: 'Delivra', siteEmail: 'contact@delivra.com', sitePhone: '+213 555 123 456', currency: 'DA', commissionRate: 15, minDeliveryFee: 50, maxDeliveryDistance: 50, enableNotifications: true, enableEmailAlerts: true, maintenanceMode: false, darkMode: false, language: 'en' });

  useEffect(() => {
    const storedSettings = JSON.parse(localStorage.getItem('adminSettings'));
    if (storedSettings) setSettings(storedSettings);
    setTimeout(() => setLoading(false), 500);
  }, []);

  const handleChange = (e) => { const { name, value, type, checked } = e.target; setSettings({ ...settings, [name]: type === 'checkbox' ? checked : value }); };
  const handleSaveSettings = () => { localStorage.setItem('adminSettings', JSON.stringify(settings)); setSaveSuccess(true); setTimeout(() => setSaveSuccess(false), 3000); showSuccess('Settings saved successfully!'); };
  const handleResetSettings = () => { if (window.confirm('Are you sure you want to reset all settings to default?')) { const defaultSettings = { siteName: 'Delivra', siteEmail: 'contact@delivra.com', sitePhone: '+213 555 123 456', currency: 'DA', commissionRate: 15, minDeliveryFee: 50, maxDeliveryDistance: 50, enableNotifications: true, enableEmailAlerts: true, maintenanceMode: false, darkMode: false, language: 'en' }; setSettings(defaultSettings); localStorage.setItem('adminSettings', JSON.stringify(defaultSettings)); showSuccess('Settings reset to default!'); } };
  const handleClearData = () => { if (window.confirm('WARNING: This will delete all data. This action cannot be undone! Are you sure?')) { localStorage.removeItem('users'); localStorage.removeItem('orders'); localStorage.removeItem('categories'); showSuccess('All data has been cleared!'); setTimeout(() => window.location.reload(), 1500); } };
  const { logout } = useAuth();
  const handleLogout = () => { if (window.confirm('Are you sure you want to logout?')) { logout(); showSuccess('Logged out successfully!'); setTimeout(() => navigate('/login'), 500); } };

  if (loading) {
    return (
      <AdminLayout>
      <div style={{ minHeight: '100vh', background: 'var(--ds-bg)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 'var(--ds-space-lg)' }}>
        <div className="dash-spinner"></div>
        <p className="dash-loading-text">Loading settings...</p>
      </div>
      </AdminLayout>
    );
  }

  const tabs = [
    { id: 'general', label: 'General', icon: <FaCog size={16} /> },
    { id: 'delivery', label: 'Delivery', icon: <FaTruck size={16} /> },
    { id: 'notifications', label: 'Notifications', icon: <FaBell size={16} /> },
    { id: 'system', label: 'System', icon: <FaShieldAlt size={16} /> }
  ];

  return (
    <AdminLayout>
    <div style={{ minHeight: '100vh', background: 'var(--ds-bg)', padding: 'var(--ds-space-xl)' }}>
      <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--ds-space-xl)' }}>
        <GlobalBackButton />
        <h1 style={{ fontSize: 'var(--ds-font-xl)', fontWeight: 700, color: 'var(--ds-text)', margin: 0 }}>Settings</h1>
        <Button variant="danger" size="sm" onClick={handleLogout} style={{ padding: '8px 16px', borderRadius: 'var(--ds-radius-full)' }}><FaSignOutAlt size={14} /> Logout</Button>
      </motion.div>

      <AnimatePresence>{saveSuccess && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--ds-success)', color: 'white', padding: '12px 16px', borderRadius: 'var(--ds-radius-sm)', marginBottom: 'var(--ds-space-xl)', fontSize: 13 }}>
          <FaCheckCircle size={16} /> Settings saved successfully!
        </motion.div>
      )}</AnimatePresence>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ display: 'flex', gap: 8, marginBottom: 'var(--ds-space-2xl)', flexWrap: 'wrap' }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{ flex: 1, padding: '10px 16px', background: activeTab === tab.id ? 'var(--ds-primary-light)' : 'var(--ds-surface)', border: 'none', borderRadius: 'var(--ds-radius-full)', fontSize: 13, fontWeight: 500, cursor: 'pointer', color: activeTab === tab.id ? 'var(--ds-primary)' : 'var(--ds-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: 'inherit', transition: 'all var(--ds-transition)' }}>
            {tab.icon}{tab.label}
          </button>
        ))}
      </motion.div>

      {activeTab === 'general' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <h2 style={{ fontSize: 'var(--ds-font-lg)', fontWeight: 600, color: 'var(--ds-text)', marginBottom: 'var(--ds-space-lg)' }}>General Settings</h2>
          <Card style={{ padding: 'var(--ds-space-xl)' }}>
            <Input label="Site Name" name="siteName" value={settings.siteName} onChange={handleChange} />
            <Input label="Contact Email" type="email" name="siteEmail" value={settings.siteEmail} onChange={handleChange} />
            <Input label="Contact Phone" type="tel" name="sitePhone" value={settings.sitePhone} onChange={handleChange} />
            <div className="ds-input-group">
              <label className="ds-input-label">Currency</label>
              <select name="currency" value={settings.currency} onChange={handleChange} className="ds-select">
                <option value="DA">Algerian Dinar (DA)</option><option value="USD">US Dollar (USD)</option><option value="EUR">Euro (EUR)</option>
              </select>
            </div>
            <div className="ds-input-group">
              <label className="ds-input-label">Language</label>
              <select name="language" value={settings.language} onChange={handleChange} className="ds-select">
                <option value="en">English</option><option value="fr">French</option><option value="ar">العربية</option>
              </select>
            </div>
          </Card>
        </motion.div>
      )}

      {activeTab === 'delivery' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <h2 style={{ fontSize: 'var(--ds-font-lg)', fontWeight: 600, color: 'var(--ds-text)', marginBottom: 'var(--ds-space-lg)' }}>Delivery Settings</h2>
          <Card style={{ padding: 'var(--ds-space-xl)' }}>
            <Input label="Commission Rate (%)" type="number" name="commissionRate" value={settings.commissionRate} onChange={handleChange} helper="Percentage taken from each delivery" />
            <Input label="Minimum Delivery Fee (DA)" type="number" name="minDeliveryFee" value={settings.minDeliveryFee} onChange={handleChange} />
            <Input label="Maximum Delivery Distance (km)" type="number" name="maxDeliveryDistance" value={settings.maxDeliveryDistance} onChange={handleChange} helper="Maximum distance allowed for deliveries" />
          </Card>
        </motion.div>
      )}

      {activeTab === 'notifications' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <h2 style={{ fontSize: 'var(--ds-font-lg)', fontWeight: 600, color: 'var(--ds-text)', marginBottom: 'var(--ds-space-lg)' }}>Notification Settings</h2>
          <Card style={{ padding: 'var(--ds-space-xl)' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13, color: 'var(--ds-text-secondary)', marginBottom: 'var(--ds-space-xl)' }}>
              <input type="checkbox" name="enableNotifications" checked={settings.enableNotifications} onChange={handleChange} style={{ width: 16, height: 16, cursor: 'pointer' }} />
              <span>Enable Push Notifications</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13, color: 'var(--ds-text-secondary)' }}>
              <input type="checkbox" name="enableEmailAlerts" checked={settings.enableEmailAlerts} onChange={handleChange} style={{ width: 16, height: 16, cursor: 'pointer' }} />
              <span>Enable Email Alerts</span>
            </label>
          </Card>
        </motion.div>
      )}

      {activeTab === 'system' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <h2 style={{ fontSize: 'var(--ds-font-lg)', fontWeight: 600, color: 'var(--ds-text)', marginBottom: 'var(--ds-space-lg)' }}>System Settings</h2>
          <Card style={{ padding: 'var(--ds-space-xl)' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13, color: 'var(--ds-text-secondary)', marginBottom: 'var(--ds-space-xl)' }}>
              <input type="checkbox" name="maintenanceMode" checked={settings.maintenanceMode} onChange={handleChange} style={{ width: 16, height: 16, cursor: 'pointer' }} />
              <span>Maintenance Mode</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13, color: 'var(--ds-text-secondary)', marginBottom: 'var(--ds-space-2xl)' }}>
              <input type="checkbox" name="darkMode" checked={settings.darkMode} onChange={handleChange} style={{ width: 16, height: 16, cursor: 'pointer' }} />
              <span>Dark Mode (Preview)</span>
            </label>
            <div style={{ height: 1, background: 'var(--ds-border-light)', margin: 'var(--ds-space-xl) 0' }} />
            <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--ds-error)', marginBottom: 'var(--ds-space-md)' }}>Danger Zone</h3>
            <Button variant="danger" size="sm" onClick={handleClearData}><FaTrashAlt size={14} /> Clear All Data</Button>
          </Card>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ display: 'flex', gap: 'var(--ds-space-md)', marginBottom: 'var(--ds-space-xl)', marginTop: 'var(--ds-space-xl)' }}>
        <Button variant="secondary" onClick={handleResetSettings} style={{ flex: 1 }}><FaUndo size={14} /> Reset to Default</Button>
        <Button variant="primary" onClick={handleSaveSettings} style={{ flex: 1 }}><FaSave size={14} /> Save Settings</Button>
      </motion.div>
    </div>
    </AdminLayout>
  );
};

export default AdminSettings;