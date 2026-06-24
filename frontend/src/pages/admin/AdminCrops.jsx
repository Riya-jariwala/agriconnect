import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { FaSearch, FaEyeSlash, FaEye, FaTrash, FaSeedling } from 'react-icons/fa';

import AdminLayout from '../../components/admin/AdminLayout';
import adminService from '../../services/adminService';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');

const AdminCrops = () => {
  const [crops, setCrops]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [page, setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchCrops = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (search) params.search = search;

      const data = await adminService.getAllCrops(params);
      setCrops(data.crops);
      setTotalPages(data.totalPages);
    } catch (error) {
      toast.error('Failed to load crops');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchCrops();
  }, [fetchCrops]);

  const handleToggleApproval = async (crop) => {
    try {
      await adminService.toggleCropApproval(crop._id);
      toast.success(`Crop ${crop.isApproved ? 'hidden' : 'approved'} successfully`);
      fetchCrops();
    } catch (error) {
      toast.error('Failed to update crop');
    }
  };

  const handleDelete = async (crop) => {
    if (!window.confirm(`Permanently delete "${crop.name}" listing?`)) return;
    try {
      await adminService.deleteCrop(crop._id);
      toast.success('Crop listing removed');
      fetchCrops();
    } catch (error) {
      toast.error('Failed to delete crop');
    }
  };

  return (
    <AdminLayout>
      <div className="page-container">
        <div className="mb-8">
          <h1 className="section-title">Manage Crops</h1>
          <p className="section-subtitle">Moderate crop listings across the platform</p>
        </div>

        <div className="relative mb-6 max-w-md">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search crops..."
            className="input-field pl-11"
          />
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : crops.length === 0 ? (
          <div className="text-center py-20">
            <FaSeedling className="text-5xl text-gray-200 mx-auto mb-4" />
            <p className="text-gray-400">No crops found</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {crops.map((crop) => {
              const imageUrl = crop.images?.[0] ? `${API_BASE}${crop.images[0]}` : null;
              return (
                <div key={crop._id} className="card overflow-hidden p-0">
                  <div className="h-32 bg-gray-100 relative">
                    {imageUrl ? (
                      <img src={imageUrl} alt={crop.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300">
                        <FaSeedling className="text-3xl" />
                      </div>
                    )}
                    {!crop.isApproved && (
                      <span className="absolute top-2 left-2 badge-danger">Hidden</span>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="font-semibold text-gray-900">{crop.name}</p>
                    <p className="text-xs text-gray-400 mb-2">by {crop.farmer?.name} · {crop.farmer?.state}</p>
                    <p className="text-sm text-primary-700 font-bold mb-3">₹{crop.price}/{crop.unit}</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleToggleApproval(crop)}
                        className={`flex-1 text-xs py-2 rounded-lg flex items-center justify-center gap-1
                          ${crop.isApproved ? 'bg-earth-50 text-earth-600' : 'bg-primary-50 text-primary-600'}`}
                      >
                        {crop.isApproved ? <><FaEyeSlash /> Hide</> : <><FaEye /> Show</>}
                      </button>
                      <button
                        onClick={() => handleDelete(crop)}
                        className="flex-1 text-xs py-2 rounded-lg bg-red-50 text-red-600 flex items-center justify-center gap-1"
                      >
                        <FaTrash /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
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
      </div>
    </AdminLayout>
  );
};

export default AdminCrops;
