import API from './api';

export const transportService = {
  assignTransport: async (orderId, transportData) => {
    const { data } = await API.post(`/transport/${orderId}`, transportData);
    return data;
  },

  getDeliveryByOrder: async (orderId) => {
    const { data } = await API.get(`/transport/${orderId}`);
    return data;
  },

  getFarmerDeliveries: async () => {
    const { data } = await API.get('/transport/farmer/list');
    return data;
  },

  getRetailerDeliveries: async () => {
    const { data } = await API.get('/transport/retailer/list');
    return data;
  },

  addTrackingUpdate: async (orderId, update) => {
    const { data } = await API.patch(`/transport/${orderId}/track`, update);
    return data;
  },
};

export default transportService;
