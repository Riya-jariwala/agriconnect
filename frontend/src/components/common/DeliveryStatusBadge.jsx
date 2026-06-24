import React from 'react';

const STATUS_CONFIG = {
  not_assigned:     { label: '⏳ Not Assigned',      className: 'badge-gray' },
  assigned:         { label: '✅ Transport Assigned', className: 'badge-info' },
  picked_up:        { label: '📦 Picked Up',          className: 'badge-info' },
  in_transit:       { label: '🚚 In Transit',         className: 'badge-warning' },
  out_for_delivery: { label: '📍 Out for Delivery',    className: 'badge-warning' },
  delivered:        { label: '✔️ Delivered',          className: 'badge-success' },
  failed:           { label: '❌ Failed',             className: 'badge-danger' },
};

const DeliveryStatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status] || { label: status, className: 'badge-gray' };
  return <span className={config.className}>{config.label}</span>;
};

export default DeliveryStatusBadge;
