import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import {
  FaSeedling, FaStore, FaBoxOpen, FaClipboardList,
  FaRupeeSign, FaCheckCircle, FaTimesCircle,
} from 'react-icons/fa';

import AdminLayout from '../../components/admin/AdminLayout';
import adminService from '../../services/adminService';

const AdminDashboard = () => {
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getDashboardStats()
      .then((data) => setStats(data.stats))
      .catch(() => toast.error('Failed to load dashboard stats'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  const maxTrend = Math.max(...(stats?.recentOrdersTrend?.map((t) => t.count) || [1]), 1);

  return (
    <AdminLayout>
      <div className="page-container">
        <div className="mb-8">
          <h1 className="section-title">Admin Dashboard</h1>
          <p className="section-subtitle">Platform-wide overview and analytics</p>
        </div>

        {/* Top Stats Row */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="card flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center text-xl">
              <FaSeedling />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.users.totalFarmers}</p>
              <p className="text-xs text-gray-400">Farmers</p>
            </div>
          </div>

          <div className="card flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-earth-100 text-earth-600 flex items-center justify-center text-xl">
              <FaStore />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.users.totalRetailers}</p>
              <p className="text-xs text-gray-400">Retailers</p>
            </div>
          </div>

          <div className="card flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center text-xl">
              <FaBoxOpen />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.crops.total}</p>
              <p className="text-xs text-gray-400">Total Crop Listings</p>
            </div>
          </div>

          <div className="card flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-100 text-green-600 flex items-center justify-center text-xl">
              <FaRupeeSign />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">₹{stats.totalRevenue.toLocaleString()}</p>
              <p className="text-xs text-gray-400">Platform Revenue (Delivered)</p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Order Status Breakdown */}
          <div className="card lg:col-span-1">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FaClipboardList className="text-primary-600" /> Orders Overview
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Total Orders</span>
                <span className="font-bold text-gray-900">{stats.orders.total}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 flex items-center gap-1"><FaClipboardList className="text-earth-500 text-xs" /> Pending</span>
                <span className="font-bold text-gray-900">{stats.orders.pending}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 flex items-center gap-1"><FaCheckCircle className="text-primary-500 text-xs" /> Delivered</span>
                <span className="font-bold text-gray-900">{stats.orders.delivered}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 flex items-center gap-1"><FaTimesCircle className="text-red-500 text-xs" /> Cancelled</span>
                <span className="font-bold text-gray-900">{stats.orders.cancelled}</span>
              </div>
            </div>
          </div>

          {/* Orders Trend Chart (simple bar chart) */}
          <div className="card lg:col-span-2">
            <h3 className="font-semibold text-gray-900 mb-4">Orders — Last 7 Days</h3>
            {stats.recentOrdersTrend.length === 0 ? (
              <p className="text-gray-400 text-sm py-8 text-center">No order activity in the last 7 days</p>
            ) : (
              <div className="flex items-end justify-between gap-2 h-40">
                {stats.recentOrdersTrend.map((day) => (
                  <div key={day._id} className="flex-1 flex flex-col items-center gap-2">
                    <div
                      className="bg-primary-500 rounded-t-lg w-full transition-all"
                      style={{ height: `${(day.count / maxTrend) * 100}%`, minHeight: '4px' }}
                    />
                    <span className="text-[10px] text-gray-400">{day._id.slice(5)}</span>
                    <span className="text-xs font-semibold text-gray-700 -mt-1">{day.count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Top Categories */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Top Crop Categories</h3>
          {stats.topCategories.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">No crops listed yet</p>
          ) : (
            <div className="space-y-3">
              {stats.topCategories.map((cat) => (
                <div key={cat._id} className="flex items-center gap-3">
                  <span className="text-sm text-gray-700 w-28">{cat._id}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-2.5">
                    <div
                      className="bg-primary-500 h-2.5 rounded-full"
                      style={{ width: `${(cat.count / stats.topCategories[0].count) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-900 w-8 text-right">{cat.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
