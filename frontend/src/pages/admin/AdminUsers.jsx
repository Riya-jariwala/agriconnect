import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { FaSearch, FaUserSlash, FaUserCheck, FaTrash, FaUsers } from 'react-icons/fa';

import AdminLayout from '../../components/admin/AdminLayout';
import adminService from '../../services/adminService';

const AdminUsers = () => {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;

      const data = await adminService.getAllUsers(params);
      setUsers(data.users);
      setTotalPages(data.totalPages);
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [page, search, roleFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleToggleStatus = async (user) => {
    const action = user.isActive ? 'deactivate' : 'activate';
    if (!window.confirm(`Are you sure you want to ${action} ${user.name}'s account?`)) return;

    try {
      await adminService.toggleUserStatus(user._id);
      toast.success(`User ${action}d successfully`);
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update user status');
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Permanently delete ${user.name}'s account? This cannot be undone.`)) return;

    try {
      await adminService.deleteUser(user._id);
      toast.success('User deleted successfully');
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete user');
    }
  };

  return (
    <AdminLayout>
      <div className="page-container">
        <div className="mb-8">
          <h1 className="section-title">Manage Users</h1>
          <p className="section-subtitle">View and manage all farmers and retailers</p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="relative flex-1 min-w-[240px]">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by name, email, or phone..."
              className="input-field pl-11"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
            className="input-field w-auto"
          >
            <option value="">All Roles</option>
            <option value="farmer">Farmers</option>
            <option value="retailer">Retailers</option>
          </select>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-20">
            <FaUsers className="text-5xl text-gray-200 mx-auto mb-4" />
            <p className="text-gray-400">No users found</p>
          </div>
        ) : (
          <div className="card overflow-x-auto p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left text-gray-400">
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Contact</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Location</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{u.name}</p>
                      {u.shopName && <p className="text-xs text-gray-400">{u.shopName}</p>}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      <p>{u.email}</p>
                      <p className="text-xs">{u.phone}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${u.role === 'farmer' ? 'badge-success' : 'badge-info'}`}>{u.role}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{u.city ? `${u.city}, ` : ''}{u.state || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={u.isActive ? 'badge-success' : 'badge-danger'}>
                        {u.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleToggleStatus(u)}
                          title={u.isActive ? 'Deactivate' : 'Activate'}
                          className={`p-2 rounded-lg ${u.isActive ? 'text-earth-600 hover:bg-earth-50' : 'text-primary-600 hover:bg-primary-50'}`}
                        >
                          {u.isActive ? <FaUserSlash /> : <FaUserCheck />}
                        </button>
                        <button
                          onClick={() => handleDelete(u)}
                          title="Delete"
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-6">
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

export default AdminUsers;
