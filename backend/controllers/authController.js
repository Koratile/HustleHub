const User = require('../models/userModel');
const { hashPassword, verifyPassword } = require('../utils/password');
const { generateToken } = require('../utils/token');

exports.register = async (req, res, next) => {
  try {
    const { username, password, email, role = 'client' } = req.body;

    if (!['client', 'freelancer'].includes(role)) {
      return res.status(422).json({ message: 'Role must be client or freelancer' });
    }

    const existing = await User.findOne({
      $or: [
        { username: username.toLowerCase() },
        { email: email.toLowerCase() },
      ],
    });
    if (existing) {
      return res.status(409).json({ message: 'Username or email already exists' });
    }

    // password.js hashes; the schema has no pre-save hook, so hash here.
    const hashedPassword = await hashPassword(password);

    const user = await User.create({
      username: username.toLowerCase(),
      usernameDisplay: username,
      email: email.toLowerCase(),
      password: hashedPassword,
      role,
    });

    return res.status(201).json({
      message: 'User registered successfully',
      data: user.toSafeJSON(),
    });
  } catch (error) {
    return next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    // password has `select: false` on the schema
    const user = await User.findOne({ username: username.toLowerCase() }).select('+password');
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated' });
    }

    const match = await verifyPassword(password, user.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = generateToken(user);
    return res.json({ token });
  } catch (error) {
    return next(error);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    // authMiddleware reshapes req.user, so `id` is correct here
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ data: user.toSafeJSON() });
  } catch (error) {
    return next(error);
  }
};

exports.logout = async (req, res, next) => {
  try {
    // Bump tokenVersion — authMiddleware compares it to the JWT claim
    // on every request, so this immediately invalidates outstanding tokens.
    await User.findByIdAndUpdate(req.user.id, { $inc: { tokenVersion: 1 } });
    return res.json({ message: 'Logged out' });
  } catch (error) {
    return next(error);
  }
};

exports.protectedRoute = (req, res) => {
  res.json({
    message: `Hello ${req.user.usernameDisplay || req.user.username}, you accessed a protected route!`,
  });
};