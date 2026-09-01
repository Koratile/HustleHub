const { body } = require('express-validator');

// Admin is left out on purpose so nobody should be able to register as one.
const ALLOWED_ROLES = ['client', 'freelancer'];

const usernameRules = body('username')
  .exists({ checkFalsy: true }).withMessage('Username is required.').bail()
  .isString().withMessage('Username must be text.').bail()
  .trim()
  .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters.')
  .matches(/^[a-zA-Z0-9._-]+$/)
    .withMessage('Username may only contain letters, numbers, full stops, underscores and hyphens.');

const roleRules = body('role')
  .optional()
  .isString().withMessage('Role must be text.').bail()
  .trim()
  .toLowerCase()
  .isIn(ALLOWED_ROLES)
    .withMessage(`Role must be one of: ${ALLOWED_ROLES.join(', ')}.`);

// No trim because trimming would silently change someone's password
const passwordRules = body('password')
  .exists({ checkFalsy: true }).withMessage('Password is required.').bail()
  .isString().withMessage('Password must be text.').bail()
  .isLength({ min: 12 })
    .withMessage('Password must be at least 12 characters long.')
  .matches(/[a-z]/).withMessage('Password must contain at least one lower-case letter.')
  .matches(/[A-Z]/).withMessage('Password must contain at least one upper-case letter.')
  .matches(/[0-9]/).withMessage('Password must contain at least one number.')
  .matches(/[^A-Za-z0-9]/).withMessage('Password must contain at least one special character.');

// login only checks that something usable was sent applying the full password
// policy here would hand an attacker the rules
const loginUsernameRules = body('username')
  .exists({ checkFalsy: true }).withMessage('Username is required.').bail()
  .isString().withMessage('Username must be text.').bail()
  .trim();

const loginPasswordRules = body('password')
  .exists({ checkFalsy: true }).withMessage('Password is required.').bail()
  .isString().withMessage('Password must be text.');

module.exports = {
  ALLOWED_ROLES,
  usernameRules,
  roleRules,
  passwordRules,
  loginUsernameRules,
  loginPasswordRules,
};