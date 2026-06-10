/**
 * Toast helper — Centralized toast wrapper
 * If the library changes, only this file needs updating.
 */
import toast from 'react-hot-toast';

export const showToast = {
  success: (message) => toast.success(message, {
    style: { background: '#4CAF50', color: 'white', borderRadius: '12px', padding: '12px 20px', fontWeight: '500' },
    icon: '✅',
    duration: 3000,
  }),
  error: (message) => toast.error(message, {
    style: { background: '#FF4444', color: 'white', borderRadius: '12px', padding: '12px 20px', fontWeight: '500' },
    icon: '❌',
    duration: 4000,
  }),
  info: (message) => toast(message, {
    style: { background: '#2196F3', color: 'white', borderRadius: '12px', padding: '12px 20px', fontWeight: '500' },
    icon: 'ℹ️',
    duration: 3000,
  }),
  loading: (message) => toast.loading(message, {
    style: { background: '#FF6B35', color: 'white', borderRadius: '12px', padding: '12px 20px', fontWeight: '500' },
  }),
  dismiss: (id) => toast.dismiss(id),
};

export default showToast;