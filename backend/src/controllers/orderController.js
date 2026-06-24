const Order = require('../models/Order');
const Crop  = require('../models/Crop');

/**
 * @desc    Place a new order (Retailer orders a crop)
 * @route   POST /api/orders
 * @access  Private (Retailer only)
 */
exports.placeOrder = async (req, res) => {
  try {
    const { cropId, quantity, deliveryAddress, notes } = req.body;

    const crop = await Crop.findById(cropId);

    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop not found' });
    }

    if (!crop.isAvailable) {
      return res.status(400).json({ success: false, message: 'This crop is currently unavailable' });
    }

    const orderQty = Number(quantity);

    if (orderQty < crop.minOrderQuantity) {
      return res.status(400).json({
        success: false,
        message: `Minimum order quantity is ${crop.minOrderQuantity} ${crop.unit}`,
      });
    }

    if (orderQty > crop.quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${crop.quantity} ${crop.unit} available`,
      });
    }

    // Prevent farmer from ordering their own crop
    if (crop.farmer.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot order your own crop listing' });
    }

    const totalPrice = orderQty * crop.price;

    const order = await Order.create({
      crop: crop._id,
      farmer: crop.farmer,
      retailer: req.user._id,
      quantity: orderQty,
      unit: crop.unit,
      pricePerUnit: crop.price,
      totalPrice,
      deliveryAddress,
      notes,
    });

    // Reduce available crop quantity
    crop.quantity -= orderQty;
    if (crop.quantity <= 0) {
      crop.quantity = 0;
      crop.isAvailable = false;
    }
    await crop.save();

    const populatedOrder = await Order.findById(order._id)
      .populate('crop', 'name images unit price')
      .populate('farmer', 'name phone state')
      .populate('retailer', 'name phone shopName');

    // Notify farmer in real-time if connected
    if (req.io) {
      req.io.to(`user_${crop.farmer}`).emit('new_order', populatedOrder);
    }

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order: populatedOrder,
    });
  } catch (error) {
    console.error('Place Order Error:', error.message);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages[0] });
    }

    res.status(500).json({ success: false, message: 'Server error placing order' });
  }
};

/**
 * @desc    Get all orders for logged-in farmer (incoming orders)
 * @route   GET /api/orders/farmer
 * @access  Private (Farmer only)
 */
exports.getFarmerOrders = async (req, res) => {
  try {
    const { status } = req.query;
    const query = { farmer: req.user._id };
    if (status) query.status = status;

    const orders = await Order.find(query)
      .populate('crop', 'name images unit')
      .populate('retailer', 'name phone shopName city state')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    console.error('Get Farmer Orders Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching orders' });
  }
};

/**
 * @desc    Get all orders for logged-in retailer (placed orders)
 * @route   GET /api/orders/retailer
 * @access  Private (Retailer only)
 */
exports.getRetailerOrders = async (req, res) => {
  try {
    const { status } = req.query;
    const query = { retailer: req.user._id };
    if (status) query.status = status;

    const orders = await Order.find(query)
      .populate('crop', 'name images unit')
      .populate('farmer', 'name phone state city')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    console.error('Get Retailer Orders Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching orders' });
  }
};

/**
 * @desc    Get a single order by ID
 * @route   GET /api/orders/:id
 * @access  Private (Farmer or Retailer involved in the order)
 */
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('crop')
      .populate('farmer', 'name phone email state city address')
      .populate('retailer', 'name phone email shopName city state address');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const userId = req.user._id.toString();
    if (order.farmer._id.toString() !== userId && order.retailer._id.toString() !== userId) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }

    res.status(200).json({ success: true, order });
  } catch (error) {
    console.error('Get Order By ID Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching order' });
  }
};

/**
 * @desc    Update order status (Farmer confirms/packs/ships/delivers)
 * @route   PATCH /api/orders/:id/status
 * @access  Private (Farmer who owns the order)
 */
const VALID_TRANSITIONS = {
  pending:    ['confirmed', 'rejected'],
  confirmed:  ['packed', 'cancelled'],
  packed:     ['in_transit', 'cancelled'],
  in_transit: ['delivered'],
  delivered:  [],
  cancelled:  [],
  rejected:   [],
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the farmer can update order status' });
    }

    const allowedNext = VALID_TRANSITIONS[order.status] || [];
    if (!allowedNext.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot move order from "${order.status}" to "${status}"`,
      });
    }

    order.status = status;
    await order.save();

    // Notify retailer in real-time
    if (req.io) {
      req.io.to(`user_${order.retailer}`).emit('order_status_updated', order);
    }

    res.status(200).json({
      success: true,
      message: `Order marked as ${status}`,
      order,
    });
  } catch (error) {
    console.error('Update Order Status Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating order status' });
  }
};

/**
 * @desc    Cancel an order (Retailer can cancel while pending/confirmed)
 * @route   PATCH /api/orders/:id/cancel
 * @access  Private (Retailer who placed the order)
 */
exports.cancelOrder = async (req, res) => {
  try {
    const { reason } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.retailer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the retailer can cancel this order' });
    }

    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: 'Order can only be cancelled while pending or confirmed',
      });
    }

    order.status = 'cancelled';
    order.cancellationReason = reason || 'Cancelled by retailer';
    order.cancelledBy = 'retailer';
    await order.save();

    // Restore crop quantity
    const crop = await Crop.findById(order.crop);
    if (crop) {
      crop.quantity += order.quantity;
      crop.isAvailable = true;
      await crop.save();
    }

    res.status(200).json({ success: true, message: 'Order cancelled', order });
  } catch (error) {
    console.error('Cancel Order Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error cancelling order' });
  }
};

/**
 * @desc    Get order stats (for dashboards)
 * @route   GET /api/orders/stats
 * @access  Private
 */
exports.getOrderStats = async (req, res) => {
  try {
    const isFarmer = req.user.role === 'farmer';
    const matchField = isFarmer ? 'farmer' : 'retailer';

    const orders = await Order.find({ [matchField]: req.user._id });

    const stats = {
      total: orders.length,
      pending: orders.filter((o) => o.status === 'pending').length,
      active: orders.filter((o) => ['confirmed', 'packed', 'in_transit'].includes(o.status)).length,
      delivered: orders.filter((o) => o.status === 'delivered').length,
      cancelled: orders.filter((o) => ['cancelled', 'rejected'].includes(o.status)).length,
      totalRevenue: isFarmer
        ? orders.filter((o) => o.status === 'delivered').reduce((sum, o) => sum + o.totalPrice, 0)
        : undefined,
      totalSpent: !isFarmer
        ? orders.filter((o) => o.status === 'delivered').reduce((sum, o) => sum + o.totalPrice, 0)
        : undefined,
    };

    res.status(200).json({ success: true, stats });
  } catch (error) {
    console.error('Get Order Stats Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching stats' });
  }
};
