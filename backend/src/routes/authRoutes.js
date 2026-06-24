const express = require('express');
const router  = express.Router();
const { body } = require('express-validator');

const {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');

// ── Validation Rules ────────────────────────────────────────
const registerValidation = [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['farmer', 'retailer']).withMessage('Role must be farmer or retailer'),
  body('phone').matches(/^[6-9]\d{9}$/).withMessage('Please provide a valid 10-digit phone number'),
];

const loginValidation = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
];

const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
];

// ── Public Routes ───────────────────────────────────────────
router.post('/register', registerValidation, validateRequest, register);
router.post('/login',    loginValidation,    validateRequest, login);

// ── Private Routes ──────────────────────────────────────────
router.get('/me',               protect, getMe);
router.put('/profile',          protect, updateProfile);
router.put('/change-password',  protect, changePasswordValidation, validateRequest, changePassword);

module.exports = router;
