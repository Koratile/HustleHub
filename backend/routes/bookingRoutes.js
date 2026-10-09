const express = require('express');
const router = express.Router();
const {
    createBooking,
    getBooking,
    getBookings,
    cancelBooking,
} = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/authMiddleware');
const { validateBooking } = require('../validation/bookingValidation');
const { bookingLimiter } = require('../middleware/rateLimiter');

// All booking routes require authentication
router.use(authMiddleware);

// Client-only: create a booking (rate limited to prevent booking spam)
router.post(
    '/',
    authorize('client'),
    validateBooking,
    createBooking
);

// All authenticated users: view bookings (filtered by role)
router.get('/', getBookings);

// Owner (client/freelancer) or admin: view single booking
router.get('/:id', getBooking);

// Client-only: cancel own booking
router.patch('/:id/cancel', authorize('client'), cancelBooking);

module.exports = router;