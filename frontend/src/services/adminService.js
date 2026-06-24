import API from './api';

export const adminService = {
  getDashboardStats: async () => {
    const { data } = await API.get('/admin/stats');
    return data;
  },

  getAllUsers: async (params = {}) => {
    const { data } = await API.get('/admin/users', { params });
    return data;
  },

  toggleUserStatus: async (id) => {
    const { data } = await API.patch(`/admin/users/${id}/toggle-status`);
    return data;
  },

  deleteUser: async (id) => {
    const { data } = await API.delete(`/admin/users/${id}`);
    return data;
  },

  getAllCrops: async (params = {}) => {
    const { data } = await API.get('/admin/crops', { params });
    return data;
  },

  toggleCropApproval: async (id) => {
    const { data } = await API.patch(`/admin/crops/${id}/toggle-approval`);
    return data;
  },

  deleteCrop: async (id) => {
    const { data } = await API.delete(`/admin/crops/${id}`);
    return data;
  },

  getAllOrders: async (params = {}) => {
    const { data } = await API.get('/admin/orders', { params });
    return data;
  },
};

export default adminService;
