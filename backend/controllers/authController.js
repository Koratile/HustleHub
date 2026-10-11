const { randomUUID } = require('node:crypto');
const { users } = require('../models/userModel');
const { hashPassword, verifyPassword } = require('../utils/password');
const { generateToken } = require('../utils/token');

// Normalize helper
const normalize = (str) => str.toLowerCase();

exports.register = async (req, res, next) => {
  try {
    const { username, password, role = 'client' } = req.body;

    // Case-insensitive duplicate check
    if (users.some((user) => normalize(user.username) === normalize(username))) {
      return res.status(409).json({ message: 'Username already exists' });
    }

    if (!['client', 'freelancer'].includes(role)) {
      return res.status(422).json({ message: 'Role must be client or freelancer' });
    }

    const hashedPassword = await hashPassword(password);

    users.push({
      id: randomUUID(),
      username: normalize(username),
      usernameDisplay: username,
      password: hashedPassword,
      role,
    });

    return res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    // Express 4 does not forward rejected promises to error middleware on its
    // own, so async failures are handed to the centralised handler explicitly.
    return next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    // Case-insensitive lookup
    const user = users.find((u) => normalize(u.username) === normalize(username));
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await verifyPassword(password, user.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const token = generateToken(user);
    return res.json({ token });
  } catch (error) {
    return next(error);
  }
};

exports.protectedRoute = (req, res) => {
  res.json({ message: `Hello ${req.user.usernameDisplay || req.user.username}, you accessed a protected route!` });
};

// @desc    Get the currently logged-in user's info
// @route   GET /api/v1/auth/me
// @access  Private (any logged-in user)
exports.getMe = (req, res) => {
  // req.user is set by authMiddleware from the JWT payload
  const user = users.find((u) => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  return res.json({
    id: user.id,
    username: user.username,
    usernameDisplay: user.usernameDisplay,
    role: user.role,
  });
};

exports.logout = (req, res) => {
  // Stateless JWT — nothing to invalidate server-side unless you add a
  // token blacklist or bump a tokenVersion. Client just drops the token.
  return res.json({ message: 'Logged out' });
};