const express = require('express');
const router  = express.Router();

const {
  getDashboardStats,
  getAllUsers,
  toggleUserStatus,
  deleteUser,
  getAllCropsAdmin,
  deleteCropAdmin,
  toggleCropApproval,
  getAllOrdersAdmin,
} = require('../controllers/adminController');

const { protect, authorize } = require('../middleware/authMiddleware');

// All admin routes require admin role
router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);

router.get('/users', getAllUsers);
router.patch('/users/:id/toggle-status', toggleUserStatus);
router.delete('/users/:id', deleteUser);

router.get('/crops', getAllCropsAdmin);
router.patch('/crops/:id/toggle-approval', toggleCropApproval);
router.delete('/crops/:id', deleteCropAdmin);

router.get('/orders', getAllOrdersAdmin);

module.exports = router;
