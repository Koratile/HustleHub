const express = require('express');
const router = express.Router();
const {
  getTransactions,
  getTransaction,
  getIncomeSummary,
} = require('../controllers/transactionController');
const authMiddleware = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/authMiddleware');

// All transaction routes require authentication
router.use(authMiddleware);

// Income summary (freelancer/admin only) - must come BEFORE /:id
router.get('/income', authorize('freelancer', 'admin'), getIncomeSummary);

// Get all transactions (filtered by role)
router.get('/', getTransactions);

// Get single transaction (owner or admin)
router.get('/:id', getTransaction);

module.exports = router;