const { verifyToken } = require('../utils/token');

function sendAuthError(res, status, code, message) {
  return res.status(status).json({
    success: false,
    message,
    error: { code },
  });
}

function authMiddleware(req, res, next) {
  const authorization = req.get('authorization');

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return sendAuthError(
      res,
      401,
      'AUTHENTICATION_REQUIRED',
      'A valid Bearer token is required.',
    );
  }

  const token = authorization.slice(7).trim();
  if (!token) {
    return sendAuthError(
      res,
      401,
      'AUTHENTICATION_REQUIRED',
      'A valid Bearer token is required.',
    );
  }

  try {
    const payload = verifyToken(token);

    req.user = {
      id: payload.sub,
      username: payload.username,
      role: payload.role,
    };

    return next();
  } catch {
    return sendAuthError(
      res,
      401,
      'INVALID_TOKEN',
      'The authentication token is invalid or expired.',
    );
  }
}

function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return sendAuthError(
        res,
        403,
        'FORBIDDEN',
        'You do not have permission to perform this action.',
      );
    }

    return next();
  };
}

// Default export preserves her existing route import:
// const authMiddleware = require('../middleware/authMiddleware');
module.exports = authMiddleware;
module.exports.authMiddleware = authMiddleware;
module.exports.authorize = authorize;
