import React from 'react';

const STATUS_CONFIG = {
  pending:    { label: '⏳ Pending',     className: 'badge-warning' },
  confirmed:  { label: '✅ Confirmed',   className: 'badge-info' },
  packed:     { label: '📦 Packed',      className: 'badge-info' },
  in_transit: { label: '🚚 In Transit',  className: 'badge-info' },
  delivered:  { label: '✔️ Delivered',   className: 'badge-success' },
  cancelled:  { label: '❌ Cancelled',   className: 'badge-danger' },
  rejected:   { label: '🚫 Rejected',    className: 'badge-danger' },
};

const OrderStatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status] || { label: status, className: 'badge-gray' };
  return <span className={config.className}>{config.label}</span>;
};

export default OrderStatusBadge;
