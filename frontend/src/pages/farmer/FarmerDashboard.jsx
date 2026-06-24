import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaSeedling, FaBoxOpen, FaClipboardList, FaPlus, FaArrowRight } from 'react-icons/fa';

import DashboardLayout from '../../components/common/DashboardLayout';
import CropCard from '../../components/common/CropCard';
import { useAuth } from '../../context/AuthContext';
import cropService from '../../services/cropService';
import orderService from '../../services/orderService';

const FarmerDashboard = () => {
  const { user } = useAuth();
  const [crops, setCrops]         = useState([]);
  const [orderStats, setOrderStats] = useState({ pending: 0 });
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    Promise.all([
      cropService.getMyCrops(),
      orderService.getOrderStats(),
    ])
      .then(([cropData, statsData]) => {
        setCrops(cropData.crops);
        setOrderStats(statsData.stats);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = [
    { label: 'Total Listings', value: crops.length, icon: <FaBoxOpen />, color: 'primary' },
    { label: 'Available Now', value: crops.filter((c) => c.isAvailable).length, icon: <FaSeedling />, color: 'earth' },
    { label: 'Pending Orders', value: orderStats.pending || 0, icon: <FaClipboardList />, color: 'blue' },
  ];

  return (
    <DashboardLayout>
      <div className="page-container">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="section-title">Welcome back, {user?.name?.split(' ')[0]} 🌾</h1>
          <p className="section-subtitle">Here's what's happening with your crops today</p>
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

        {/* Recent Crops */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-xl text-gray-900">Your Recent Listings</h2>
          <Link to="/farmer/crops" className="text-primary-600 font-medium text-sm flex items-center gap-1 hover:underline">
            View All <FaArrowRight className="text-xs" />
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : crops.length === 0 ? (
          <div className="card text-center py-16">
            <FaSeedling className="text-4xl text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">You haven't listed any crops yet</p>
            <Link to="/farmer/crops" className="btn-primary inline-flex items-center gap-2">
              <FaPlus /> List Your First Crop
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {crops.slice(0, 3).map((crop) => (
              <CropCard key={crop._id} crop={crop} mode="manage" />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default FarmerDashboard;
