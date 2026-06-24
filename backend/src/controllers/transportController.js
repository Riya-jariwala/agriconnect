const Delivery = require('../models/Delivery');
const Order    = require('../models/Order');

/**
 * @desc    Create/assign delivery for an order (Farmer assigns transport)
 * @route   POST /api/transport/:orderId
 * @access  Private (Farmer who owns the order)
 */
exports.assignTransport = async (req, res) => {
  try {
    const { orderId } = req.params;
    const {
      transporterName, transporterPhone, vehicleNumber, vehicleType,
      pickupAddress, dropAddress, estimatedDelivery, deliveryCharge, distanceKm, notes,
    } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the farmer can assign transport for this order' });
    }

    if (!['confirmed', 'packed'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: 'Transport can only be assigned after order is confirmed or packed',
      });
    }

    // Check if delivery already exists for this order
    let delivery = await Delivery.findOne({ order: orderId });

    if (delivery) {
      return res.status(400).json({ success: false, message: 'Transport already assigned for this order' });
    }

    delivery = await Delivery.create({
      order: orderId,
      farmer: order.farmer,
      retailer: order.retailer,
      transporterName,
      transporterPhone,
      vehicleNumber,
      vehicleType,
      pickupAddress,
      dropAddress,
      estimatedDelivery,
      deliveryCharge,
      distanceKm,
      notes,
      status: 'assigned',
      assignedAt: new Date(),
      currentLocation: pickupAddress,
      trackingUpdates: [{
        status: 'assigned',
        location: pickupAddress || 'Farm',
        description: 'Transport assigned and ready for pickup',
        updatedBy: req.user._id,
        timestamp: new Date(),
      }],
    });

    const populated = await Delivery.findById(delivery._id)
      .populate('order', 'orderNumber status')
      .populate('farmer', 'name phone')
      .populate('retailer', 'name phone shopName');

    if (req.io) {
      req.io.to(`user_${order.retailer}`).emit('delivery_assigned', populated);
    }

    res.status(201).json({
      success: true,
      message: 'Transport assigned successfully',
      delivery: populated,
    });
  } catch (error) {
    console.error('Assign Transport Error:', error.message);

    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Transport already assigned for this order' });
    }

    res.status(500).json({ success: false, message: 'Server error assigning transport' });
  }
};

/**
 * @desc    Get delivery details for a specific order
 * @route   GET /api/transport/:orderId
 * @access  Private (Farmer or Retailer involved)
 */
exports.getDeliveryByOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const delivery = await Delivery.findOne({ order: orderId })
      .populate('order', 'orderNumber status quantity unit totalPrice')
      .populate('farmer', 'name phone state city')
      .populate('retailer', 'name phone shopName city state')
      .populate('trackingUpdates.updatedBy', 'name role');

    if (!delivery) {
      return res.status(404).json({ success: false, message: 'No transport assigned yet for this order' });
    }

    const userId = req.user._id.toString();
    if (delivery.farmer._id.toString() !== userId && delivery.retailer._id.toString() !== userId) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this delivery' });
    }

    res.status(200).json({ success: true, delivery });
  } catch (error) {
    console.error('Get Delivery Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching delivery' });
  }
};

/**
 * @desc    Get all deliveries for logged-in farmer
 * @route   GET /api/transport/farmer/list
 * @access  Private (Farmer only)
 */
exports.getFarmerDeliveries = async (req, res) => {
  try {
    const deliveries = await Delivery.find({ farmer: req.user._id })
      .populate('order', 'orderNumber status quantity unit')
      .populate('retailer', 'name phone shopName city')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: deliveries.length, deliveries });
  } catch (error) {
    console.error('Get Farmer Deliveries Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching deliveries' });
  }
};

/**
 * @desc    Get all deliveries for logged-in retailer
 * @route   GET /api/transport/retailer/list
 * @access  Private (Retailer only)
 */
exports.getRetailerDeliveries = async (req, res) => {
  try {
    const deliveries = await Delivery.find({ retailer: req.user._id })
      .populate('order', 'orderNumber status quantity unit')
      .populate('farmer', 'name phone state city')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: deliveries.length, deliveries });
  } catch (error) {
    console.error('Get Retailer Deliveries Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching deliveries' });
  }
};

/**
 * @desc    Add a tracking update (Farmer updates delivery progress)
 * @route   PATCH /api/transport/:orderId/track
 * @access  Private (Farmer who owns the delivery)
 */
const VALID_DELIVERY_TRANSITIONS = {
  not_assigned:     ['assigned'],
  assigned:         ['picked_up'],
  picked_up:        ['in_transit'],
  in_transit:       ['out_for_delivery', 'delivered'],
  out_for_delivery: ['delivered'],
  delivered:        [],
  failed:           [],
};

exports.addTrackingUpdate = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, location, description } = req.body;

    const delivery = await Delivery.findOne({ order: orderId });
    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery not found' });
    }

    if (delivery.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the farmer can update delivery status' });
    }

    const allowedNext = VALID_DELIVERY_TRANSITIONS[delivery.status] || [];
    if (!allowedNext.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot move delivery from "${delivery.status}" to "${status}"`,
      });
    }

    await delivery.addTrackingUpdate(status, location, description, req.user._id);

    // If delivered, also mark the order as delivered
    if (status === 'delivered') {
      delivery.deliveredAt = new Date();
      await delivery.save();

      const order = await Order.findById(orderId);
      if (order && order.status !== 'delivered') {
        order.status = 'delivered';
        await order.save();
      }
    }

    const updated = await Delivery.findById(delivery._id)
      .populate('order', 'orderNumber status')
      .populate('trackingUpdates.updatedBy', 'name role');

    if (req.io) {
      req.io.to(`user_${delivery.retailer}`).emit('delivery_updated', updated);
    }

    res.status(200).json({
      success: true,
      message: `Delivery marked as ${status.replace('_', ' ')}`,
      delivery: updated,
    });
  } catch (error) {
    console.error('Add Tracking Update Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating delivery' });
  }
};
