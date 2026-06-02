const express = require('express');
const router = express.Router();
const {
  getDashboardStats, getAnalytics, createCoupon, getCoupons,
  toggleCoupon, createBanner, getBanners, getAllUsers
} = require('../controllers/admin.controller');
const { authMiddleware, adminOnly } = require('../middleware/auth');

router.use(authMiddleware, adminOnly);

router.get('/dashboard', getDashboardStats);
router.get('/analytics', getAnalytics);
router.get('/users', getAllUsers);

// Coupons
router.get('/coupons', getCoupons);
router.post('/coupons', createCoupon);
router.patch('/coupons/:id/toggle', toggleCoupon);

// Banners
router.get('/banners', getBanners);
router.post('/banners', createBanner);

module.exports = router;
