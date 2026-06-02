const express = require('express');
const router = express.Router();
const { createPaymentOrder, verifyPayment, getPaymentByOrder, getAllPayments } = require('../controllers/payments.controller');
const { authMiddleware, adminOnly } = require('../middleware/auth');

router.use(authMiddleware);

router.post('/create-order', createPaymentOrder);
router.post('/verify', verifyPayment);
router.get('/order/:orderId', getPaymentByOrder);
router.get('/admin/all', adminOnly, getAllPayments);

module.exports = router;
