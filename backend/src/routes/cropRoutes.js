const express = require('express');
const router  = express.Router();
const { body } = require('express-validator');

const {
  createCrop,
  getAllCrops,
  getCropById,
  getMyCrops,
  updateCrop,
  deleteCrop,
  removeCropImage,
  toggleAvailability,
} = require('../controllers/cropController');

const { protect, authorize } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const upload = require('../middleware/uploadMiddleware');

// ── Validation Rules ────────────────────────────────────────
const cropValidation = [
  body('name').trim().isLength({ min: 2 }).withMessage('Crop name must be at least 2 characters'),
  body('category').isIn([
    'Grain', 'Vegetable', 'Fruit', 'Spice', 'Pulses',
    'Oilseed', 'Dairy', 'Sugarcane', 'Cotton', 'Other',
  ]).withMessage('Please select a valid category'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('quantity').isFloat({ min: 0 }).withMessage('Quantity must be a positive number'),
];

// ── Public Routes ───────────────────────────────────────────
router.get('/', getAllCrops);
router.get('/:id', getCropById);

// ── Private Routes (Farmer only) ────────────────────────────
router.get('/my-crops/list', protect, authorize('farmer'), getMyCrops);

router.post(
  '/',
  protect,
  authorize('farmer'),
  upload.array('images', 5),
  cropValidation,
  validateRequest,
  createCrop
);

router.put(
  '/:id',
  protect,
  authorize('farmer'),
  upload.array('images', 5),
  updateCrop
);

router.delete('/:id', protect, authorize('farmer'), deleteCrop);
router.delete('/:id/images', protect, authorize('farmer'), removeCropImage);
router.patch('/:id/availability', protect, authorize('farmer'), toggleAvailability);

module.exports = router;
