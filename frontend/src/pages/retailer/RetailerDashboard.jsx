import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaStore, FaShoppingCart, FaClipboardList, FaArrowRight, FaSeedling } from 'react-icons/fa';

import DashboardLayout from '../../components/common/DashboardLayout';
import CropCard from '../../components/common/CropCard';
import CropDetailModal from '../../components/retailer/CropDetailModal';
import PlaceOrderModal from '../../components/retailer/PlaceOrderModal';
import { useAuth } from '../../context/AuthContext';
import cropService from '../../services/cropService';
import orderService from '../../services/orderService';
import { toast } from 'react-toastify';

const RetailerDashboard = () => {
  const { user } = useAuth();
  const [crops, setCrops]     = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCrop, setSelectedCrop] = useState(null);
  const [detailOpen, setDetailOpen]     = useState(false);
  const [orderModalOpen, setOrderModalOpen] = useState(false);

  const [orderStats, setOrderStats] = useState({ total: 0, active: 0 });

  useEffect(() => {
    cropService.getAllCrops({ limit: 3, sortBy: 'newest' })
      .then((data) => setCrops(data.crops))
      .catch(() => {})
      .finally(() => setLoading(false));

    orderService.getOrderStats()
      .then((data) => setOrderStats(data.stats))
      .catch(() => {});
  }, []);

  const stats = [
    { label: 'Browse Listings', value: crops.length > 0 ? '100+' : '0', icon: <FaStore />, color: 'earth' },
    { label: 'My Orders', value: orderStats.total || 0, icon: <FaShoppingCart />, color: 'primary' },
    { label: 'Active Orders', value: orderStats.active || 0, icon: <FaClipboardList />, color: 'blue' },
  ];

  const handleViewCrop = (crop) => {
    setSelectedCrop(crop);
    setDetailOpen(true);
  };

  const handleOrderClick = (crop) => {
    setSelectedCrop(crop);
    setDetailOpen(false);
    setOrderModalOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="page-container">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="section-title">Welcome back, {user?.name?.split(' ')[0]} 🛒</h1>
          <p className="section-subtitle">Fresh crops directly from farmers, no middlemen</p>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          {stats.map((s) => (
            <div key={s.label} className="card flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-${s.color}-100 text-${s.color}-600 text-xl`}>
                {s.icon}
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                <p className="text-xs text-gray-400">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Latest Crops */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-xl text-gray-900">Latest on the Marketplace</h2>
          <Link to="/retailer/market" className="text-earth-600 font-medium text-sm flex items-center gap-1 hover:underline">
            Browse All <FaArrowRight className="text-xs" />
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="w-10 h-10 border-4 border-earth-500 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : crops.length === 0 ? (
          <div className="card text-center py-16">
            <FaSeedling className="text-4xl text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500">No crops listed yet. Check back soon!</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {crops.map((crop) => (
              <CropCard key={crop._id} crop={crop} mode="browse" onView={handleViewCrop} />
            ))}
          </div>
        )}
      </div>

      <CropDetailModal
        crop={selectedCrop}
        isOpen={detailOpen}
        onClose={() => setDetailOpen(false)}
        onOrderClick={handleOrderClick}
      />

      <PlaceOrderModal
        crop={selectedCrop}
        isOpen={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        onSuccess={() => {
          cropService.getAllCrops({ limit: 3, sortBy: 'newest' }).then((data) => setCrops(data.crops));
        }}
        retailerProfile={user}
      />
    </DashboardLayout>
  );
};

export default RetailerDashboard;
