const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    // Which order this conversation belongs to
    order: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Order',
      required: [true, 'Order reference is required'],
    },

    // Who sent the message
    sender: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Sender is required'],
    },

    // Who receives the message
    receiver: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Receiver is required'],
    },

    // Message content
    content: {
      type:      String,
      required:  [true, 'Message content is required'],
      trim:      true,
      maxlength: [1000, 'Message cannot exceed 1000 characters'],
    },

    // Message type
    messageType: {
      type:    String,
      enum:    ['text', 'image', 'system'],
      default: 'text',
    },

    // Image URL if messageType is 'image'
    imageUrl: {
      type: String,
      default: '',
    },

    // Read receipt
    isRead: {
      type:    Boolean,
      default: false,
    },

    readAt: {
      type: Date,
    },

    // Soft delete (hide message without removing from DB)
    isDeleted: {
      type:    Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// ── Indexes ───────────────────────────────────────────────
messageSchema.index({ order: 1, createdAt: 1 }); // Fetch all messages for an order sorted by time
messageSchema.index({ sender: 1 });
messageSchema.index({ receiver: 1 });
messageSchema.index({ isRead: 1 });

// ── Static: Get unread count for a user ──────────────────
messageSchema.statics.getUnreadCount = async function (userId) {
  return await this.countDocuments({
    receiver: userId,
    isRead:   false,
    isDeleted: false,
  });
};

// ── Static: Mark all messages in order as read ────────────
messageSchema.statics.markOrderMessagesRead = async function (orderId, userId) {
  return await this.updateMany(
    { order: orderId, receiver: userId, isRead: false },
    { isRead: true, readAt: new Date() }
  );
};

module.exports = mongoose.model('Message', messageSchema);
