import React, { useState, useEffect } from 'react';
import { FaTimes, FaCloudUploadAlt, FaTrash, FaLeaf } from 'react-icons/fa';
import { toast } from 'react-toastify';
import cropService from '../../services/cropService';

const CATEGORIES = ['Grain', 'Vegetable', 'Fruit', 'Spice', 'Pulses', 'Oilseed', 'Dairy', 'Sugarcane', 'Cotton', 'Other'];
const UNITS      = ['kg', 'quintal', 'ton', 'dozen', 'piece', 'litre'];

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');

const emptyForm = {
  name: '', category: '', description: '', price: '', quantity: '',
  unit: 'kg', location: '', state: '', isOrganic: false,
  quality: 'A', minOrderQuantity: 1,
};

const CropFormModal = ({ isOpen, onClose, onSuccess, editingCrop, farmerState }) => {
  const [formData, setFormData]   = useState(emptyForm);
  const [newImages, setNewImages] = useState([]);
  const [previews, setPreviews]   = useState([]);
  const [loading, setLoading]     = useState(false);

  useEffect(() => {
    if (editingCrop) {
      setFormData({
        name: editingCrop.name || '',
        category: editingCrop.category || '',
        description: editingCrop.description || '',
        price: editingCrop.price || '',
        quantity: editingCrop.quantity || '',
        unit: editingCrop.unit || 'kg',
        location: editingCrop.location || '',
        state: editingCrop.state || '',
        isOrganic: editingCrop.isOrganic || false,
        quality: editingCrop.quality || 'A',
        minOrderQuantity: editingCrop.minOrderQuantity || 1,
      });
    } else {
      setFormData({ ...emptyForm, state: farmerState || '' });
    }
    setNewImages([]);
    setPreviews([]);
  }, [editingCrop, isOpen, farmerState]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files).slice(0, 5 - newImages.length);
    setNewImages([...newImages, ...files]);
    setPreviews([...previews, ...files.map((f) => URL.createObjectURL(f))]);
  };

  const removeNewImage = (index) => {
    setNewImages(newImages.filter((_, i) => i !== index));
    setPreviews(previews.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => data.append(key, value));
      newImages.forEach((file) => data.append('images', file));

      if (editingCrop) {
        await cropService.updateCrop(editingCrop._id, data);
        toast.success('Crop updated successfully! 🌾');
      } else {
        await cropService.createCrop(data);
        toast.success('Crop listed successfully! 🌾');
      }

      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-2xl my-8 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
          <h2 className="font-display font-bold text-xl text-gray-900">
            {editingCrop ? 'Edit Crop Listing' : 'List a New Crop'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <FaTimes className="text-lg" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Name + Category */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Crop Name</label>
              <input name="name" value={formData.name} onChange={handleChange}
                placeholder="e.g. Premium Wheat" className="input-field" required />
            </div>
            <div>
              <label className="input-label">Category</label>
              <select name="category" value={formData.category} onChange={handleChange} className="input-field" required>
                <option value="">Select Category</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="input-label">Description</label>
            <textarea name="description" value={formData.description} onChange={handleChange}
              placeholder="Describe quality, freshness, harvest details..."
              className="input-field resize-none" rows={3} />
          </div>

          {/* Price + Quantity + Unit */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="input-label">Price (₹)</label>
              <input type="number" name="price" value={formData.price} onChange={handleChange}
                placeholder="22" min="0" step="0.01" className="input-field" required />
            </div>
            <div>
              <label className="input-label">Quantity</label>
              <input type="number" name="quantity" value={formData.quantity} onChange={handleChange}
                placeholder="500" min="0" className="input-field" required />
            </div>
            <div>
              <label className="input-label">Unit</label>
              <select name="unit" value={formData.unit} onChange={handleChange} className="input-field">
                {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>

          {/* Location + State */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Location (Village/City)</label>
              <input name="location" value={formData.location} onChange={handleChange}
                placeholder="e.g. Anand" className="input-field" />
            </div>
            <div>
              <label className="input-label">State</label>
              <input name="state" value={formData.state} onChange={handleChange}
                placeholder="e.g. Gujarat" className="input-field" />
            </div>
          </div>

          {/* Quality + Min Order */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Quality Grade</label>
              <select name="quality" value={formData.quality} onChange={handleChange} className="input-field">
                <option value="Premium">Premium</option>
                <option value="A">Grade A</option>
                <option value="B">Grade B</option>
                <option value="C">Grade C</option>
              </select>
            </div>
            <div>
              <label className="input-label">Min Order Quantity</label>
              <input type="number" name="minOrderQuantity" value={formData.minOrderQuantity} onChange={handleChange}
                min="1" className="input-field" />
            </div>
          </div>

          {/* Organic Toggle */}
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" name="isOrganic" checked={formData.isOrganic} onChange={handleChange}
              className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500" />
            <span className="text-sm font-medium text-gray-700 flex items-center gap-1">
              <FaLeaf className="text-primary-500" /> This crop is organically grown
            </span>
          </label>

          {/* Existing Images (when editing) */}
          {editingCrop?.images?.length > 0 && (
            <div>
              <label className="input-label">Current Images</label>
              <div className="flex gap-3 flex-wrap">
                {editingCrop.images.map((img, i) => (
                  <img key={i} src={`${API_BASE}${img}`} alt="" className="w-20 h-20 rounded-xl object-cover border border-gray-200" />
                ))}
              </div>
            </div>
          )}

          {/* New Image Upload */}
          <div>
            <label className="input-label">{editingCrop ? 'Add More Images' : 'Crop Images'} (max 5)</label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl py-6 cursor-pointer hover:border-primary-400 transition-colors">
              <FaCloudUploadAlt className="text-3xl text-gray-300 mb-2" />
              <span className="text-sm text-gray-400">Click to upload photos</span>
              <input type="file" accept="image/*" multiple onChange={handleImageSelect} className="hidden" />
            </label>

            {previews.length > 0 && (
              <div className="flex gap-3 flex-wrap mt-3">
                {previews.map((src, i) => (
                  <div key={i} className="relative">
                    <img src={src} alt="" className="w-20 h-20 rounded-xl object-cover border border-gray-200" />
                    <button type="button" onClick={() => removeNewImage(i)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">
                      <FaTrash />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Saving...' : editingCrop ? 'Update Crop' : 'List Crop'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CropFormModal;
