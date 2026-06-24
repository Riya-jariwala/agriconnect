import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { FaTimes, FaShoppingCart, FaMapMarkerAlt } from 'react-icons/fa';
import orderService from '../../services/orderService';

const PlaceOrderModal = ({ crop, isOpen, onClose, onSuccess, retailerProfile }) => {
  const [quantity, setQuantity]   = useState(crop?.minOrderQuantity || 1);
  const [address, setAddress]     = useState({
    street:  '',
    city:    retailerProfile?.city  || '',
    state:   retailerProfile?.state || '',
    pincode: retailerProfile?.pincode || '',
  });
  const [notes, setNotes]     = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !crop) return null;

  const totalPrice = (Number(quantity) * crop.price).toFixed(2);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (quantity < crop.minOrderQuantity) {
      toast.error(`Minimum order is ${crop.minOrderQuantity} ${crop.unit}`);
      return;
    }
    if (quantity > crop.quantity) {
      toast.error(`Only ${crop.quantity} ${crop.unit} available`);
      return;
    }
    if (!address.city || !address.state) {
      toast.error('Please provide delivery city and state');
      return;
    }

    setLoading(true);
    try {
      await orderService.placeOrder({
        cropId: crop._id,
        quantity: Number(quantity),
        deliveryAddress: address,
        notes,
      });
      toast.success('Order placed successfully! 🎉');
      onSuccess && onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-lg my-8 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
          <h2 className="font-display font-bold text-xl text-gray-900 flex items-center gap-2">
            <FaShoppingCart className="text-primary-600" /> Place Order
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <FaTimes className="text-lg" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Crop Summary */}
          <div className="bg-primary-50 rounded-xl p-4">
            <p className="font-semibold text-gray-900">{crop.name}</p>
            <p className="text-sm text-gray-500">₹{crop.price}/{crop.unit} · {crop.quantity} {crop.unit} available</p>
          </div>

          {/* Quantity */}
          <div>
            <label className="input-label">Quantity ({crop.unit})</label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              min={crop.minOrderQuantity}
              max={crop.quantity}
              className="input-field"
              required
            />
            <p className="text-xs text-gray-400 mt-1">
              Min: {crop.minOrderQuantity} {crop.unit} · Max: {crop.quantity} {crop.unit}
            </p>
          </div>

          {/* Delivery Address */}
          <div>
            <label className="input-label flex items-center gap-1">
              <FaMapMarkerAlt /> Delivery Address
            </label>
            <input
              value={address.street}
              onChange={(e) => setAddress({ ...address, street: e.target.value })}
              placeholder="Street / Shop Address"
              className="input-field mb-3"
            />
            <div className="grid grid-cols-3 gap-3">
              <input
                value={address.city}
                onChange={(e) => setAddress({ ...address, city: e.target.value })}
                placeholder="City"
                className="input-field"
                required
              />
              <input
                value={address.state}
                onChange={(e) => setAddress({ ...address, state: e.target.value })}
                placeholder="State"
                className="input-field"
                required
              />
              <input
                value={address.pincode}
                onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                placeholder="Pincode"
                maxLength={6}
                className="input-field"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="input-label">Notes for Farmer (optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any special instructions..."
              className="input-field resize-none"
              rows={2}
            />
          </div>

          {/* Total */}
          <div className="flex items-center justify-between pt-3 border-t border-gray-100">
            <span className="text-gray-600 font-medium">Total Amount</span>
            <span className="font-display font-bold text-2xl text-primary-700">₹{totalPrice}</span>
          </div>

          {/* Submit */}
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Placing Order...' : 'Confirm Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PlaceOrderModal;
