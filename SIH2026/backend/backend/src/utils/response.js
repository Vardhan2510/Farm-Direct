/**
 * Standardized API Response Utilities
 * Ensures consistent response format across all controllers and middleware.
 */

/**
 * Sends a standardized success response.
 * @param {import('express').Response} res - Express response object
 * @param {Object} options
 * @param {number} [options.statusCode=200] - HTTP Status Code
 * @param {string} [options.message='Operation successful'] - Success message
 * @param {any} [options.data={}] - Response payload
 */
const sendSuccess = (res, { statusCode = 200, message = 'Operation successful', data = {} } = {}) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
};

/**
 * Sends a standardized error response.
 * @param {import('express').Response} res - Express response object
 * @param {Object} options
 * @param {number} [options.statusCode=500] - HTTP Status Code
 * @param {string} [options.message='Internal server error'] - Error message
 * @param {string} [options.errorCode='INTERNAL_ERROR'] - Machine-readable error code
 * @param {any} [options.errors] - Optional validation details
 */
const sendError = (res, { statusCode = 500, message = 'Internal server error', errorCode = 'INTERNAL_ERROR', errors = null } = {}) => {
  const response = {
    success: false,
    message,
    errorCode
  };

  if (errors && Array.isArray(errors) && errors.length > 0) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

module.exports = {
  sendSuccess,
  sendError
};
