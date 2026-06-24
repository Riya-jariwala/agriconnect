import API from './api';

export const orderService = {
  placeOrder: async (orderData) => {
    const { data } = await API.post('/orders', orderData);
    return data;
  },

  getFarmerOrders: async (status) => {
    const { data } = await API.get('/orders/farmer', { params: status ? { status } : {} });
    return data;
  },

  getRetailerOrders: async (status) => {
    const { data } = await API.get('/orders/retailer', { params: status ? { status } : {} });
    return data;
  },

  getOrderById: async (id) => {
    const { data } = await API.get(`/orders/${id}`);
    return data;
  },

  updateOrderStatus: async (id, status) => {
    const { data } = await API.patch(`/orders/${id}/status`, { status });
    return data;
  },

  cancelOrder: async (id, reason) => {
    const { data } = await API.patch(`/orders/${id}/cancel`, { reason });
    return data;
  },

  getOrderStats: async () => {
    const { data } = await API.get('/orders/stats');
    return data;
  },
};

export default orderService;
