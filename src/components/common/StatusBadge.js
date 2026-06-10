import React from 'react';
import { getStatusLabel, getStatusColor } from '../../utils/formatters';

const STATUS_BG = {
  pending:    '#FEF3C7',
  accepted:   '#DBEAFE',
  picked_up:  '#F3E8FF',
  in_transit: '#F3E8FF',
  on_the_way: '#FFEDD5',
  delivered:  '#D1FAE5',
  cancelled:  '#FEE2E2',
  failed:     '#FEE2E2',
};

const StatusBadge = ({ status, size = 'md' }) => {
  const norm = (status || '').toLowerCase();
  const label = getStatusLabel(status);
  const color = getStatusColor(status);
  const bg = STATUS_BG[norm] || '#F1F5F9';

  const fontSize = size === 'sm' ? 10 : size === 'lg' ? 14 : 12;
  const padding  = size === 'sm' ? '3px 8px' : size === 'lg' ? '6px 14px' : '4px 10px';

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      padding,
      borderRadius: 999,
      fontSize,
      fontWeight: 600,
      background: bg,
      color,
      whiteSpace: 'nowrap',
    }}>
      {label}
    </span>
  );
};

export default StatusBadge;
