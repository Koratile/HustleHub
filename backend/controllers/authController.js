const User = require('../models/userModel');
const { hashPassword, verifyPassword } = require('../utils/password');
const { generateToken } = require('../utils/token');

// A real bcrypt hash of a throwaway string. When nobody has the email, login still runs one
// bcrypt comparison against this, so a wrong email takes as long as a wrong password and the
// response time doesn't reveal which emails are registered.
const DUMMY_PASSWORD_HASH = '$2b$12$RvDosu/Smb225xGQ0Hd86.S3acF3CVsVjepBxcRW3zAYfLWZLyuGy';

const sendError = (res, status, code, message) =>
  res.status(status).json({ success: false, message, error: { code } });

// POST /api/v1/auth/register
// The validation middleware has already checked the username, email, password policy and role
// (only client or freelancer: nobody can register as an admin).
exports.register = async (req, res, next) => {
  try {
    const { username, email, password, role = 'client' } = req.body;
    const usernameKey = String(username).trim().toLowerCase();
    const emailKey = String(email).trim().toLowerCase();

    // Duplicate check on both fields. The unique indexes in the User model are the safety net if
    // two identical requests arrive at the same moment (the error handler turns that into a 409).
    const existing = await User.findOne({ $or: [{ email: emailKey }, { username: usernameKey }] }).lean();
    if (existing) {
      if (existing.email === emailKey) {
        return sendError(res, 409, 'EMAIL_TAKEN', 'That email is already registered.');
      }
      return sendError(res, 409, 'USERNAME_TAKEN', 'That username is already taken.');
    }

    const user = await User.create({
      username: usernameKey,
      usernameDisplay: String(username).trim(),
      email: emailKey,
      password: await hashPassword(password),
      role,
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

    // password has select: false in the model, so it has to be asked for here
    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select('+password');
    const passwordMatches = await verifyPassword(password, user ? user.password : DUMMY_PASSWORD_HASH);

    // One message for both cases, so the reply doesn't say whether the email exists
    if (!user || !passwordMatches) {
      return sendError(res, 401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }

    if (!user.isActive) {
      return sendError(res, 403, 'ACCOUNT_DEACTIVATED', 'Your account has been deactivated.');
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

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
// authMiddleware has already loaded the user from the database and checked that the account is
// active and the token hasn't been revoked, so the role here always comes from the server.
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
// Every token carries the user's tokenVersion. Adding 1 to it makes every token issued before
// now fail the check in authMiddleware, so logging out really ends the session on the server,
// not just in the browser.
exports.logout = async (req, res, next) => {
  try {
    await User.updateOne({ _id: req.user.id }, { $inc: { tokenVersion: 1 } });
    return res.json({ success: true, message: 'Logged out. This token can no longer be used.' });
  } catch (error) {
    return next(error);
  }
};

// GET /api/v1/auth/protected (kept from Part 1)
exports.protectedRoute = (req, res) => {
  res.json({
    success: true,
    message: `Hello ${req.user.usernameDisplay || req.user.username}, you accessed a protected route!`,
  });
};
