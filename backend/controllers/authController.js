const User = require('../models/userModel');
const LoginAttempt = require('../models/loginAttemptModel');
const { hashPassword, verifyPassword } = require('../utils/password');
const { generateToken } = require('../utils/token');
const { isPasswordBreached } = require('../utils/pwnedApi');
const { logEvent, hashEmail } = require('../utils/logger');

// A real bcrypt hash of a throwaway string. When nobody has the email, login still runs one
// bcrypt comparison against this, so a wrong email takes as long as a wrong password and the
// response time doesn't reveal which emails are registered.
const DUMMY_PASSWORD_HASH = '$2b$12$RvDosu/Smb225xGQ0Hd86.S3acF3CVsVjepBxcRW3zAYfLWZLyuGy';

// Brute-force lockout policy
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

const sendError = (res, status, code, message) =>
  res.status(status).json({ success: false, message, error: { code } });

const normalizeEmail = (email) => String(email).trim().toLowerCase();

// POST /api/v1/auth/register
exports.register = async (req, res, next) => {
  try {
    const { username, email, password, role = 'client' } = req.body;
    const usernameKey = String(username).trim().toLowerCase();
    const emailKey = normalizeEmail(email);

    const existing = await User.findOne({ $or: [{ email: emailKey }, { username: usernameKey }] }).lean();
    if (existing) {
      if (existing.email === emailKey) {
        return sendError(res, 409, 'EMAIL_TAKEN', 'That email is already registered.');
      }
      return sendError(res, 409, 'USERNAME_TAKEN', 'That username is already taken.');
    }

    let breached = false;
    try {
      breached = await isPasswordBreached(password);
    } catch (err) {
      logEvent(req, 'auth.register.hibp_error', { message: err.message });
      breached = false;
    }
    if (breached) {
      return sendError(
        res,
        422,
        'PASSWORD_BREACHED',
        'This password has appeared in a data breach. Please choose a stronger one.'
      );
    }

    const user = await User.create({
      username: usernameKey,
      usernameDisplay: String(username).trim(),
      email: emailKey,
      password: await hashPassword(password),
      role,
    });

    logEvent(req, 'auth.register.succeeded', {
      userId: user._id.toString(),
      role: user.role,
    });

    return res.status(201).json({
      success: true,
      message: 'Account created. You can log in now.',
      data: { user: user.toSafeJSON() },
    });
  } catch (error) {
    return next(error);
  }
};

// POST /api/v1/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const emailKey = normalizeEmail(email);
    const emailHash = hashEmail(email);   // HMAC-SHA256 from utils/logger

    // 1. Lockout check before user lookup
    const attemptRecord = await LoginAttempt.findOne({ emailHash });
    if (attemptRecord && attemptRecord.lockedUntil && attemptRecord.lockedUntil > Date.now()) {
      const minutesLeft = Math.max(1, Math.ceil((attemptRecord.lockedUntil - Date.now()) / 60000));
      res.set('Retry-After', String(minutesLeft * 60));
      return res.status(429).json({
        success: false,
        message: `Too many failed attempts. Try again in ${minutesLeft} minute${minutesLeft === 1 ? '' : 's'}.`,
        error: { code: 'LOGIN_LOCKED' },
      });
    }

    const user = await User.findOne({ email: emailKey }).select('+password');

    const passwordMatches = await verifyPassword(password, user ? user.password : DUMMY_PASSWORD_HASH);

    // 2. Failed login
    if (!user || !passwordMatches) {
      const now = Date.now();
      const updated = await LoginAttempt.findOneAndUpdate(
        { emailHash, $or: [{ lockedUntil: null }, { lockedUntil: { $lte: new Date(now) } }] },
        {
          $inc: { attempts: 1 },
          $setOnInsert: {
            emailHash,
            expiresAt: new Date(now + LOCKOUT_MS),
          },
        },
        { upsert: true, new: true }
      );

      if (updated && updated.attempts >= MAX_ATTEMPTS && !updated.lockedUntil) {
        updated.lockedUntil = new Date(now + LOCKOUT_MS);
        updated.expiresAt = updated.lockedUntil;   // survive the lockout window
        await updated.save();

        logEvent(req, 'auth.login.locked', {
          emailHash,
          attempts: updated.attempts,
          lockedUntil: updated.lockedUntil,
        });
      }

      logEvent(req, 'auth.login.failed', { emailHash });

      return sendError(res, 401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }

    // 3. Password correct — check account state
    if (!user.isActive) {
      return sendError(res, 403, 'ACCOUNT_DEACTIVATED', 'Your account has been deactivated.');
    }

    if (attemptRecord) {
      await LoginAttempt.deleteOne({ emailHash });
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    logEvent(req, 'auth.login.succeeded', { userId: user._id.toString() });

    return res.json({
      success: true,
      message: 'Logged in.',
      data: { token: generateToken(user), user: user.toSafeJSON() },
    });
  } catch (error) {
    return next(error);
  }
};

// GET /api/v1/auth/me
exports.getMe = async (req, res, next) => {
  try {
    const user = req.fullUser || (await User.findById(req.user.id));
    if (!user) return sendError(res, 401, 'USER_NOT_FOUND', 'User no longer exists.');

    return res.json({ success: true, data: { user: user.toSafeJSON() } });
  } catch (error) {
    return next(error);
  }
};

// POST /api/v1/auth/logout
exports.logout = async (req, res, next) => {
  try {
    await User.updateOne({ _id: req.user.id }, { $inc: { tokenVersion: 1 } });
    return res.json({ success: true, message: 'Logged out. This token can no longer be used.' });
  } catch (error) {
    return next(error);
  }
};

// GET /api/v1/auth/protected
exports.protectedRoute = (req, res) => {
  res.json({
    success: true,
    message: `Hello ${req.user.usernameDisplay || req.user.username}, you accessed a protected route!`,
  });
};