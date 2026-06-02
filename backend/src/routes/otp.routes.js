const express = require('express');
const router = express.Router();
const { generateOTP, verifyOTP, getOTP } = require('../controllers/otp.controller');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

router.post('/generate/:orderId', generateOTP);
router.post('/verify/:orderId', verifyOTP);
router.get('/:orderId', getOTP);

module.exports = router;
