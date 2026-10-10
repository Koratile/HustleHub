const User = require('../models/userModel');

/**
 * @desc    List all users (with optional filters)
 * @route   GET /api/v1/admin/users
 * @access  Private (Admin only)
 */
exports.listUsers = async (req, res, next) => {
  try {
    const { role, isActive, search } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (search) {
      filter.$or = [
        { username: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
      ];
    }

    const users = await User.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users.map((u) => u.toSafeJSON()),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single user by ID
 * @route   GET /api/v1/admin/users/:id
 * @access  Private (Admin only)
 */
exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, data: user.toSafeJSON() });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Deactivate a user account
 * @route   PATCH /api/v1/admin/users/:id/deactivate
 * @access  Private (Admin only)
 */
exports.deactivateUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own account',
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isActive = false;
    // Bump tokenVersion so any existing tokens become invalid immediately
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: `User ${user.username} deactivated`,
      data: user.toSafeJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reactivate a user account
 * @route   PATCH /api/v1/admin/users/:id/activate
 * @access  Private (Admin only)
 */
exports.activateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isActive = true;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: `User ${user.username} activated`,
      data: user.toSafeJSON(),
    });
  } catch (error) {
    next(error);
  }
};