const mongoose = require('mongoose');

const loginAttemptSchema = new mongoose.Schema({
  emailHash: {
    type: String,
    required: true,
    unique: true,
  },
  attempts: {
    type: Number,
    default: 0,
  },
  lockedUntil: {
    type: Date,
    default: null,
  },
}, { timestamps: true });

// TTL Index: MongoDB will automatically delete documents 15 minutes after they are created.
// If the lock expires or the user stops trying, the record cleans itself up.
loginAttemptSchema.index({ createdAt: 1 }, { expireAfterSeconds: 900 });

module.exports = mongoose.model('LoginAttempt', loginAttemptSchema);