const User    = require('../models/User');
const Crop    = require('../models/Crop');
const Order   = require('../models/Order');

/**
 * @desc    Get platform-wide dashboard stats
 * @route   GET /api/admin/stats
 * @access  Private (Admin only)
 */
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalFarmers, totalRetailers, totalCrops, availableCrops,
      totalOrders, pendingOrders, deliveredOrders, cancelledOrders,
    ] = await Promise.all([
      User.countDocuments({ role: 'farmer' }),
      User.countDocuments({ role: 'retailer' }),
      Crop.countDocuments(),
      Crop.countDocuments({ isAvailable: true }),
      Order.countDocuments(),
      Order.countDocuments({ status: 'pending' }),
      Order.countDocuments({ status: 'delivered' }),
      Order.countDocuments({ status: { $in: ['cancelled', 'rejected'] } }),
    ]);

    const revenueResult = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    // Orders created in last 7 days, grouped by day (for a simple trend chart)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentOrdersTrend = await Order.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Top 5 categories by crop listing count
    const topCategories = await Crop.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    res.status(200).json({
      success: true,
      stats: {
        users: {
          totalFarmers,
          totalRetailers,
          total: totalFarmers + totalRetailers,
        },
        crops: {
          total: totalCrops,
          available: availableCrops,
          soldOut: totalCrops - availableCrops,
        },
        orders: {
          total: totalOrders,
          pending: pendingOrders,
          delivered: deliveredOrders,
          cancelled: cancelledOrders,
        },
        totalRevenue,
        recentOrdersTrend,
        topCategories,
      },
    });
  } catch (error) {
    console.error('Get Dashboard Stats Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching dashboard stats' });
  }
};

/**
 * @desc    Get all users with optional filters (search, role, status)
 * @route   GET /api/admin/users
 * @access  Private (Admin only)
 */
exports.getAllUsers = async (req, res) => {
  try {
    const { search, role, isActive, page = 1, limit = 20 } = req.query;

    const query = {};
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      users,
    });
  } catch (error) {
    console.error('Get All Users Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching users' });
  }
};

/**
 * @desc    Toggle a user's active status (activate / deactivate account)
 * @route   PATCH /api/admin/users/:id/toggle-status
 * @access  Private (Admin only)
 */
exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ success: false, message: 'Cannot deactivate an admin account' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      user,
    });
  } catch (error) {
    console.error('Toggle User Status Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating user status' });
  }
};

/**
 * @desc    Delete a user account
 * @route   DELETE /api/admin/users/:id
 * @access  Private (Admin only)
 */
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ success: false, message: 'Cannot delete an admin account' });
    }

    await user.deleteOne();

    res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete User Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error deleting user' });
  }
};

/**
 * @desc    Get all crops with farmer info (admin moderation view)
 * @route   GET /api/admin/crops
 * @access  Private (Admin only)
 */
exports.getAllCropsAdmin = async (req, res) => {
  try {
    const { search, category, page = 1, limit = 20 } = req.query;

    const query = {};
    if (category) query.category = category;
    if (search) query.name = { $regex: search, $options: 'i' };

    const skip = (Number(page) - 1) * Number(limit);

    const [crops, total] = await Promise.all([
      Crop.find(query)
        .populate('farmer', 'name email phone state')
        .sort({ createdAt: -1 })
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
    console.error('Get All Crops Admin Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching crops' });
  }
};

/**
 * @desc    Remove a crop listing (admin moderation)
 * @route   DELETE /api/admin/crops/:id
 * @access  Private (Admin only)
 */
exports.deleteCropAdmin = async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id);

    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop not found' });
    }

    await crop.deleteOne();

    res.status(200).json({ success: true, message: 'Crop listing removed successfully' });
  } catch (error) {
    console.error('Delete Crop Admin Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error deleting crop' });
  }
};

/**
 * @desc    Toggle crop approval (hide/show on marketplace)
 * @route   PATCH /api/admin/crops/:id/toggle-approval
 * @access  Private (Admin only)
 */
exports.toggleCropApproval = async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id);

    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop not found' });
    }

    crop.isApproved = !crop.isApproved;
    await crop.save();

    res.status(200).json({
      success: true,
      message: `Crop ${crop.isApproved ? 'approved' : 'hidden'} successfully`,
      crop,
    });
  } catch (error) {
    console.error('Toggle Crop Approval Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating crop approval' });
  }
};

/**
 * @desc    Get all orders (admin oversight view)
 * @route   GET /api/admin/orders
 * @access  Private (Admin only)
 */
exports.getAllOrdersAdmin = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const query = {};
    if (status) query.status = status;

    const skip = (Number(page) - 1) * Number(limit);

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('crop', 'name')
        .populate('farmer', 'name email phone')
        .populate('retailer', 'name email phone shopName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Order.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      orders,
    });
  } catch (error) {
    console.error('Get All Orders Admin Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching orders' });
  }
};
