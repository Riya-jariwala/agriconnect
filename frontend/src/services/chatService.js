import API from './api';

export const chatService = {
  getConversations: async () => {
    const { data } = await API.get('/chat');
    return data;
  },

  getMessages: async (orderId) => {
    const { data } = await API.get(`/chat/${orderId}`);
    return data;
  },

  sendMessage: async (orderId, content) => {
    const { data } = await API.post(`/chat/${orderId}`, { content });
    return data;
  },

  getUnreadCount: async () => {
    const { data } = await API.get('/chat/unread-count');
    return data;
  },
};

export default chatService;
