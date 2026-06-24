import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import { FaPaperPlane, FaSeedling, FaArrowLeft } from 'react-icons/fa';

import OrderStatusBadge from './OrderStatusBadge';
import chatService from '../../services/chatService';
import socket from '../../socket/socket';
import { useAuth } from '../../context/AuthContext';

const formatMsgTime = (dateStr) =>
  new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const formatDateDivider = (dateStr) => {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' });
};

const ChatWindow = ({ conversation, onBack }) => {
  const { user } = useAuth();
  const [messages, setMessages]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [input, setInput]         = useState('');
  const [otherTyping, setOtherTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const orderId = conversation?.orderId;

  // Fetch chat history + join socket room
  useEffect(() => {
    if (!orderId) return;

    setLoading(true);
    chatService.getMessages(orderId)
      .then((data) => setMessages(data.messages))
      .catch(() => toast.error('Failed to load messages'))
      .finally(() => setLoading(false));

    socket.emit('join_room', orderId);
    socket.emit('mark_read', { orderId, userId: user.id });

    return () => {
      socket.emit('leave_room', orderId);
    };
  }, [orderId, user.id]);

  // Listen for incoming real-time messages
  useEffect(() => {
    const handleReceive = (message) => {
      if (message.order === orderId || message.order?._id === orderId) {
        setMessages((prev) => [...prev, message]);
        if (message.sender._id !== user.id) {
          socket.emit('mark_read', { orderId, userId: user.id });
        }
      }
    };

    const handleTyping = (data) => {
      if (data.orderId === orderId && data.userId !== user.id) {
        setOtherTyping(true);
      }
    };

    const handleStopTyping = (data) => {
      if (data.orderId === orderId) setOtherTyping(false);
    };

    socket.on('receive_message', handleReceive);
    socket.on('user_typing', handleTyping);
    socket.on('user_stop_typing', handleStopTyping);

    return () => {
      socket.off('receive_message', handleReceive);
      socket.off('user_typing', handleTyping);
      socket.off('user_stop_typing', handleStopTyping);
    };
  }, [orderId, user.id]);

  // Auto-scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, otherTyping]);

  const handleInputChange = (e) => {
    setInput(e.target.value);
    socket.emit('typing', { orderId, userId: user.id });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stop_typing', { orderId, userId: user.id });
    }, 1500);
  };

  const handleSend = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    socket.emit('send_message', {
      orderId,
      senderId: user.id,
      content: trimmed,
    });

    socket.emit('stop_typing', { orderId, userId: user.id });
    setInput('');
  };

  if (!conversation) {
    return (
      <div className="hidden lg:flex flex-col items-center justify-center h-full text-center px-6">
        <FaSeedling className="text-5xl text-gray-200 mb-4" />
        <h3 className="font-display font-bold text-gray-700 mb-1">Select a conversation</h3>
        <p className="text-gray-400 text-sm">Choose a chat from the list to start messaging</p>
      </div>
    );
  }

  let lastDate = null;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 bg-white">
        <button onClick={onBack} className="lg:hidden text-gray-500">
          <FaArrowLeft />
        </button>
        <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold">
          {conversation.otherParty?.name?.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 truncate">{conversation.otherParty?.name}</p>
          <p className="text-xs text-gray-400 truncate">{conversation.crop?.name} · #{conversation.orderNumber}</p>
        </div>
        <OrderStatusBadge status={conversation.orderStatus} />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 bg-gray-50">
        {loading ? (
          <div className="flex justify-center py-10">
            <div className="w-8 h-8 border-3 border-primary-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-gray-400 text-sm">No messages yet. Say hello! 👋</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.sender._id === user.id || msg.sender === user.id;
            const msgDate = formatDateDivider(msg.createdAt);
            const showDivider = msgDate !== lastDate;
            lastDate = msgDate;

            return (
              <div key={msg._id}>
                {showDivider && (
                  <div className="flex items-center justify-center my-3">
                    <span className="text-[11px] text-gray-400 bg-white px-3 py-1 rounded-full border border-gray-100">
                      {msgDate}
                    </span>
                  </div>
                )}
                <div className={`flex ${isMe ? 'justify-end' : 'justify-start'} mb-2`}>
                  <div className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm
                    ${isMe ? 'bg-primary-600 text-white rounded-br-sm' : 'bg-white text-gray-800 rounded-bl-sm border border-gray-100'}`}>
                    <p>{msg.content}</p>
                    <p className={`text-[10px] mt-1 ${isMe ? 'text-primary-100' : 'text-gray-400'}`}>
                      {formatMsgTime(msg.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}

        {otherTyping && (
          <div className="flex justify-start mb-2">
            <div className="bg-white border border-gray-100 px-4 py-2 rounded-2xl rounded-bl-sm">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="flex items-center gap-2 px-4 py-3 border-t border-gray-100 bg-white">
        <input
          value={input}
          onChange={handleInputChange}
          placeholder="Type a message..."
          className="input-field flex-1"
        />
        <button type="submit" disabled={!input.trim()} className="btn-primary px-4 py-3 disabled:opacity-50">
          <FaPaperPlane />
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;
