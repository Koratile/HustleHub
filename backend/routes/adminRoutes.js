const express = require('express');
const { listUsers, getUser, deactivateUser, activateUser } = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Fail fast if a handler name doesn't match the controller export
[
  ['listUsers', listUsers],
  ['getUser', getUser],
  ['deactivateUser', deactivateUser],
  ['activateUser', activateUser],
].forEach(([name, fn]) => {
  if (typeof fn !== 'function') {
    throw new Error(`adminRoutes: handler "${name}" is not a function — check the controller export name`);
  }
});

// Every admin route requires a valid token and the admin role
router.use(authMiddleware);
router.use(authorize('admin'));

router.get('/users', listUsers);
router.get('/users/:id', getUser);
router.patch('/users/:id/deactivate', deactivateUser);
router.patch('/users/:id/activate', activateUser);

module.exports = router;
