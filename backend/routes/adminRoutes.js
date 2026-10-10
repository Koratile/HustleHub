const express = require('express');
const router = express.Router();
const { listUsers, getUser, deactivateUser, activeUser,} =require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/authMiddleware');

// Every admin route requires auth + admin role
router.use(authMiddleware);
router.use(authorize('admin'));

router.get('/users', listUsers);
router.get('/users/:id', getUser);
router.patch('/users/:id/deactivate', deactivateUser);
router.patch('/users/:id/activate', activateUser);

module.exports = router;