const { validationResult } = require('express-validator');

/**
 * Checks express-validator results
 * Returns 400 with error list if validation failed
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((err) => ({
        field:   err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

module.exports = validateRequest;
