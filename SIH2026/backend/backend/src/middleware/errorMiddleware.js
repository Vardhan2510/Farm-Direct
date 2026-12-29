const { AppError } = require('../utils/errors');
const { sendError } = require('../utils/response');

/**
 * Centralized Error-Handling Middleware
 * Formats all application, database, and system errors into standard API format.
 * Prevents leakage of internal database schemas or stack traces to clients.
 */
const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected error occurred';
  let errorCode = err.errorCode || 'INTERNAL_ERROR';
  let errors = err.errors || null;

  // Handle Sequelize Unique Constraint Error (e.g., duplicate email)
  if (err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 409;
    errorCode = 'CONFLICT';
    message = err.errors && err.errors.length > 0 ? err.errors[0].message : 'Duplicate entry found';
  }

  // Handle Sequelize Validation Errors
  else if (err.name === 'SequelizeValidationError') {
    statusCode = 400;
    errorCode = 'VALIDATION_ERROR';
    message = err.errors && err.errors.length > 0 ? err.errors[0].message : 'Validation failed';
    errors = err.errors ? err.errors.map(e => ({ field: e.path, message: e.message })) : null;
  }

  // Handle Sequelize Connection or Database-level Errors
  else if (err.name === 'SequelizeConnectionError' || err.name === 'SequelizeConnectionRefusedError') {
    statusCode = 503;
    errorCode = 'DATABASE_UNAVAILABLE';
    message = 'Database service is currently unavailable. Please try again later.';
  } else if (err.name === 'SequelizeDatabaseError') {
    statusCode = 500;
    errorCode = 'DATABASE_ERROR';
    message = 'A database operation error occurred.';
  }

  // Handle JWT specific errors
  else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    errorCode = 'TOKEN_INVALID';
    message = 'Invalid authentication token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    errorCode = 'TOKEN_EXPIRED';
    message = 'Authentication token has expired';
  }

  // Handle JSON parse errors from express.json()
  else if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    errorCode = 'INVALID_JSON';
    message = 'Malformed JSON payload in request body';
  }

  // Log non-operational errors for debugging in development/production
  if (!err.isOperational && process.env.NODE_ENV !== 'test') {
    console.error('Unhandled Exception:', {
      name: err.name,
      message: err.message,
      stack: err.stack
    });
  }

  return sendError(res, {
    statusCode,
    message,
    errorCode,
    errors
  });
};

module.exports = errorMiddleware;
