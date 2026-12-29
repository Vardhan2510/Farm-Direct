const { ForbiddenError, UnauthorizedError } = require('../utils/errors');

/**
 * Role-Based Authorization Middleware
 * Validates that the authenticated user possesses one of the permitted roles.
 * @param  {...string} allowedRoles - Permitted roles (e.g., ROLES.ADMIN, ROLES.FARMER)
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new UnauthorizedError('User must be authenticated before checking roles', 'NOT_AUTHENTICATED'));
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
      return next(new ForbiddenError(
        `Access denied. Requires one of roles: [${allowedRoles.join(', ')}]. Current role: ${req.user.role}`,
        'INSUFFICIENT_PERMISSIONS'
      ));
    }

    next();
  };
};

module.exports = {
  authorize
};
