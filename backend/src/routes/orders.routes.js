const express = require('express');
const router = express.Router();
const { placeOrder, getMyOrders, getOrder, updateOrderStatus, getAllOrders, assignAgent } = require('../controllers/orders.controller');
const { authMiddleware, adminOnly } = require('../middleware/auth');

router.use(authMiddleware);

router.post('/', placeOrder);
router.get('/my', getMyOrders);
router.get('/admin/all', adminOnly, getAllOrders);
router.get('/:id', getOrder);
router.patch('/:id/status', updateOrderStatus);
router.post('/:id/assign', adminOnly, assignAgent);

module.exports = router;
