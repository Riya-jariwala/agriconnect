const express = require('express');
const router  = express.Router();
const { body } = require('express-validator');

const {
  placeOrder,
  getFarmerOrders,
  getRetailerOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  getOrderStats,
} = require('../controllers/orderController');

const { protect, authorize } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');

// ── Validation ───────────────────────────────────────────────
const placeOrderValidation = [
  body('cropId').notEmpty().withMessage('Crop ID is required'),
  body('quantity').isFloat({ min: 0.1 }).withMessage('Quantity must be greater than 0'),
  body('deliveryAddress.street').optional().trim(),
  body('deliveryAddress.city').notEmpty().withMessage('Delivery city is required'),
  body('deliveryAddress.state').notEmpty().withMessage('Delivery state is required'),
];

const statusValidation = [
  body('status').isIn(['confirmed', 'packed', 'in_transit', 'delivered', 'rejected'])
    .withMessage('Invalid status value'),
];

// ── Specific routes BEFORE /:id to avoid route collision ─────
router.get('/stats',    protect, getOrderStats);
router.get('/farmer',   protect, authorize('farmer'),   getFarmerOrders);
router.get('/retailer', protect, authorize('retailer'), getRetailerOrders);

router.post('/', protect, authorize('retailer'), placeOrderValidation, validateRequest, placeOrder);

router.get('/:id', protect, getOrderById);
router.patch('/:id/status', protect, authorize('farmer'), statusValidation, validateRequest, updateOrderStatus);
router.patch('/:id/cancel', protect, authorize('retailer'), cancelOrder);

module.exports = router;
