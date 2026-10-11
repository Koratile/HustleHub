const { User } = require('../models/userModel');   // actually: module.exports = User
const { hashPassword, verifyPassword } = require('../utils/password');
const { generateToken } = require('../utils/token');

exports.register = async (req, res, next) => {
  try {
    const { username, password, email, role = 'client' } = req.body;

    if (!['client', 'freelancer'].includes(role)) {
      return res.status(422).json({ message: 'Role must be client or freelancer' });
    }

    // Case-insensitive duplicate check on username OR email
    const existing = await User.findOne({
      $or: [
        { username: username.toLowerCase() },
        { email: email.toLowerCase() },
      ],
    });
    if (existing) {
      return res.status(409).json({ message: 'Username or email already exists' });
    }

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

    // password has `select: false`, so pull it in explicitly
    const user = await User.findOne({ username: username.toLowerCase() }).select('+password');
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated' });
    }

    const match = await user.comparePassword(password);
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
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ data: user.toSafeJSON() });
  } catch (error) {
    return next(error);
  }
};

exports.logout = async (req, res, next) => {
  try {
    // Bump tokenVersion so the current token (and any other outstanding ones)
    // become invalid immediately. Assumes authMiddleware checks this claim.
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