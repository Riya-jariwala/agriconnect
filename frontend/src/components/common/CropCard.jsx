import React from 'react';
import { FaMapMarkerAlt, FaLeaf, FaEye, FaEdit, FaTrash, FaBan, FaCheckCircle } from 'react-icons/fa';

const categoryColors = {
  Grain:      'bg-amber-100 text-amber-700',
  Vegetable:  'bg-green-100 text-green-700',
  Fruit:      'bg-pink-100 text-pink-700',
  Spice:      'bg-orange-100 text-orange-700',
  Pulses:     'bg-yellow-100 text-yellow-700',
  Oilseed:    'bg-lime-100 text-lime-700',
  Dairy:      'bg-blue-100 text-blue-700',
  Sugarcane:  'bg-purple-100 text-purple-700',
  Cotton:     'bg-gray-100 text-gray-700',
  Other:      'bg-slate-100 text-slate-700',
};

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');

/**
 * CropCard
 * mode: 'browse' (retailer marketplace) | 'manage' (farmer's own crops)
 */
const CropCard = ({ crop, mode = 'browse', onView, onEdit, onDelete, onToggleAvailability }) => {
  const imageUrl = crop.images?.[0] ? `${API_BASE}${crop.images[0]}` : null;

  return (
    <div className="card-hover overflow-hidden p-0 flex flex-col">
      {/* Image */}
      <div className="relative h-44 bg-gray-100">
        {imageUrl ? (
          <img src={imageUrl} alt={crop.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <FaLeaf className="text-4xl" />
          </div>
        )}

        {!crop.isAvailable && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-white text-gray-900 text-xs font-bold px-3 py-1 rounded-full">SOLD OUT</span>
          </div>
        )}

        <span className={`absolute top-3 left-3 badge ${categoryColors[crop.category] || categoryColors.Other}`}>
          {crop.category}
        </span>

        {crop.isOrganic && (
          <span className="absolute top-3 right-3 badge-success flex items-center gap-1">
            <FaLeaf className="text-[10px]" /> Organic
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col" onClick={() => onView && onView(crop)}>
        <h3 className="font-display font-bold text-gray-900 text-lg mb-1 cursor-pointer">{crop.name}</h3>

        {crop.farmer?.name && (
          <p className="text-xs text-gray-400 mb-2">by {crop.farmer.name}</p>
        )}

        <div className="flex items-center gap-1 text-gray-400 text-xs mb-3">
          <FaMapMarkerAlt />
          {crop.location ? `${crop.location}, ` : ''}{crop.state || 'India'}
        </div>

        <div className="flex items-end justify-between mt-auto">
          <div>
            <span className="font-display font-bold text-primary-700 text-xl">₹{crop.price}</span>
            <span className="text-gray-400 text-sm">/{crop.unit}</span>
          </div>
          <span className="text-gray-500 text-sm">{crop.quantity} {crop.unit} left</span>
        </div>
      </div>

      {/* Action Footer */}
      {mode === 'browse' ? (
        <button
          onClick={() => onView && onView(crop)}
          className="btn-primary rounded-none rounded-b-2xl w-full flex items-center justify-center gap-2 py-3"
        >
          <FaEye /> View Details
        </button>
      ) : (
        <div className="grid grid-cols-3 border-t border-gray-100">
          <button
            onClick={() => onEdit && onEdit(crop)}
            className="flex items-center justify-center gap-1 py-3 text-sm text-blue-600 hover:bg-blue-50 transition-colors"
          >
            <FaEdit /> Edit
          </button>
          <button
            onClick={() => onToggleAvailability && onToggleAvailability(crop)}
            className={`flex items-center justify-center gap-1 py-3 text-sm transition-colors
              ${crop.isAvailable ? 'text-earth-600 hover:bg-earth-50' : 'text-primary-600 hover:bg-primary-50'}`}
          >
            {crop.isAvailable ? <><FaBan /> Sold Out</> : <><FaCheckCircle /> Relist</>}
          </button>
          <button
            onClick={() => onDelete && onDelete(crop)}
            className="flex items-center justify-center gap-1 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
          >
            <FaTrash /> Delete
          </button>
        </div>
      )}
    </div>
  );
};

export default CropCard;
