const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    // Linked order
    order: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Order',
      required: [true, 'Order reference is required'],
    },

    // Farmer receiving payment
    farmer: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Farmer reference is required'],
    },

    // Retailer making payment
    retailer: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Retailer reference is required'],
    },

    // Payment amount in INR
    amount: {
      type:     Number,
      required: [true, 'Payment amount is required'],
      min:      [1,    'Amount must be greater than 0'],
    },

    // Payment method used
    method: {
      type:    String,
      enum:    ['cash', 'upi', 'bank_transfer', 'cod', 'cheque'],
      required: [true, 'Payment method is required'],
    },

    // Payment status
    status: {
      type:    String,
      enum:    ['pending', 'completed', 'failed', 'refunded', 'partial'],
      default: 'pending',
    },

    // UPI or bank transaction reference
    transactionId: {
      type:  String,
      trim:  true,
      default: '',
    },

    // UPI ID used
    upiId: {
      type:  String,
      trim:  true,
      default: '',
    },

    // Bank details (if bank_transfer)
    bankDetails: {
      accountNumber: { type: String, trim: true },
      ifscCode:      { type: String, trim: true },
      bankName:      { type: String, trim: true },
    },

    // When payment was made
    paidAt: {
      type: Date,
    },

    // Refund details
    refundAmount: {
      type:    Number,
      default: 0,
    },

    refundReason: {
      type:  String,
      trim:  true,
    },

    refundedAt: {
      type: Date,
    },

    // Notes
    notes: {
      type:      String,
      trim:      true,
      maxlength: [300, 'Notes cannot exceed 300 characters'],
    },

    // Auto-generated payment reference number
    paymentRef: {
      type:   String,
      unique: true,
    },
  },
  {
    timestamps: true,
    toJSON:     { virtuals: true },
    toObject:   { virtuals: true },
  }
);

// ── Indexes ───────────────────────────────────────────────
paymentSchema.index({ order: 1 });
paymentSchema.index({ farmer: 1 });
paymentSchema.index({ retailer: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ createdAt: -1 });

// ── Pre-save: Auto-generate payment reference ─────────────
paymentSchema.pre('save', async function (next) {
  if (!this.paymentRef) {
    const timestamp = Date.now().toString().slice(-8);
    const random    = Math.floor(Math.random() * 100).toString().padStart(2, '0');
    this.paymentRef = `PAY-${timestamp}-${random}`;
  }

  // Set paidAt when status becomes completed
  if (this.isModified('status') && this.status === 'completed' && !this.paidAt) {
    this.paidAt = new Date();
  }

  // Set refundedAt when status becomes refunded
  if (this.isModified('status') && this.status === 'refunded' && !this.refundedAt) {
    this.refundedAt = new Date();
  }

  next();
});

// ── Static: Get total earnings for a farmer ───────────────
paymentSchema.statics.getFarmerEarnings = async function (farmerId) {
  const result = await this.aggregate([
    { $match: { farmer: farmerId, status: 'completed' } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  return result.length > 0 ? result[0].total : 0;
};

// ── Static: Get total spending for a retailer ─────────────
paymentSchema.statics.getRetailerSpending = async function (retailerId) {
  const result = await this.aggregate([
    { $match: { retailer: retailerId, status: 'completed' } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  return result.length > 0 ? result[0].total : 0;
};

// ── Virtual: Status label ─────────────────────────────────
paymentSchema.virtual('statusLabel').get(function () {
  const labels = {
    pending:   '⏳ Payment Pending',
    completed: '✅ Payment Completed',
    failed:    '❌ Payment Failed',
    refunded:  '↩️ Refunded',
    partial:   '⚠️ Partial Payment',
  };
  return labels[this.status] || this.status;
});

module.exports = mongoose.model('Payment', paymentSchema);
