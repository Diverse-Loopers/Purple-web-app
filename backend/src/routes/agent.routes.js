const express = require('express');
const router = express.Router();
const { getAgentOrders, getAgentHistory, getEarnings, getActiveOrder } = require('../controllers/agent.controller');
const { authMiddleware, agentOnly } = require('../middleware/auth');

router.use(authMiddleware, agentOnly);

router.get('/active-order', getActiveOrder);
router.get('/orders', getAgentOrders);
router.get('/history', getAgentHistory);
router.get('/earnings', getEarnings);

module.exports = router;
