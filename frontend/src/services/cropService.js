import API from './api';

export const cropService = {
  // Public — browse marketplace
  getAllCrops: async (params = {}) => {
    const { data } = await API.get('/crops', { params });
    return data;
  },

  getCropById: async (id) => {
    const { data } = await API.get(`/crops/${id}`);
    return data;
  },

  // Farmer — manage own crops
  getMyCrops: async () => {
    const { data } = await API.get('/crops/my-crops/list');
    return data;
  },

  createCrop: async (formData) => {
    const { data } = await API.post('/crops', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  updateCrop: async (id, formData) => {
    const { data } = await API.put(`/crops/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  deleteCrop: async (id) => {
    const { data } = await API.delete(`/crops/${id}`);
    return data;
  },

  removeCropImage: async (id, imageUrl) => {
    const { data } = await API.delete(`/crops/${id}/images`, { data: { imageUrl } });
    return data;
  },

  toggleAvailability: async (id) => {
    const { data } = await API.patch(`/crops/${id}/availability`);
    return data;
  },
};

export default cropService;
