import toast from 'react-hot-toast';

// دوال مساعدة للإشعارات
export const showSuccess = (message) => {
  toast.success(message, {
    style: {
      background: '#4CAF50',
      color: 'white',
      borderRadius: '12px',
      padding: '12px 20px',
    },
    icon: '✅',
    duration: 3000
  });
};

export const showError = (message) => {
  toast.error(message, {
    style: {
      background: '#FF4444',
      color: 'white',
      borderRadius: '12px',
      padding: '12px 20px',
    },
    icon: '❌',
    duration: 4000
  });
};

export const showInfo = (message) => {
  toast(message, {
    style: {
      background: '#2196F3',
      color: 'white',
      borderRadius: '12px',
      padding: '12px 20px',
    },
    icon: 'ℹ️',
    duration: 3000
  });
};

export const showLoading = (message) => {
  return toast.loading(message, {
    style: {
      background: '#FF6B35',
      color: 'white',
      borderRadius: '12px',
      padding: '12px 20px',
    }
  });
};