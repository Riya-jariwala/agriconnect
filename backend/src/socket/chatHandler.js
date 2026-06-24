/**
 * AgriConnect — Socket.io Real-Time Handler
 * Handles: personal notification rooms, per-order chat rooms,
 * live message delivery, typing indicators, read receipts.
 */

const Message = require('../models/Message');
const Order   = require('../models/Order');

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // ── Personal room (for order/notification alerts) ─────────
    socket.on('join_user', (userId) => {
      if (userId) {
        socket.join(`user_${userId}`);
        console.log(`👤 Socket ${socket.id} joined personal room: user_${userId}`);
      }
    });

    // ── Join a per-order chat room ─────────────────────────────
    socket.on('join_room', (orderId) => {
      if (orderId) {
        socket.join(`order_${orderId}`);
        console.log(`👥 Socket ${socket.id} joined chat room: order_${orderId}`);
      }
    });

    socket.on('leave_room', (orderId) => {
      if (orderId) {
        socket.leave(`order_${orderId}`);
      }
    });

    // ── Send message (primary real-time path) ──────────────────
    socket.on('send_message', async (data) => {
      try {
        const { orderId, senderId, content, messageType = 'text', imageUrl = '' } = data;

        const order = await Order.findById(orderId);
        if (!order) return;

        const isFarmer = order.farmer.toString() === senderId;
        const receiverId = isFarmer ? order.retailer : order.farmer;

        const message = await Message.create({
          order: orderId,
          sender: senderId,
          receiver: receiverId,
          content,
          messageType,
          imageUrl,
        });

        const populatedMessage = await Message.findById(message._id)
          .populate('sender', 'name avatar role')
          .populate('receiver', 'name avatar role');

        // Broadcast to everyone in the order's chat room (includes sender for confirmation)
        io.to(`order_${orderId}`).emit('receive_message', populatedMessage);

        // Notify receiver's personal room (for unread badges if they're not in the chat room)
        io.to(`user_${receiverId}`).emit('new_message_notification', {
          orderId,
          message: populatedMessage,
        });
      } catch (error) {
        console.error('Socket send_message error:', error.message);
        socket.emit('message_error', { message: 'Failed to send message' });
      }
    });

    // ── Typing indicator ─────────────────────────────────────────
    socket.on('typing', (data) => {
      socket.to(`order_${data.orderId}`).emit('user_typing', data);
    });

    socket.on('stop_typing', (data) => {
      socket.to(`order_${data.orderId}`).emit('user_stop_typing', data);
    });

    // ── Mark messages as read ─────────────────────────────────────
    socket.on('mark_read', async (data) => {
      try {
        const { orderId, userId } = data;
        await Message.markOrderMessagesRead(orderId, userId);
        socket.to(`order_${orderId}`).emit('messages_read', { orderId, readBy: userId });
      } catch (error) {
        console.error('Socket mark_read error:', error.message);
      }
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });
};
