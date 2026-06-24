import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { FaTimes, FaTruck } from 'react-icons/fa';
import transportService from '../../services/transportService';

const VEHICLE_TYPES = ['auto', 'mini_truck', 'truck', 'tempo', 'other'];

const AssignTransportModal = ({ order, isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    transporterName: '', transporterPhone: '', vehicleNumber: '', vehicleType: 'mini_truck',
    pickupAddress: '', dropAddress: order?.deliveryAddress
      ? `${order.deliveryAddress.street || ''}, ${order.deliveryAddress.city}, ${order.deliveryAddress.state}`
      : '',
    estimatedDelivery: '', deliveryCharge: '', distanceKm: '', notes: '',
  });
  const [loading, setLoading] = useState(false);

  if (!isOpen || !order) return null;

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.transporterName || !formData.transporterPhone || !formData.vehicleNumber) {
      toast.error('Please fill in transporter name, phone, and vehicle number');
      return;
    }

    setLoading(true);
    try {
      await transportService.assignTransport(order._id, formData);
      toast.success('Transport assigned successfully! 🚚');
      onSuccess && onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to assign transport');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-lg my-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
          <h2 className="font-display font-bold text-xl text-gray-900 flex items-center gap-2">
            <FaTruck className="text-primary-600" /> Assign Transport
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <FaTimes className="text-lg" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-primary-50 rounded-xl p-3 text-sm text-gray-600">
            Order <span className="font-semibold">#{order.orderNumber}</span> · {order.quantity} {order.unit}
          </div>

          <div>
            <label className="input-label">Transporter Name</label>
            <input name="transporterName" value={formData.transporterName} onChange={handleChange}
              placeholder="e.g. Suresh Transport Co." className="input-field" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Transporter Phone</label>
              <input name="transporterPhone" value={formData.transporterPhone} onChange={handleChange}
                placeholder="9876543210" maxLength={10} className="input-field" required />
            </div>
            <div>
              <label className="input-label">Vehicle Number</label>
              <input name="vehicleNumber" value={formData.vehicleNumber} onChange={handleChange}
                placeholder="GJ01AB1234" className="input-field" required />
            </div>
          </div>

          <div>
            <label className="input-label">Vehicle Type</label>
            <select name="vehicleType" value={formData.vehicleType} onChange={handleChange} className="input-field">
              {VEHICLE_TYPES.map((v) => <option key={v} value={v}>{v.replace('_', ' ')}</option>)}
            </select>
          </div>

          <div>
            <label className="input-label">Pickup Address</label>
            <input name="pickupAddress" value={formData.pickupAddress} onChange={handleChange}
              placeholder="Farm / village address" className="input-field" />
          </div>

          <div>
            <label className="input-label">Drop Address</label>
            <input name="dropAddress" value={formData.dropAddress} onChange={handleChange}
              placeholder="Retailer delivery address" className="input-field" />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="input-label">Est. Delivery</label>
              <input type="date" name="estimatedDelivery" value={formData.estimatedDelivery} onChange={handleChange}
                className="input-field" />
            </div>
            <div>
              <label className="input-label">Distance (km)</label>
              <input type="number" name="distanceKm" value={formData.distanceKm} onChange={handleChange}
                placeholder="50" className="input-field" />
            </div>
            <div>
              <label className="input-label">Charge (₹)</label>
              <input type="number" name="deliveryCharge" value={formData.deliveryCharge} onChange={handleChange}
                placeholder="500" className="input-field" />
            </div>
          </div>

          <div>
            <label className="input-label">Notes (optional)</label>
            <textarea name="notes" value={formData.notes} onChange={handleChange}
              placeholder="Any special handling instructions..." className="input-field resize-none" rows={2} />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Assigning...' : 'Assign Transport'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignTransportModal;
