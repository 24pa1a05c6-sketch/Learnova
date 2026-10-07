const express = require('express');
const router = express.Router();
const {
  getCreditBalanceHandler,
  getCreditTransactionsHandler,
  estimateCreditCostHandler
} = require('../controllers/creditController');

const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', requireAuth, getCreditBalanceHandler);
router.get('/balance', requireAuth, getCreditBalanceHandler);
router.get('/balance/:userId', getCreditBalanceHandler);
router.get('/transactions', requireAuth, getCreditTransactionsHandler);
router.get('/transactions/:userId', getCreditTransactionsHandler);
router.post('/estimate', estimateCreditCostHandler);

module.exports = router;
