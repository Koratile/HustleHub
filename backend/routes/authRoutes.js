const express = require('express');
const router = express.Router();
const { register, login, protectedRoute, getMe, logout } = require('../controllers/authController');
const { validateRegister, validateLogin } = require('../middleware/validation');
const authMiddleware = require('../middleware/authMiddleware');

// Fail fast if a handler name doesn't match the controller export
[
  ['register', register],
  ['login', login],
  ['protectedRoute', protectedRoute],
  ['getMe', getMe],
  ['logout', logout],
].forEach(([name, fn]) => {
  if (typeof fn !== 'function') {
    throw new Error(`authRoutes: handler "${name}" is not a function — check the controller export name`);
  }
});

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);

router.get('/me', authMiddleware, getMe);
router.post('/logout', authMiddleware, logout);

router.get('/protected', authMiddleware, protectedRoute);

module.exports = router;