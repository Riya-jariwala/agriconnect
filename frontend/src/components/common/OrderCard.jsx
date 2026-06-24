import React from 'react';
import { FaUser, FaMapMarkerAlt, FaBoxOpen } from 'react-icons/fa';
import OrderStatusBadge from './OrderStatusBadge';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');

const NEXT_ACTIONS = {
  pending:    [{ status: 'confirmed', label: 'Confirm Order', style: 'btn-primary' }, { status: 'rejected', label: 'Reject', style: 'btn-danger' }],
  confirmed:  [{ status: 'packed', label: 'Mark as Packed', style: 'btn-primary' }],
  packed:     [{ status: 'in_transit', label: 'Mark In Transit', style: 'btn-primary' }],
  in_transit: [{ status: 'delivered', label: 'Mark Delivered', style: 'btn-primary' }],
  delivered:  [],
  cancelled:  [],
  rejected:   [],
};

/**
 * OrderCard
 * viewAs: 'farmer' | 'retailer' — determines which party's info to show and which actions are available
 */
const OrderCard = ({ order, viewAs, onUpdateStatus, onCancel }) => {
  const otherParty = viewAs === 'farmer' ? order.retailer : order.farmer;
  const cropImage  = order.crop?.images?.[0] ? `${API_BASE}${order.crop.images[0]}` : null;
  const actions    = viewAs === 'farmer' ? (NEXT_ACTIONS[order.status] || []) : [];
  const canCancel  = viewAs === 'retailer' && ['pending', 'confirmed'].includes(order.status);

  return (
    <div className="card">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
            {cropImage ? (
              <img src={cropImage} alt={order.crop?.name} className="w-full h-full object-cover" />
            ) : (
              <FaBoxOpen className="text-gray-300 text-xl" />
            )}
          </div>
          <div>
            <p className="font-display font-bold text-gray-900">{order.crop?.name || 'Crop'}</p>
            <p className="text-xs text-gray-400">{order.orderNumber}</p>
          </div>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm mb-4">
        <div>
          <p className="text-gray-400 text-xs">Quantity</p>
          <p className="font-medium text-gray-900">{order.quantity} {order.unit}</p>
        </div>
        <div>
          <p className="text-gray-400 text-xs">Total Price</p>
          <p className="font-medium text-gray-900">₹{order.totalPrice}</p>
        </div>
      </div>

      {/* Other party info */}
      {otherParty && (
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-2 bg-gray-50 rounded-xl px-3 py-2">
          <FaUser className="text-gray-400" />
          <span className="font-medium">{otherParty.name}</span>
          {otherParty.shopName && <span className="text-gray-400">· {otherParty.shopName}</span>}
          {otherParty.phone && <span className="text-gray-400 ml-auto">{otherParty.phone}</span>}
        </div>
      )}

      {/* Delivery address */}
      {order.deliveryAddress?.city && (
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-4">
          <FaMapMarkerAlt />
          {order.deliveryAddress.street ? `${order.deliveryAddress.street}, ` : ''}
          {order.deliveryAddress.city}, {order.deliveryAddress.state}
        </div>
      )}

      {order.notes && (
        <p className="text-xs text-gray-500 italic mb-4">"{order.notes}"</p>
      )}

      {/* Actions */}
      {(actions.length > 0 || canCancel) && (
        <div className="flex gap-2 pt-3 border-t border-gray-100">
          {actions.map((action) => (
            <button
              key={action.status}
              onClick={() => onUpdateStatus && onUpdateStatus(order, action.status)}
              className={`${action.style} flex-1 text-sm py-2`}
            >
              {action.label}
            </button>
          ))}
          {canCancel && (
            <button
              onClick={() => onCancel && onCancel(order)}
              className="btn-secondary flex-1 text-sm py-2 text-red-600 border-red-200 hover:bg-red-50"
            >
              Cancel Order
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default OrderCard;
