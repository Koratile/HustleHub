const express = require('express');
const router = express.Router();
const { register, login, protectedRoute } = require('../controllers/authController');
const { validateRegister, validateLogin } = require('../middleware/validation');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.get('/protected', authMiddleware, protectedRoute);

module.exports = router;
