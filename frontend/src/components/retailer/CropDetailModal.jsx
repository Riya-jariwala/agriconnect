import React from 'react';
import { FaTimes, FaMapMarkerAlt, FaLeaf, FaPhone, FaUser, FaShoppingCart } from 'react-icons/fa';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');

const CropDetailModal = ({ crop, isOpen, onClose, onOrderClick }) => {
  if (!isOpen || !crop) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-2xl my-8 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
          <h2 className="font-display font-bold text-xl text-gray-900">{crop.name}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <FaTimes className="text-lg" />
          </button>
        </div>

        <div className="p-6">
          {/* Images */}
          {crop.images?.length > 0 ? (
            <div className="grid grid-cols-3 gap-3 mb-6">
              {crop.images.map((img, i) => (
                <img key={i} src={`${API_BASE}${img}`} alt={crop.name}
                  className={`rounded-xl object-cover w-full h-32 ${i === 0 ? 'col-span-3 h-48' : ''}`} />
              ))}
            </div>
          ) : (
            <div className="h-48 bg-gray-100 rounded-xl flex items-center justify-center mb-6">
              <FaLeaf className="text-5xl text-gray-300" />
            </div>
          )}

          {/* Badges */}
          <div className="flex gap-2 mb-4">
            <span className="badge-info">{crop.category}</span>
            {crop.isOrganic && <span className="badge-success flex items-center gap-1"><FaLeaf className="text-[10px]" /> Organic</span>}
            <span className="badge-gray">Grade {crop.quality}</span>
            {!crop.isAvailable && <span className="badge-danger">Sold Out</span>}
          </div>

          {/* Price */}
          <div className="flex items-end justify-between mb-4 pb-4 border-b border-gray-100">
            <div>
              <span className="font-display font-bold text-3xl text-primary-700">₹{crop.price}</span>
              <span className="text-gray-400">/{crop.unit}</span>
            </div>
            <div className="text-right">
              <p className="text-gray-900 font-semibold">{crop.quantity} {crop.unit} available</p>
              <p className="text-gray-400 text-sm">Min order: {crop.minOrderQuantity} {crop.unit}</p>
            </div>
          </div>

          {/* Description */}
          {crop.description && (
            <div className="mb-4">
              <h4 className="font-semibold text-gray-900 mb-1">Description</h4>
              <p className="text-gray-600 text-sm">{crop.description}</p>
            </div>
          )}

          {/* Location */}
          <div className="flex items-center gap-2 text-gray-500 text-sm mb-4">
            <FaMapMarkerAlt />
            {crop.location ? `${crop.location}, ` : ''}{crop.state || 'India'}
          </div>

          {/* Farmer Info */}
          {crop.farmer && (
            <div className="bg-primary-50 rounded-xl p-4 mb-6">
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <FaUser className="text-primary-600" /> Farmer Details
              </h4>
              <p className="text-gray-700 font-medium">{crop.farmer.name}</p>
              {crop.farmer.phone && (
                <p className="text-gray-500 text-sm flex items-center gap-2 mt-1">
                  <FaPhone className="text-xs" /> {crop.farmer.phone}
                </p>
              )}
            </div>
          )}

          {/* Action */}
          <button
            onClick={() => onOrderClick && onOrderClick(crop)}
            disabled={!crop.isAvailable}
            className="btn-primary w-full flex items-center justify-center gap-2 py-3 disabled:opacity-50"
          >
            <FaShoppingCart /> {crop.isAvailable ? 'Place Order' : 'Currently Unavailable'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CropDetailModal;
