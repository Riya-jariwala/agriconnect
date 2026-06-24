import API from './api';

export const authService = {
  register: async (userData) => {
    const { data } = await API.post('/auth/register', userData);
    return data;
  },

  login: async (credentials) => {
    const { data } = await API.post('/auth/login', credentials);
    return data;
  },

  getMe: async () => {
    const { data } = await API.get('/auth/me');
    return data;
  },

  updateProfile: async (updates) => {
    const { data } = await API.put('/auth/profile', updates);
    return data;
  },

  changePassword: async (passwords) => {
    const { data } = await API.put('/auth/change-password', passwords);
    return data;
  },
};

export default authService;
