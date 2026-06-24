const mongoose = require('mongoose');

// Schema for individual tracking log entries
const trackingUpdateSchema = new mongoose.Schema(
  {
    status: {
      type:     String,
      required: true,
    },
    location: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',
    },
    timestamp: {
      type:    Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const deliverySchema = new mongoose.Schema(
  {
    // Linked order
    order: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Order',
      required: [true, 'Order reference is required'],
      unique:   true, // One delivery per order
    },

    // Farmer who is sending
    farmer: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },

    // Retailer who is receiving
    retailer: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },

    // Transporter details
    transporterName: {
      type:  String,
      trim:  true,
    },

    transporterPhone: {
      type:  String,
      trim:  true,
      match: [/^[6-9]\d{9}$/, 'Invalid phone number'],
    },

    vehicleNumber: {
      type:  String,
      trim:  true,
      uppercase: true,
    },

    vehicleType: {
      type:    String,
      enum:    ['auto', 'mini_truck', 'truck', 'tempo', 'other', ''],
      default: '',
    },

    // Pickup location (farmer's farm/village)
    pickupAddress: {
      type: String,
      trim: true,
    },

    // Drop location (retailer's shop)
    dropAddress: {
      type: String,
      trim: true,
    },

    // Delivery status
    status: {
      type:    String,
      enum: [
        'not_assigned',  // No transport assigned yet
        'assigned',      // Transport assigned
        'picked_up',     // Picked up from farm
        'in_transit',    // On the way
        'out_for_delivery', // Near destination
        'delivered',     // Delivered successfully
        'failed',        // Delivery failed
      ],
      default: 'not_assigned',
    },

    // Current known location of the shipment
    currentLocation: {
      type: String,
      trim: true,
    },

    // Dates
    assignedAt:       Date,
    pickedUpAt:       Date,
    estimatedDelivery: Date,
    deliveredAt:      Date,

    // Delivery charge
    deliveryCharge: {
      type:    Number,
      default: 0,
      min:     [0, 'Delivery charge cannot be negative'],
    },

    // Distance in km
    distanceKm: {
      type: Number,
    },

    // Array of tracking log entries
    trackingUpdates: {
      type:    [trackingUpdateSchema],
      default: [],
    },

    // Notes / special instructions
    notes: {
      type:      String,
      trim:      true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },

    // Proof of delivery (image URL)
    deliveryProof: {
      type:    String,
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON:     { virtuals: true },
    toObject:   { virtuals: true },
  }
);

// ── Indexes ───────────────────────────────────────────────
deliverySchema.index({ order: 1 });
deliverySchema.index({ farmer: 1 });
deliverySchema.index({ retailer: 1 });
deliverySchema.index({ status: 1 });

// ── Instance Method: Add a tracking update ────────────────
deliverySchema.methods.addTrackingUpdate = async function (status, location, description, userId) {
  this.trackingUpdates.push({
    status,
    location,
    description,
    updatedBy: userId,
    timestamp: new Date(),
  });
  this.currentLocation = location;
  this.status = status;
  return await this.save();
};

// ── Virtual: Is in progress ───────────────────────────────
deliverySchema.virtual('isInProgress').get(function () {
  return ['assigned', 'picked_up', 'in_transit', 'out_for_delivery'].includes(this.status);
});

// ── Virtual: Status label ─────────────────────────────────
deliverySchema.virtual('statusLabel').get(function () {
  const labels = {
    not_assigned:      '⏳ Not Assigned',
    assigned:          '✅ Transport Assigned',
    picked_up:         '📦 Picked Up from Farm',
    in_transit:        '🚚 In Transit',
    out_for_delivery:  '📍 Out for Delivery',
    delivered:         '✔️ Delivered',
    failed:            '❌ Delivery Failed',
  };
  return labels[this.status] || this.status;
});

module.exports = mongoose.model('Delivery', deliverySchema);
