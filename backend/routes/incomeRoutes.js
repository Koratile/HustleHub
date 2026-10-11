const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/authMiddleware');
const { getIncomeSummary } = require('../controllers/incomeController');

const router = express.Router();

// Fail fast if a handler name doesn't match the controller export
[
  ['getIncomeSummary', getIncomeSummary],
].forEach(([name, fn]) => {
  if (typeof fn !== 'function') {
    throw new Error(`incomeRoutes: handler "${name}" is not a function — check the controller export name`);
  }
});

// Must be logged in (valid JWT) and must be a freelancer. Clients and admins get 403.
router.get('/summary', authMiddleware, authorize('freelancer'), getIncomeSummary);

module.exports = router;