const STATUS_CONFIG = {
  pending:    { label: 'Pending',    color: '#92400E', bg: '#FEF3C7', border: '#F59E0B' },
  accepted:   { label: 'Accepted',   color: '#1E40AF', bg: '#DBEAFE', border: '#3B82F6' },
  picked_up:  { label: 'Picked Up',  color: '#3730A3', bg: '#EDE9FE', border: '#8B5CF6' },
  in_transit: { label: 'In Transit', color: '#7C3AED', bg: '#F3E8FF', border: '#8B5CF6' },
  on_the_way: { label: 'On The Way', color: '#7C3AED', bg: '#F3E8FF', border: '#8B5CF6' },
  delivered:  { label: 'Delivered',  color: '#166534', bg: '#DCFCE7', border: '#22C55E' },
  cancelled:  { label: 'Cancelled',  color: '#991B1B', bg: '#FEE2E2', border: '#EF4444' },
  failed:     { label: 'Failed',     color: '#991B1B', bg: '#FEE2E2', border: '#EF4444' },
};

const normalizeStatus = (status) => {
  if (!status) return '';
  return status.toLowerCase().replace(/\s+/g, '_');
};

export const getStatusLabel = (status) => {
  const key = normalizeStatus(status);
  return STATUS_CONFIG[key]?.label || status || 'Unknown';
};

export const getStatusColor = (status) => {
  const key = normalizeStatus(status);
  return STATUS_CONFIG[key] || {
    label: status || 'Unknown',
    color: '#475569',
    bg: '#F1F5F9',
    border: '#CBD5E1',
  };
};

export const formatDate = (dateString, withTime = false) => {
  if (!dateString) return '—';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '—';
    const datePart = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    if (!withTime) return datePart;
    const timePart = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    return `${datePart} at ${timePart}`;
  } catch {
    return '—';
  }
};

export const formatPrice = (amount) => {
  const num = Number(amount);
  if (isNaN(num)) return '0.00 DA';
  return `${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} DA`;
};

export const formatRelativeTime = (dateString) => {
  if (!dateString) return '—';
  try {
    const diff = Date.now() - new Date(dateString).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins} min ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return 'Yesterday';
    return `${days} days ago`;
  } catch {
    return '—';
  }
};

export const safeStr = (val, fallback = '—') => {
  if (val === null || val === undefined || val === '' || val === 'null' || val === 'undefined') return fallback;
  return String(val);
};
