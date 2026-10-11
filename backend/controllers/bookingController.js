const Booking = require('../models/bookingModel');
const Transaction = require('../models/transactionModel');
const Gig = require('../models/gigModel');

/**
 * @desc    Create a new booking (client books a gig)
 * @route   POST /api/v1/bookings
 * @access  Private (Client only)
 */
exports.createBooking = async (req, res, next) => {
  try {
    const { gigId, notes, scheduledDate } = req.body;

    // 1. Find the gig
    const gig = await Gig.findById(gigId);
    if (!gig) {
      return res.status(404).json({
        success: false,
        message: 'Gig not found',
      });
    }

    // 2. Gig must be active
    if (!gig.isActive) {
      return res.status(400).json({
        success: false,
        message: 'This gig is no longer available',
      });
    }

    // 3. Prevent freelancer from booking their own gig
    if (gig.freelancer.toString() === req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You cannot book your own gig',
      });
    }

    // 4. Price MUST come from the database, not from the request
    const price = gig.price;

    // 5. Create the booking
    const booking = await Booking.create({
      client: req.user.id,
      freelancer: gig.freelancer,
      gig: gig._id,
      gigTitle: gig.title,
      price,
      notes: notes || '',
      scheduledDate: scheduledDate || new Date(),
      status: 'confirmed',
    });

    // 6. Create the transaction (simulated payment)
    let transaction;
    try {
      transaction = await Transaction.create({
        booking: booking._id,
        client: req.user.id,
        freelancer: gig.freelancer,
        gig: gig._id,
        amount: price,
        status: 'completed',
        paymentMethod: 'simulated',
        reference: Transaction.generateReference(),
        processedAt: new Date(),
      });
    } catch (error) {
      // A booking must never exist without its payment record, so undo the booking and let the
      // error handler send the error.
      await Booking.deleteOne({ _id: booking._id });
      throw error;
    }

    // 7. Populate and return
    await booking.populate('gig', 'title category');
    await booking.populate('freelancer', 'username email');

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: {
        booking,
        transaction: {
          _id: transaction._id,
          reference: transaction.reference,
          amount: transaction.amount,
          currency: transaction.currency,
          status: transaction.status,
          processedAt: transaction.processedAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all bookings for the logged-in user
 * @route   GET /api/v1/bookings
 * @access  Private (Client sees own, Freelancer sees received, Admin sees all)
 */
exports.getBookings = async (req, res, next) => {
  try {
    const filter = {};

    if (req.user.role === 'client') {
      filter.client = req.user.id;
    } else if (req.user.role === 'freelancer') {
      filter.freelancer = req.user.id;
    }
    // Admin: no filter (sees all)

    const bookings = await Booking.find(filter)
      .populate('gig', 'title category')
      .populate('client', 'username email')
      .populate('freelancer', 'username email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single booking
 * @route   GET /api/v1/bookings/:id
 * @access  Private (Owner only)
 */
exports.getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('gig', 'title category description')
      .populate('client', 'username email')
      .populate('freelancer', 'username email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // RBAC: only client, freelancer, or admin can view
    const isOwner = booking.belongsTo(req.user.id);
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to view this booking',
      });
    }

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel a booking
 * @route   PATCH /api/v1/bookings/:id/cancel
 * @access  Private (Client owner only)
 */
exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Only the client who made the booking can cancel
    if (booking.client.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only cancel your own bookings',
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Booking is already cancelled',
      });
    }

    booking.status = 'cancelled';
    await booking.save();

    // Update linked transaction
    await Transaction.findOneAndUpdate(
      { booking: booking._id },
      { status: 'refunded' }
    );

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};