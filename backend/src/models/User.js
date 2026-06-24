const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, 'Name is required'],
      trim:     true,
      minlength: [2,  'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },

    email: {
      type:      String,
      required:  [true, 'Email is required'],
      unique:    true,
      lowercase: true,
      trim:      true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },

    password: {
      type:      String,
      required:  [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select:    false, // Never return password in queries by default
    },

    role: {
      type:     String,
      enum:     ['farmer', 'retailer', 'admin'],
      required: [true, 'Role is required'],
      default:  'farmer',
    },

    phone: {
      type:  String,
      trim:  true,
      match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian phone number'],
    },

    address: {
      type:  String,
      trim:  true,
      maxlength: [200, 'Address cannot exceed 200 characters'],
    },

    city: {
      type:  String,
      trim:  true,
    },

    state: {
      type: String,
      trim: true,
      enum: [
        'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
        'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
        'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra',
        'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
        'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
        'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
        'Andaman and Nicobar Islands', 'Chandigarh', 'Delhi',
        'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry', 'Other'
      ],
    },

    pincode: {
      type:  String,
      match: [/^\d{6}$/, 'Please enter a valid 6-digit pincode'],
    },

    avatar: {
      type:    String,
      default: '', // URL to profile image
    },

    // Farmer-specific fields
    farmSize: {
      type: Number, // in acres
    },
    farmType: {
      type: String,
      enum: ['organic', 'conventional', 'mixed', ''],
      default: '',
    },

    // Retailer-specific fields
    shopName: {
      type:  String,
      trim:  true,
    },
    shopType: {
      type: String,
      enum: ['grocery', 'supermarket', 'wholesale', 'restaurant', 'other', ''],
      default: '',
    },

    // Account status (admin can deactivate)
    isActive: {
      type:    Boolean,
      default: true,
    },

    // Email verification (future feature)
    isVerified: {
      type:    Boolean,
      default: false,
    },

    // Password reset fields
    resetPasswordToken:   String,
    resetPasswordExpire:  Date,
  },
  {
    timestamps: true, // auto adds createdAt and updatedAt
  }
);

// ── Indexes ───────────────────────────────────────────────
// Note: email already has a unique index from "unique: true" above
userSchema.index({ role: 1 });
userSchema.index({ state: 1 });

// ── Pre-save Hook: Hash password before saving ────────────
userSchema.pre('save', async function (next) {
  // Only hash if password was modified
  if (!this.isModified('password')) return next();

  try {
    const salt    = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// ── Instance Method: Compare entered password with hash ───
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// ── Virtual: Full display name ────────────────────────────
userSchema.virtual('displayName').get(function () {
  return this.shopName ? `${this.name} (${this.shopName})` : this.name;
});

// ── Virtual: Profile completeness ─────────────────────────
userSchema.virtual('isProfileComplete').get(function () {
  return !!(this.name && this.email && this.phone && this.address && this.state);
});

module.exports = mongoose.model('User', userSchema);
