import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { FaTruck, FaBoxOpen } from 'react-icons/fa';

import DashboardLayout from '../../components/common/DashboardLayout';
import DeliveryStatusBadge from '../../components/common/DeliveryStatusBadge';
import AssignTransportModal from '../../components/farmer/AssignTransportModal';
import DeliveryDetailModal from '../../components/common/DeliveryDetailModal';
import orderService from '../../services/orderService';
import transportService from '../../services/transportService';

const FarmerTransport = () => {
  const [readyOrders, setReadyOrders] = useState([]); // confirmed/packed orders without transport yet
  const [deliveries, setDeliveries]   = useState([]);
  const [loading, setLoading]         = useState(true);

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder]     = useState(null);

  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [ordersData, deliveriesData] = await Promise.all([
        orderService.getFarmerOrders(),
        transportService.getFarmerDeliveries(),
      ]);

      const deliveryOrderIds = new Set(deliveriesData.deliveries.map((d) => d.order?._id || d.order));

      const needsTransport = ordersData.orders.filter(
        (o) => ['confirmed', 'packed'].includes(o.status) && !deliveryOrderIds.has(o._id)
      );

      setReadyOrders(needsTransport);
      setDeliveries(deliveriesData.deliveries);
    } catch (error) {
      toast.error('Failed to load transport data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAssignClick = (order) => {
    setSelectedOrder(order);
    setAssignModalOpen(true);
  };

  const handleViewDelivery = (delivery) => {
    setSelectedDelivery(delivery);
    setDetailModalOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="page-container">
        <div className="mb-8">
          <h1 className="section-title">Transport &amp; Delivery</h1>
          <p className="section-subtitle">Assign transporters and track deliveries to retailers</p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : (
          <>
            {/* Orders needing transport */}
            {readyOrders.length > 0 && (
              <div className="mb-10">
                <h2 className="font-display font-bold text-lg text-gray-900 mb-4">Ready for Transport</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {readyOrders.map((order) => (
                    <div key={order._id} className="card">
                      <div className="flex items-center justify-between mb-3">
                        <p className="font-semibold text-gray-900">{order.crop?.name}</p>
                        <span className="badge-gray">#{order.orderNumber}</span>
                      </div>
                      <p className="text-sm text-gray-500 mb-1">{order.quantity} {order.unit} → {order.retailer?.name}</p>
                      <p className="text-xs text-gray-400 mb-4">{order.retailer?.city}, {order.retailer?.state}</p>
                      <button onClick={() => handleAssignClick(order)} className="btn-primary w-full flex items-center justify-center gap-2 text-sm">
                        <FaTruck /> Assign Transport
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Active / past deliveries */}
            <div>
              <h2 className="font-display font-bold text-lg text-gray-900 mb-4">Deliveries</h2>
              {deliveries.length === 0 ? (
                <div className="text-center py-16">
                  <FaBoxOpen className="text-4xl text-gray-200 mx-auto mb-3" />
                  <p className="text-gray-400">No deliveries assigned yet</p>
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
                      <p className="text-xs text-gray-400">{delivery.vehicleNumber} · to {delivery.retailer?.name}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <AssignTransportModal
        order={selectedOrder}
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        onSuccess={fetchData}
      />

      <DeliveryDetailModal
        delivery={selectedDelivery}
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        onSuccess={fetchData}
        viewAs="farmer"
      />
    </DashboardLayout>
  );
};

export default FarmerTransport;
