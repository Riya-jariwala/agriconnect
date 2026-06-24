import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { FaClipboardList } from 'react-icons/fa';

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
];

const FarmerOrders = () => {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await orderService.getFarmerOrders(activeTab || undefined);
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

  // Listen for new orders in real-time
  useEffect(() => {
    const handleNewOrder = (order) => {
      toast.success(`🛒 New order received for ${order.crop?.name}!`);
      fetchOrders();
    };
    socket.on('new_order', handleNewOrder);
    return () => socket.off('new_order', handleNewOrder);
  }, [fetchOrders]);

  const handleUpdateStatus = async (order, newStatus) => {
    const labels = { confirmed: 'confirm', rejected: 'reject', packed: 'mark as packed', in_transit: 'mark in transit', delivered: 'mark delivered' };
    if (!window.confirm(`Are you sure you want to ${labels[newStatus] || 'update'} this order?`)) return;

    try {
      await orderService.updateOrderStatus(order._id, newStatus);
      toast.success(`Order ${newStatus} successfully`);
      fetchOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update order');
    }
  };

  return (
    <DashboardLayout>
      <div className="page-container">
        <div className="mb-8">
          <h1 className="section-title">Incoming Orders</h1>
          <p className="section-subtitle">Manage orders placed by retailers for your crops</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors
                ${activeTab === tab.key ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-400">Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20">
            <FaClipboardList className="text-5xl text-gray-200 mx-auto mb-4" />
            <h3 className="font-display font-bold text-gray-700 text-lg mb-2">No orders found</h3>
            <p className="text-gray-400">Orders from retailers will appear here</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {orders.map((order) => (
              <OrderCard key={order._id} order={order} viewAs="farmer" onUpdateStatus={handleUpdateStatus} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default FarmerOrders;
