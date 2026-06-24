const express = require('express');
const router  = express.Router();
const { body } = require('express-validator');

const {
  assignTransport,
  getDeliveryByOrder,
  getFarmerDeliveries,
  getRetailerDeliveries,
  addTrackingUpdate,
} = require('../controllers/transportController');

const { protect, authorize } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');

const assignValidation = [
  body('transporterName').trim().notEmpty().withMessage('Transporter name is required'),
  body('transporterPhone').matches(/^[6-9]\d{9}$/).withMessage('Valid 10-digit phone number required'),
  body('vehicleNumber').trim().notEmpty().withMessage('Vehicle number is required'),
];

const trackingValidation = [
  body('status').isIn(['picked_up', 'in_transit', 'out_for_delivery', 'delivered'])
    .withMessage('Invalid delivery status'),
  body('location').trim().notEmpty().withMessage('Location is required'),
];

// ── Specific routes before dynamic :orderId ───────────────────
router.get('/farmer/list',   protect, authorize('farmer'),   getFarmerDeliveries);
router.get('/retailer/list', protect, authorize('retailer'), getRetailerDeliveries);

// ── Per-order delivery ──────────────────────────────────────────
router.get('/:orderId', protect, getDeliveryByOrder);
router.post('/:orderId', protect, authorize('farmer'), assignValidation, validateRequest, assignTransport);
router.patch('/:orderId/track', protect, authorize('farmer'), trackingValidation, validateRequest, addTrackingUpdate);

module.exports = router;
