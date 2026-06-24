import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { FaShoppingCart } from 'react-icons/fa';

import DashboardLayout from '../../components/common/DashboardLayout';
import OrderCard from '../../components/common/OrderCard';
import orderService from '../../services/orderService';
import socket from '../../socket/socket';

const TABS = [
  { key: '',           label: 'All' },
  { key: 'pending',    label: 'Pending' },
  { key: 'confirmed',  label: 'Confirmed' },
  { key: 'packed',     label: 'Packed' },
  { key: 'in_transit', label: 'In Transit' },
  { key: 'delivered',  label: 'Delivered' },
  { key: 'cancelled',  label: 'Cancelled' },
];

const RetailerOrders = () => {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await orderService.getRetailerOrders(activeTab || undefined);
      setOrders(data.orders);
    } catch (error) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Listen for status updates in real-time
  useEffect(() => {
    const handleStatusUpdate = (order) => {
      toast.info(`📦 Order ${order.orderNumber} is now ${order.status.replace('_', ' ')}`);
      fetchOrders();
    };
    socket.on('order_status_updated', handleStatusUpdate);
    return () => socket.off('order_status_updated', handleStatusUpdate);
  }, [fetchOrders]);

  const handleCancel = async (order) => {
    if (!window.confirm('Cancel this order? This cannot be undone.')) return;
    try {
      await orderService.cancelOrder(order._id, 'Cancelled by retailer');
      toast.success('Order cancelled');
      fetchOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel order');
    }
  };

  return (
    <DashboardLayout>
      <div className="page-container">
        <div className="mb-8">
          <h1 className="section-title">My Orders</h1>
          <p className="section-subtitle">Track all the crops you've ordered from farmers</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors
                ${activeTab === tab.key ? 'bg-earth-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="w-12 h-12 border-4 border-earth-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-400">Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20">
            <FaShoppingCart className="text-5xl text-gray-200 mx-auto mb-4" />
            <h3 className="font-display font-bold text-gray-700 text-lg mb-2">No orders yet</h3>
            <p className="text-gray-400">Browse the marketplace to place your first order</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {orders.map((order) => (
              <OrderCard key={order._id} order={order} viewAs="retailer" onCancel={handleCancel} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default RetailerOrders;
