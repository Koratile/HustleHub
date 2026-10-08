const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
    {
        booking: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Booking',
            required: [true, 'A transaction must reference a booking.'],
            unique: true,  //One tansaction per booking
        },
        client: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'A transaction must have a client.'],
        },
        freelancer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'A transaction must have a freelancer.'],
        },
        gig: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Gig',
            required: [true, 'A transaction must have a gig.'],
        },
        amount: {
            type: mongoose.Schema.Types.ObjectId,
            ref: Number,
            required: [true, 'A transaction must have a client'],
            min: [0, 'Amount cannot be negative.']
        },
        currency: {
            type: String,
            default: 'ZAR',
            uppercase: true,
            maxlength: 3
        },
        status: {
            type: String,
            enum: ['simulated', 'card', 'eft'],
            default: 'simulated',
        },
        paymentMethod: {
            type: String,
            unique: true,
            required: true,
        },
        // For Part 3: tax calculations
        taxEstimate: {
      type: Number,
      default: 0,
      min: 0,
    },
    processedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

 //Indexes for reporting
transactionSchema.index({ freelancer: 1, createdAt: -1 });
transactionSchema.index({ client: 1, createdAt: -1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ processedAt: -1 });

/**
 * Generate a unique transaction reference
 * Format: TXN-<timestamp>-<random>
 */
transactionSchema.statics.generateReference = function () {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `TXN-${timestamp}-${random}`;
};

const Transaction = mongoose.model('Transaction', transactionSchema);

module.exports = Transaction;