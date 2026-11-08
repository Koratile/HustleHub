const mongoose = require('mongoose');

const loginAttemptSchema = new mongoose.Schema({
  emailHash: { type: String, required: true, unique: true,},
  attempts: { type: Number, default: 0,},
  lockedUntil: { type: Date,default: null,},
  expiresAt: { type: Date, required: true },

}, { timestamps: true });

// TTL Index: MongoDB will automatically delete documents 15 minutes after they are created.
loginAttemptSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('LoginAttempt', loginAttemptSchema);