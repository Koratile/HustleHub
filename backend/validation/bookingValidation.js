const { body, validationResult } = require('express-validator');

/**
 * Validation rules for creating a booking
 */
const validateBooking = [
  body('gigId')
    .trim()
    .notEmpty()
    .withMessage('Gig ID is required')
    .isMongoId()
    .withMessage('Invalid Gig ID format'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters')
    .escape(),

  body('scheduledDate')
    .optional()
    .isISO8601()
    .withMessage('Scheduled date must be a valid date')
    .toDate(),

  // Run the validation check
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors: errors.array().map((err) => ({
          field: err.path,
          message: err.msg,
        })),
      });
    }
    next();
  },
];

module.exports = { validateBooking };