import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FaPlus, FaSeedling, FaSearch } from 'react-icons/fa';

import DashboardLayout from '../../components/common/DashboardLayout';
import CropCard from '../../components/common/CropCard';
import CropFormModal from '../../components/farmer/CropFormModal';
import { useAuth } from '../../context/AuthContext';
import cropService from '../../services/cropService';

const FarmerCrops = () => {
  const { user } = useAuth();
  const [crops, setCrops]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');

  const [modalOpen, setModalOpen]     = useState(false);
  const [editingCrop, setEditingCrop] = useState(null);

  const fetchCrops = async () => {
    setLoading(true);
    try {
      const data = await cropService.getMyCrops();
      setCrops(data.crops);
    } catch (error) {
      toast.error('Failed to load your crops');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCrops();
  }, []);

  const handleAddNew = () => {
    setEditingCrop(null);
    setModalOpen(true);
  };

  const handleEdit = (crop) => {
    setEditingCrop(crop);
    setModalOpen(true);
  };

  const handleDelete = async (crop) => {
    if (!window.confirm(`Delete "${crop.name}" listing? This cannot be undone.`)) return;
    try {
      await cropService.deleteCrop(crop._id);
      toast.success('Crop listing deleted');
      fetchCrops();
    } catch (error) {
      toast.error('Failed to delete crop');
    }
  };

  const handleToggleAvailability = async (crop) => {
    try {
      await cropService.toggleAvailability(crop._id);
      toast.success(crop.isAvailable ? 'Marked as sold out' : 'Relisted as available');
      fetchCrops();
    } catch (error) {
      toast.error('Failed to update availability');
    }
  };

  const filteredCrops = crops.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="page-container">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="section-title">My Crops</h1>
            <p className="section-subtitle">Manage your crop listings on the marketplace</p>
          </div>
          <button onClick={handleAddNew} className="btn-primary flex items-center gap-2">
            <FaPlus /> List New Crop
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-6 max-w-md">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your crops..."
            className="input-field pl-11"
          />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="card text-center py-4">
            <p className="text-2xl font-bold text-gray-900">{crops.length}</p>
            <p className="text-xs text-gray-400">Total Listings</p>
          </div>
          <div className="card text-center py-4">
            <p className="text-2xl font-bold text-primary-600">{crops.filter((c) => c.isAvailable).length}</p>
            <p className="text-xs text-gray-400">Available</p>
          </div>
          <div className="card text-center py-4">
            <p className="text-2xl font-bold text-gray-400">{crops.filter((c) => !c.isAvailable).length}</p>
            <p className="text-xs text-gray-400">Sold Out</p>
          </div>
        </div>

        {/* Crop Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-400">Loading your crops...</p>
          </div>
        ) : filteredCrops.length === 0 ? (
          <div className="text-center py-20">
            <FaSeedling className="text-5xl text-gray-200 mx-auto mb-4" />
            <h3 className="font-display font-bold text-gray-700 text-lg mb-2">No crops listed yet</h3>
            <p className="text-gray-400 mb-6">Start by listing your first crop on the marketplace</p>
            <button onClick={handleAddNew} className="btn-primary inline-flex items-center gap-2">
              <FaPlus /> List Your First Crop
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCrops.map((crop) => (
              <CropCard
                key={crop._id}
                crop={crop}
                mode="manage"
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggleAvailability={handleToggleAvailability}
              />
            ))}
          </div>
        )}
      </div>

      <CropFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchCrops}
        editingCrop={editingCrop}
        farmerState={user?.state}
      />
    </DashboardLayout>
  );
};

export default FarmerCrops;
