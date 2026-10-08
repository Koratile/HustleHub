const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const { getIncomeSummary } = require('../controllers/incomeController');

const router = express.Router();

// Must be logged in (valid JWT) and must be a freelancer. Clients and admins get 403.
router.get('/summary', authMiddleware, authMiddleware.authorize('freelancer'), getIncomeSummary);

module.exports = router;
