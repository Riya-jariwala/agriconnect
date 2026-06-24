const Message = require('../models/Message');
const Order   = require('../models/Order');

/**
 * @desc    Send a message (also saved via REST as backup to socket)
 * @route   POST /api/chat/:orderId
 * @access  Private (Farmer or Retailer involved in the order)
 */
exports.sendMessage = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { content, messageType = 'text', imageUrl = '' } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const userId = req.user._id.toString();
    const isFarmer   = order.farmer.toString() === userId;
    const isRetailer = order.retailer.toString() === userId;

    if (!isFarmer && !isRetailer) {
      return res.status(403).json({ success: false, message: 'Not authorized for this conversation' });
    }

    const receiverId = isFarmer ? order.retailer : order.farmer;

    const message = await Message.create({
      order: orderId,
      sender: req.user._id,
      receiver: receiverId,
      content,
      messageType,
      imageUrl,
    });

    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'name avatar role')
      .populate('receiver', 'name avatar role');

    // Emit in real-time to the order's chat room
    if (req.io) {
      req.io.to(`order_${orderId}`).emit('receive_message', populatedMessage);
      // Also notify receiver's personal room for unread badge updates
      req.io.to(`user_${receiverId}`).emit('new_message_notification', {
        orderId,
        message: populatedMessage,
      });
    }

    res.status(201).json({ success: true, message: populatedMessage });
  } catch (error) {
    console.error('Send Message Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error sending message' });
  }
};

/**
 * @desc    Get all messages for a specific order (conversation history)
 * @route   GET /api/chat/:orderId
 * @access  Private (Farmer or Retailer involved in the order)
 */
exports.getMessagesByOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const userId = req.user._id.toString();
    if (order.farmer.toString() !== userId && order.retailer.toString() !== userId) {
      return res.status(403).json({ success: false, message: 'Not authorized for this conversation' });
    }

    const messages = await Message.find({ order: orderId, isDeleted: false })
      .populate('sender', 'name avatar role')
      .populate('receiver', 'name avatar role')
      .sort({ createdAt: 1 });

    // Mark messages sent to this user as read
    await Message.markOrderMessagesRead(orderId, req.user._id);

    res.status(200).json({ success: true, count: messages.length, messages });
  } catch (error) {
    console.error('Get Messages Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching messages' });
  }
};

/**
 * @desc    Get list of all conversations (one per order) for logged-in user, with last message + unread count
 * @route   GET /api/chat
 * @access  Private
 */
exports.getConversations = async (req, res) => {
  try {
    const userId = req.user._id;
    const isFarmer = req.user.role === 'farmer';

    const orderQuery = isFarmer ? { farmer: userId } : { retailer: userId };

    const orders = await Order.find(orderQuery)
      .populate('crop', 'name images')
      .populate('farmer', 'name avatar role')
      .populate('retailer', 'name avatar role shopName')
      .sort({ updatedAt: -1 });

    const conversations = await Promise.all(
      orders.map(async (order) => {
        const lastMessage = await Message.findOne({ order: order._id, isDeleted: false })
          .sort({ createdAt: -1 });

        const unreadCount = await Message.countDocuments({
          order: order._id,
          receiver: userId,
          isRead: false,
          isDeleted: false,
        });

        const otherParty = isFarmer ? order.retailer : order.farmer;

        return {
          orderId: order._id,
          orderNumber: order.orderNumber,
          orderStatus: order.status,
          crop: order.crop,
          otherParty,
          lastMessage: lastMessage ? {
            content: lastMessage.content,
            createdAt: lastMessage.createdAt,
            senderIsMe: lastMessage.sender.toString() === userId.toString(),
          } : null,
          unreadCount,
        };
      })
    );

    // Sort: conversations with messages first (most recent), then orders with no messages yet
    conversations.sort((a, b) => {
      if (a.lastMessage && b.lastMessage) {
        return new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt);
      }
      if (a.lastMessage) return -1;
      if (b.lastMessage) return 1;
      return 0;
    });

    res.status(200).json({ success: true, conversations });
  } catch (error) {
    console.error('Get Conversations Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching conversations' });
  }
};

/**
 * @desc    Get total unread message count for logged-in user (for navbar badge)
 * @route   GET /api/chat/unread-count
 * @access  Private
 */
exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Message.getUnreadCount(req.user._id);
    res.status(200).json({ success: true, count });
  } catch (error) {
    console.error('Get Unread Count Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching unread count' });
  }
};
