import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { FaTimes, FaTruck, FaPhone, FaPlus } from 'react-icons/fa';

import TrackingTimeline from './TrackingTimeline';
import DeliveryStatusBadge from './DeliveryStatusBadge';
import transportService from '../../services/transportService';

const NEXT_STATUS = {
  assigned:         { next: 'picked_up',        label: 'Mark as Picked Up' },
  picked_up:        { next: 'in_transit',       label: 'Mark In Transit' },
  in_transit:       { next: 'out_for_delivery',  label: 'Mark Out for Delivery' },
  out_for_delivery: { next: 'delivered',        label: 'Mark as Delivered' },
};

const DeliveryDetailModal = ({ delivery, isOpen, onClose, onSuccess, viewAs }) => {
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [location, setLocation]   = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading]     = useState(false);

  if (!isOpen || !delivery) return null;

  const nextStep = NEXT_STATUS[delivery.status];

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!location.trim()) {
      toast.error('Please provide the current location');
      return;
    }

    setLoading(true);
    try {
      await transportService.addTrackingUpdate(delivery.order._id || delivery.order, {
        status: nextStep.next,
        location,
        description,
      });
      toast.success(`Delivery ${nextStep.next.replace('_', ' ')}! 🚚`);
      onSuccess && onSuccess();
      setShowUpdateForm(false);
      setLocation('');
      setDescription('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update delivery');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-lg my-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
          <h2 className="font-display font-bold text-xl text-gray-900 flex items-center gap-2">
            <FaTruck className="text-primary-600" /> Delivery Tracking
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <FaTimes className="text-lg" />
          </button>
        </div>

        <div className="p-6">
          {/* Summary */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-semibold text-gray-900">Order #{delivery.order?.orderNumber}</p>
              <p className="text-xs text-gray-400">{delivery.transporterName} · {delivery.vehicleNumber}</p>
            </div>
            <DeliveryStatusBadge status={delivery.status} />
          </div>

          {delivery.transporterPhone && (
            <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 rounded-xl px-3 py-2 mb-4">
              <FaPhone className="text-gray-400" /> {delivery.transporterPhone}
            </div>
          )}

          {/* Timeline */}
          <TrackingTimeline delivery={delivery} />

          {/* Farmer-only: Update tracking action */}
          {viewAs === 'farmer' && nextStep && (
            <div className="mt-6 pt-4 border-t border-gray-100">
              {!showUpdateForm ? (
                <button onClick={() => setShowUpdateForm(true)} className="btn-primary w-full flex items-center justify-center gap-2">
                  <FaPlus /> {nextStep.label}
                </button>
              ) : (
                <form onSubmit={handleUpdate} className="space-y-3">
                  <div>
                    <label className="input-label">Current Location</label>
                    <input value={location} onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Highway near Anand" className="input-field" required />
                  </div>
                  <div>
                    <label className="input-label">Notes (optional)</label>
                    <input value={description} onChange={(e) => setDescription(e.target.value)}
                      placeholder="Any update details" className="input-field" />
                  </div>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setShowUpdateForm(false)} className="btn-secondary flex-1">Cancel</button>
                    <button type="submit" disabled={loading} className="btn-primary flex-1">
                      {loading ? 'Updating...' : 'Confirm Update'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeliveryDetailModal;
