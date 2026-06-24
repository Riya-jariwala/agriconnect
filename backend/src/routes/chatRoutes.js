const express = require('express');
const router  = express.Router();
const { body } = require('express-validator');

const {
  sendMessage,
  getMessagesByOrder,
  getConversations,
  getUnreadCount,
} = require('../controllers/chatController');

const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');

const messageValidation = [
  body('content').trim().notEmpty().withMessage('Message cannot be empty')
    .isLength({ max: 1000 }).withMessage('Message cannot exceed 1000 characters'),
];

// ── Specific routes before dynamic :orderId ───────────────────
router.get('/', protect, getConversations);
router.get('/unread-count', protect, getUnreadCount);

// ── Per-order conversation ─────────────────────────────────────
router.get('/:orderId', protect, getMessagesByOrder);
router.post('/:orderId', protect, messageValidation, validateRequest, sendMessage);

module.exports = router;
