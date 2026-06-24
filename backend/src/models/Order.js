const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    // Which crop is being ordered
    crop: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Crop',
      required: [true, 'Crop reference is required'],
    },

    // The farmer who owns the crop
    farmer: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Farmer reference is required'],
    },

    // The retailer who placed the order
    retailer: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Retailer reference is required'],
    },

    // Quantity ordered
    quantity: {
      type:     Number,
      required: [true, 'Order quantity is required'],
      min:      [1,    'Quantity must be at least 1'],
    },

    unit: {
      type:    String,
      enum:    ['kg', 'quintal', 'ton', 'dozen', 'piece', 'litre'],
      default: 'kg',
    },

    // Price at time of order (snapshot — crop price may change later)
    pricePerUnit: {
      type:     Number,
      required: [true, 'Price per unit is required'],
    },

    // Total = quantity × pricePerUnit
    totalPrice: {
      type:     Number,
      required: [true, 'Total price is required'],
    },

    // Order lifecycle status
    status: {
      type:    String,
      enum: [
        'pending',      // Retailer placed — awaiting farmer confirmation
        'confirmed',    // Farmer confirmed the order
        'packed',       // Farmer packed the crop
        'in_transit',   // Crop is on the way
        'delivered',    // Retailer received
        'cancelled',    // Cancelled by farmer or retailer
        'rejected',     // Farmer rejected the order
      ],
      default: 'pending',
    },

    // Payment status
    paymentStatus: {
      type:    String,
      enum:    ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },

    paymentMethod: {
      type:    String,
      enum:    ['cash', 'upi', 'bank_transfer', 'cod', ''],
      default: '',
    },

    // Delivery address (retailer's shop address)
    deliveryAddress: {
      street:  { type: String, trim: true },
      city:    { type: String, trim: true },
      state:   { type: String, trim: true },
      pincode: { type: String, trim: true },
    },

    // Special notes from retailer
    notes: {
      type:      String,
      trim:      true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },

    // Reason if cancelled or rejected
    cancellationReason: {
      type:  String,
      trim:  true,
    },

    // Who cancelled it
    cancelledBy: {
      type: String,
      enum: ['farmer', 'retailer', 'admin', ''],
      default: '',
    },

    // Status timestamps
    confirmedAt:  Date,
    packedAt:     Date,
    inTransitAt:  Date,
    deliveredAt:  Date,
    cancelledAt:  Date,

    // Expected delivery date (set by farmer or transport)
    expectedDelivery: Date,

    // Order number for display (auto-generated)
    orderNumber: {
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
orderSchema.index({ farmer: 1 });
orderSchema.index({ retailer: 1 });
orderSchema.index({ crop: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });

// ── Pre-save: Auto-generate order number ──────────────────
orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const timestamp = Date.now().toString().slice(-6);
    const random    = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this.orderNumber = `AGR-${timestamp}-${random}`;
  }
  next();
});

// ── Pre-save: Auto-update status timestamps ───────────────
orderSchema.pre('save', function (next) {
  if (this.isModified('status')) {
    const now = new Date();
    if (this.status === 'confirmed'  && !this.confirmedAt)  this.confirmedAt  = now;
    if (this.status === 'packed'     && !this.packedAt)     this.packedAt     = now;
    if (this.status === 'in_transit' && !this.inTransitAt)  this.inTransitAt  = now;
    if (this.status === 'delivered'  && !this.deliveredAt)  this.deliveredAt  = now;
    if (this.status === 'cancelled'  && !this.cancelledAt)  this.cancelledAt  = now;
  }
  next();
});

// ── Virtual: Is order active ──────────────────────────────
orderSchema.virtual('isActive').get(function () {
  return !['delivered', 'cancelled', 'rejected'].includes(this.status);
});

// ── Virtual: Status label for UI display ─────────────────
orderSchema.virtual('statusLabel').get(function () {
  const labels = {
    pending:     '⏳ Pending Confirmation',
    confirmed:   '✅ Confirmed',
    packed:      '📦 Packed',
    in_transit:  '🚚 In Transit',
    delivered:   '✔️ Delivered',
    cancelled:   '❌ Cancelled',
    rejected:    '🚫 Rejected',
  };
  return labels[this.status] || this.status;
});

module.exports = mongoose.model('Order', orderSchema);
