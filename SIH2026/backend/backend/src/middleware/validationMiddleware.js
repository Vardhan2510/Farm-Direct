const { validationResult } = require('express-validator');
const { sendError } = require('../utils/response');

/**
 * Middleware to evaluate express-validator rules and return standardized validation errors.
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg
    }));

    return sendError(res, {
      statusCode: 400,
      message: formattedErrors[0].message,
      errorCode: 'VALIDATION_ERROR',
      errors: formattedErrors
    });
  }

  next();
};

module.exports = {
  validateRequest
};
