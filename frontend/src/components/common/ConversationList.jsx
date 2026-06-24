import React from 'react';
import { FaSeedling } from 'react-icons/fa';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');

const formatTime = (dateStr) => {
  const date = new Date(dateStr);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();

  if (isToday) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString([], { day: '2-digit', month: 'short' });
};

const ConversationList = ({ conversations, activeOrderId, onSelect, loading }) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-3 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-6">
        <FaSeedling className="text-4xl text-gray-200 mb-3" />
        <p className="text-gray-400 text-sm">No conversations yet</p>
        <p className="text-gray-300 text-xs mt-1">Conversations appear once you have an order</p>
      </div>
    );
  }

  return (
    <div className="overflow-y-auto h-full">
      {conversations.map((conv) => {
        const cropImage = conv.crop?.images?.[0] ? `${API_BASE}${conv.crop.images[0]}` : null;
        const isActive  = conv.orderId === activeOrderId;

        return (
          <button
            key={conv.orderId}
            onClick={() => onSelect(conv)}
            className={`w-full flex items-center gap-3 px-4 py-3 border-b border-gray-50 text-left transition-colors
              ${isActive ? 'bg-primary-50' : 'hover:bg-gray-50'}`}
          >
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                {cropImage ? (
                  <img src={cropImage} alt="" className="w-full h-full object-cover" />
                ) : (
                  <FaSeedling className="text-gray-300" />
                )}
              </div>
              {conv.unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {conv.unreadCount}
                </span>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className={`text-sm truncate ${conv.unreadCount > 0 ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>
                  {conv.otherParty?.name}
                </p>
                {conv.lastMessage && (
                  <span className="text-[11px] text-gray-400 flex-shrink-0 ml-2">
                    {formatTime(conv.lastMessage.createdAt)}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 truncate">{conv.crop?.name} · #{conv.orderNumber}</p>
              {conv.lastMessage ? (
                <p className={`text-xs truncate mt-0.5 ${conv.unreadCount > 0 ? 'text-gray-700 font-medium' : 'text-gray-400'}`}>
                  {conv.lastMessage.senderIsMe ? 'You: ' : ''}{conv.lastMessage.content}
                </p>
              ) : (
                <p className="text-xs text-gray-300 italic mt-0.5">No messages yet</p>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default ConversationList;
