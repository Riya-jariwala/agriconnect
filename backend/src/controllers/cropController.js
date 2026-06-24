const Crop = require('../models/Crop');

/**
 * @desc    Create a new crop listing
 * @route   POST /api/crops
 * @access  Private (Farmer only)
 */
exports.createCrop = async (req, res) => {
  try {
    const {
      name, category, description, price, quantity, unit,
      location, state, harvestDate, expiryDate,
      isOrganic, quality, minOrderQuantity,
    } = req.body;

    // Build image URLs from uploaded files
    const images = req.files
      ? req.files.map((file) => `/uploads/crops/${file.filename}`)
      : [];

    const crop = await Crop.create({
      farmer: req.user._id,
      name, category, description, price, quantity, unit,
      location, state, harvestDate, expiryDate,
      isOrganic: isOrganic === 'true' || isOrganic === true,
      quality,
      minOrderQuantity,
      images,
    });

    res.status(201).json({
      success: true,
      message: 'Crop listed successfully',
      crop,
    });
  } catch (error) {
    console.error('Create Crop Error:', error.message);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages[0] });
    }

    res.status(500).json({ success: false, message: 'Server error creating crop listing' });
  }
};

/**
 * @desc    Get all crops (with search, filter, pagination) — public marketplace
 * @route   GET /api/crops
 * @access  Public
 */
exports.getAllCrops = async (req, res) => {
  try {
    const {
      search, category, state, minPrice, maxPrice,
      isOrganic, sortBy, page = 1, limit = 12,
    } = req.query;

    const query = { isAvailable: true, isApproved: true };

    if (search) {
      query.$text = { $search: search };
    }

    if (category) query.category = category;
    if (state)    query.state    = state;
    if (isOrganic === 'true') query.isOrganic = true;

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Sorting
    let sort = { createdAt: -1 }; // default: newest first
    if (sortBy === 'price_low')  sort = { price: 1 };
    if (sortBy === 'price_high') sort = { price: -1 };
    if (sortBy === 'popular')    sort = { views: -1 };

    const skip = (Number(page) - 1) * Number(limit);

    const [crops, total] = await Promise.all([
      Crop.find(query)
        .populate('farmer', 'name phone state city avatar')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit)),
      Crop.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: crops.length,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      crops,
    });
  } catch (error) {
    console.error('Get All Crops Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching crops' });
  }
};

/**
 * @desc    Get a single crop by ID
 * @route   GET /api/crops/:id
 * @access  Public
 */
exports.getCropById = async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id)
      .populate('farmer', 'name phone email state city address avatar farmType');

    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop not found' });
    }

    // Increment view count (fire and forget)
    Crop.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }).exec();

    res.status(200).json({ success: true, crop });
  } catch (error) {
    console.error('Get Crop By ID Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching crop' });
  }
};

/**
 * @desc    Get all crops listed by the logged-in farmer
 * @route   GET /api/crops/my-crops
 * @access  Private (Farmer only)
 */
exports.getMyCrops = async (req, res) => {
  try {
    const crops = await Crop.find({ farmer: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: crops.length,
      crops,
    });
  } catch (error) {
    console.error('Get My Crops Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching your crops' });
  }
};

/**
 * @desc    Update a crop listing
 * @route   PUT /api/crops/:id
 * @access  Private (Farmer who owns it)
 */
exports.updateCrop = async (req, res) => {
  try {
    let crop = await Crop.findById(req.params.id);

    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop not found' });
    }

    // Ownership check
    if (crop.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only edit your own crop listings' });
    }

    const allowedFields = [
      'name', 'category', 'description', 'price', 'quantity', 'unit',
      'location', 'state', 'harvestDate', 'expiryDate',
      'isOrganic', 'quality', 'minOrderQuantity', 'isAvailable',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) crop[field] = req.body[field];
    });

    // If new images uploaded, append them
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file) => `/uploads/crops/${file.filename}`);
      crop.images = [...crop.images, ...newImages];
    }

    await crop.save();

    res.status(200).json({
      success: true,
      message: 'Crop updated successfully',
      crop,
    });
  } catch (error) {
    console.error('Update Crop Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating crop' });
  }
};

/**
 * @desc    Delete a crop listing
 * @route   DELETE /api/crops/:id
 * @access  Private (Farmer who owns it)
 */
exports.deleteCrop = async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id);

    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop not found' });
    }

    if (crop.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only delete your own crop listings' });
    }

    await crop.deleteOne();

    res.status(200).json({ success: true, message: 'Crop listing deleted successfully' });
  } catch (error) {
    console.error('Delete Crop Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error deleting crop' });
  }
};

/**
 * @desc    Remove a single image from a crop
 * @route   DELETE /api/crops/:id/images
 * @access  Private (Farmer who owns it)
 */
exports.removeCropImage = async (req, res) => {
  try {
    const { imageUrl } = req.body;
    const crop = await Crop.findById(req.params.id);

    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop not found' });
    }

    if (crop.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    crop.images = crop.images.filter((img) => img !== imageUrl);
    await crop.save();

    res.status(200).json({ success: true, message: 'Image removed', crop });
  } catch (error) {
    console.error('Remove Image Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error removing image' });
  }
};

/**
 * @desc    Toggle crop availability (mark sold out / available)
 * @route   PATCH /api/crops/:id/availability
 * @access  Private (Farmer who owns it)
 */
exports.toggleAvailability = async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id);

    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop not found' });
    }

    if (crop.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    crop.isAvailable = !crop.isAvailable;
    await crop.save();

    res.status(200).json({
      success: true,
      message: `Crop marked as ${crop.isAvailable ? 'available' : 'sold out'}`,
      crop,
    });
  } catch (error) {
    console.error('Toggle Availability Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating availability' });
  }
};
