const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
    {
        client: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'A nbooking must beloong to a client.'],
        },
        freelancer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'A booking must belong to a freelancer.'],
        },
        gig: {
            type: mongoose.Schema.Types.ObjectId,
      ref: 'Gig',
      required: [true, 'A booking must reference a gig'],
    },
    // Snapshot of gig details at time of booking
    // (in case gig is later edited or hidden)
    gigTitle: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: [true, 'A booking must have a price'],
      min: [0, 'Price cannot be negative'],
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed'],
      default: 'confirmed', // Simulated payments confirm immediately
    },
    notes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
    scheduledDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for common queries
bookingSchema.index({ client: 1, createdAt: -1 });
bookingSchema.index({ freelancer: 1, createdAt: -1 });
bookingSchema.index({ gig: 1 });
bookingSchema.index({ status: 1 });

/**
 * Virtual: does this booking belong to a given user?
 */
bookingSchema.methods.belongsTo = function (userId) {
  return (
    this.client.toString() === userId.toString() ||
    this.freelancer.toString() === userId.toString()
  );
};

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = Booking;
