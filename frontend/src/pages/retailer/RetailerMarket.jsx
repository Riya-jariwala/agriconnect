import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { FaSearch, FaFilter, FaSeedling, FaTimes } from 'react-icons/fa';

import DashboardLayout from '../../components/common/DashboardLayout';
import CropCard from '../../components/common/CropCard';
import CropDetailModal from '../../components/retailer/CropDetailModal';
import PlaceOrderModal from '../../components/retailer/PlaceOrderModal';
import { useAuth } from '../../context/AuthContext';
import cropService from '../../services/cropService';

const CATEGORIES = ['Grain', 'Vegetable', 'Fruit', 'Spice', 'Pulses', 'Oilseed', 'Dairy', 'Sugarcane', 'Cotton', 'Other'];

const RetailerMarket = () => {
  const { user } = useAuth();
  const [crops, setCrops]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    search: '', category: '', state: '', minPrice: '', maxPrice: '',
    isOrganic: false, sortBy: 'newest',
  });

  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedCrop, setSelectedCrop] = useState(null);
  const [detailOpen, setDetailOpen]     = useState(false);
  const [orderModalOpen, setOrderModalOpen] = useState(false);

  const fetchCrops = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (filters.search)   params.search   = filters.search;
      if (filters.category) params.category = filters.category;
      if (filters.state)    params.state    = filters.state;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters.isOrganic) params.isOrganic = true;
      if (filters.sortBy !== 'newest') params.sortBy = filters.sortBy;

      const data = await cropService.getAllCrops(params);
      setCrops(data.crops);
      setTotalPages(data.totalPages);
    } catch (error) {
      toast.error('Failed to load marketplace');
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    fetchCrops();
  }, [fetchCrops]);

  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFilters({ ...filters, [name]: type === 'checkbox' ? checked : value });
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ search: '', category: '', state: '', minPrice: '', maxPrice: '', isOrganic: false, sortBy: 'newest' });
    setPage(1);
  };

  const handleViewCrop = (crop) => {
    setSelectedCrop(crop);
    setDetailOpen(true);
  };

  const handleOrderClick = (crop) => {
    setSelectedCrop(crop);
    setDetailOpen(false);
    setOrderModalOpen(true);
  };

  const handleOrderSuccess = () => {
    fetchCrops(); // refresh listings since quantity changed
  };

  const activeFilterCount = [filters.category, filters.state, filters.minPrice, filters.maxPrice, filters.isOrganic].filter(Boolean).length;

  return (
    <DashboardLayout>
      <div className="page-container">
        {/* Header */}
        <div className="mb-8">
          <h1 className="section-title">Marketplace</h1>
          <p className="section-subtitle">Browse fresh crops directly from farmers across India</p>
        </div>

        {/* Search + Filter Bar */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="relative flex-1 min-w-[240px]">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search crops by name..."
              className="input-field pl-11"
            />
          </div>

          <select name="sortBy" value={filters.sortBy} onChange={handleFilterChange} className="input-field w-auto">
            <option value="newest">Newest First</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
            <option value="popular">Most Popular</option>
          </select>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-secondary flex items-center gap-2 relative"
          >
            <FaFilter /> Filters
            {activeFilterCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-primary-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="card mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Filter Crops</h3>
              <button onClick={clearFilters} className="text-sm text-red-500 flex items-center gap-1">
                <FaTimes /> Clear All
              </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="input-label">Category</label>
                <select name="category" value={filters.category} onChange={handleFilterChange} className="input-field">
                  <option value="">All Categories</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="input-label">State</label>
                <input name="state" value={filters.state} onChange={handleFilterChange}
                  placeholder="e.g. Gujarat" className="input-field" />
              </div>

              <div>
                <label className="input-label">Min Price (₹)</label>
                <input type="number" name="minPrice" value={filters.minPrice} onChange={handleFilterChange}
                  placeholder="0" className="input-field" />
              </div>

              <div>
                <label className="input-label">Max Price (₹)</label>
                <input type="number" name="maxPrice" value={filters.maxPrice} onChange={handleFilterChange}
                  placeholder="1000" className="input-field" />
              </div>
            </div>

            <label className="flex items-center gap-2 mt-4 cursor-pointer">
              <input type="checkbox" name="isOrganic" checked={filters.isOrganic} onChange={handleFilterChange}
                className="w-4 h-4 text-primary-600 rounded" />
              <span className="text-sm text-gray-700">Show only organic crops</span>
            </label>
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="text-center py-20">
            <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-400">Loading marketplace...</p>
          </div>
        ) : crops.length === 0 ? (
          <div className="text-center py-20">
            <FaSeedling className="text-5xl text-gray-200 mx-auto mb-4" />
            <h3 className="font-display font-bold text-gray-700 text-lg mb-2">No crops found</h3>
            <p className="text-gray-400">Try adjusting your search or filters</p>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {crops.map((crop) => (
                <CropCard key={crop._id} crop={crop} mode="browse" onView={handleViewCrop} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-10 h-10 rounded-xl font-medium transition-colors
                      ${p === page ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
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
        onSuccess={handleOrderSuccess}
        retailerProfile={user}
      />
    </DashboardLayout>
  );
};

export default RetailerMarket;
