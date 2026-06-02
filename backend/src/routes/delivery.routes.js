const express = require('express');
const router = express.Router();
const { updateLocation, getTrackingInfo, getAgents } = require('../controllers/delivery.controller');
const { authMiddleware, adminOnly } = require('../middleware/auth');

router.use(authMiddleware);

router.post('/update-location', updateLocation);
router.get('/track/:orderId', getTrackingInfo);
router.get('/agents', adminOnly, getAgents);

module.exports = router;
