const { sendError } = require('../utils/response');

/**
 * 404 Not Found Middleware
 * Intercepts unhandled HTTP routes and returns standardized error response.
 */
const notFoundMiddleware = (req, res) => {
  return sendError(res, {
    statusCode: 404,
    message: `Cannot ${req.method} ${req.originalUrl}`,
    errorCode: 'ROUTE_NOT_FOUND'
  });
};

module.exports = notFoundMiddleware;
