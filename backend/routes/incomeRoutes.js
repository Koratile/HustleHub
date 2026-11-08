const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/authMiddleware');
const { getIncomeSummary } = require('../controllers/incomeController');

const router = express.Router();

[
  ['getIncomeSummary', getIncomeSummary],
].forEach(([name, fn]) => {
  if (typeof fn !== 'function') {
    throw new Error(`incomeRoutes: handler "${name}" is not a function — check the controller export name`);
  }
});

router.get('/summary', authMiddleware, authorize('freelancer'), getIncomeSummary);

module.exports = router;