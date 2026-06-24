import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { FaTruck } from 'react-icons/fa';

import DashboardLayout from '../../components/common/DashboardLayout';
import DeliveryStatusBadge from '../../components/common/DeliveryStatusBadge';
import DeliveryDetailModal from '../../components/common/DeliveryDetailModal';
import transportService from '../../services/transportService';
import socket from '../../socket/socket';

const RetailerTransport = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading]       = useState(true);

  const [detailModalOpen, setDetailModalOpen]     = useState(false);
  const [selectedDelivery, setSelectedDelivery]   = useState(null);

  const fetchDeliveries = useCallback(async () => {
    try {
      const data = await transportService.getRetailerDeliveries();
      setDeliveries(data.deliveries);
    } catch (error) {
      toast.error('Failed to load deliveries');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDeliveries();
  }, [fetchDeliveries]);

  // Real-time updates
  useEffect(() => {
    const handleAssigned = (delivery) => {
      toast.success(`🚚 Transport assigned for order #${delivery.order?.orderNumber}`);
      fetchDeliveries();
    };
    const handleUpdated = (delivery) => {
      toast.info(`📍 Delivery #${delivery.order?.orderNumber} is now ${delivery.status.replace('_', ' ')}`);
      fetchDeliveries();
    };

    socket.on('delivery_assigned', handleAssigned);
    socket.on('delivery_updated', handleUpdated);
    return () => {
      socket.off('delivery_assigned', handleAssigned);
      socket.off('delivery_updated', handleUpdated);
    };
  }, [fetchDeliveries]);

  const handleViewDelivery = (delivery) => {
    setSelectedDelivery(delivery);
    setDetailModalOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="page-container">
        <div className="mb-8">
          <h1 className="section-title">Track Deliveries</h1>
          <p className="section-subtitle">See the live status of crops on their way to you</p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="w-12 h-12 border-4 border-earth-500 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : deliveries.length === 0 ? (
          <div className="text-center py-20">
            <FaTruck className="text-5xl text-gray-200 mx-auto mb-4" />
            <h3 className="font-display font-bold text-gray-700 text-lg mb-2">No deliveries yet</h3>
            <p className="text-gray-400">Once a farmer assigns transport, it will appear here</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {deliveries.map((delivery) => (
              <div key={delivery._id} className="card-hover" onClick={() => handleViewDelivery(delivery)}>
                <div className="flex items-center justify-between mb-3">
                  <p className="font-semibold text-gray-900">#{delivery.order?.orderNumber}</p>
                  <DeliveryStatusBadge status={delivery.status} />
                </div>
                <p className="text-sm text-gray-600 mb-1">{delivery.transporterName}</p>
                <p className="text-xs text-gray-400">{delivery.vehicleNumber} · from {delivery.farmer?.name}</p>
                {delivery.currentLocation && (
                  <p className="text-xs text-primary-600 mt-2">📍 {delivery.currentLocation}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <DeliveryDetailModal
        delivery={selectedDelivery}
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        viewAs="retailer"
      />
    </DashboardLayout>
  );
};

export default RetailerTransport;
