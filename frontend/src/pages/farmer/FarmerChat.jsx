import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';

import DashboardLayout from '../../components/common/DashboardLayout';
import ConversationList from '../../components/common/ConversationList';
import ChatWindow from '../../components/common/ChatWindow';
import chatService from '../../services/chatService';
import socket from '../../socket/socket';

const FarmerChat = () => {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [activeConv, setActiveConv]       = useState(null);
  const [showChatOnMobile, setShowChatOnMobile] = useState(false);

  const fetchConversations = useCallback(async () => {
    try {
      const data = await chatService.getConversations();
      setConversations(data.conversations);
    } catch (error) {
      toast.error('Failed to load conversations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Refresh conversation list when a new message notification arrives
  useEffect(() => {
    const handleNotification = () => fetchConversations();
    socket.on('new_message_notification', handleNotification);
    return () => socket.off('new_message_notification', handleNotification);
  }, [fetchConversations]);

  const handleSelect = (conv) => {
    setActiveConv(conv);
    setShowChatOnMobile(true);
    // Optimistically clear unread badge
    setConversations((prev) =>
      prev.map((c) => (c.orderId === conv.orderId ? { ...c, unreadCount: 0 } : c))
    );
  };

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-4rem)] lg:h-screen flex">
        {/* Conversation List */}
        <div className={`w-full lg:w-96 border-r border-gray-100 bg-white flex-shrink-0
          ${showChatOnMobile ? 'hidden lg:block' : 'block'}`}>
          <div className="px-4 py-4 border-b border-gray-100">
            <h2 className="font-display font-bold text-lg text-gray-900">Messages</h2>
            <p className="text-xs text-gray-400">Chat with retailers about your orders</p>
          </div>
          <ConversationList
            conversations={conversations}
            activeOrderId={activeConv?.orderId}
            onSelect={handleSelect}
            loading={loading}
          />
        </div>

        {/* Chat Window */}
        <div className={`flex-1 ${showChatOnMobile ? 'block' : 'hidden lg:block'}`}>
          <ChatWindow conversation={activeConv} onBack={() => setShowChatOnMobile(false)} />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FarmerChat;
