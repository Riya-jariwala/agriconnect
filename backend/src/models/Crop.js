const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema(
  {
    // Who listed this crop
    farmer: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Farmer reference is required'],
    },

    name: {
      type:      String,
      required:  [true, 'Crop name is required'],
      trim:      true,
      minlength: [2,   'Crop name must be at least 2 characters'],
      maxlength: [100, 'Crop name cannot exceed 100 characters'],
    },

    category: {
      type:     String,
      required: [true, 'Category is required'],
      enum: [
        'Grain',
        'Vegetable',
        'Fruit',
        'Spice',
        'Pulses',
        'Oilseed',
        'Dairy',
        'Sugarcane',
        'Cotton',
        'Other',
      ],
    },

    description: {
      type:      String,
      trim:      true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },

    // Price per unit
    price: {
      type:     Number,
      required: [true, 'Price is required'],
      min:      [0,    'Price cannot be negative'],
    },

    // Available quantity
    quantity: {
      type:     Number,
      required: [true, 'Quantity is required'],
      min:      [0,    'Quantity cannot be negative'],
    },

    unit: {
      type:    String,
      enum:    ['kg', 'quintal', 'ton', 'dozen', 'piece', 'litre'],
      default: 'kg',
    },

    // Multiple crop images (URLs after Multer upload)
    images: {
      type:    [String],
      default: [],
    },

    // Location details
    location: {
      type:  String,
      trim:  true,
    },

    state: {
      type: String,
      trim: true,
    },

    // Harvest info
    harvestDate: {
      type: Date,
    },

    expiryDate: {
      type: Date,
    },

    // Quality & certification
    isOrganic: {
      type:    Boolean,
      default: false,
    },

    quality: {
      type:    String,
      enum:    ['A', 'B', 'C', 'Premium'],
      default: 'A',
    },

    // Minimum order quantity
    minOrderQuantity: {
      type:    Number,
      default: 1,
      min:     [1, 'Minimum order must be at least 1'],
    },

    // Farmer can mark as sold out or unavailable
    isAvailable: {
      type:    Boolean,
      default: true,
    },

    // Admin can remove inappropriate listings
    isApproved: {
      type:    Boolean,
      default: true,
    },

    // How many times this listing was viewed
    views: {
      type:    Number,
      default: 0,
    },

    // Total quantity sold (for analytics)
    totalSold: {
      type:    Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON:     { virtuals: true },
    toObject:   { virtuals: true },
  }
);

// ── Indexes ───────────────────────────────────────────────
cropSchema.index({ farmer: 1 });
cropSchema.index({ category: 1 });
cropSchema.index({ state: 1 });
cropSchema.index({ isAvailable: 1 });
cropSchema.index({ price: 1 });
cropSchema.index({ name: 'text', description: 'text' }); // Full-text search

// ── Virtual: Price per kg equivalent ─────────────────────
cropSchema.virtual('priceDisplay').get(function () {
  return `₹${this.price}/${this.unit}`;
});

// ── Virtual: Is expired ───────────────────────────────────
cropSchema.virtual('isExpired').get(function () {
  if (!this.expiryDate) return false;
  return new Date() > this.expiryDate;
});

// ── Virtual: Primary image ────────────────────────────────
cropSchema.virtual('primaryImage').get(function () {
  return this.images && this.images.length > 0
    ? this.images[0]
    : '/default-crop.png';
});

module.exports = mongoose.model('Crop', cropSchema);
