const Joi = require('joi');
const { logRequest } = require('../utils/logger');

/**
 * Generic validation middleware
 */
const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      allowUnknown: true,
      stripUnknown: true,
      context: { role: req.user?.role } // Pass user role for conditional validation
    });

    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      
      logRequest(req, `Validation failed: ${errorMessage}`, 'warn', {
        validationErrors: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
      
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }

    // Replace request data with validated data
    req[property] = value;
    
    logRequest(req, `Validation passed for ${property}`, 'debug');
    next();
  };
};

/**
 * Validate request body
 */
const validateBody = (schema) => validate(schema, 'body');

/**
 * Validate request parameters
 */
const validateParams = (schema) => validate(schema, 'params');

/**
 * Validate request query
 */
const validateQuery = (schema) => validate(schema, 'query');

module.exports = {
  validate,
  validateBody,
  validateParams,
  validateQuery
}; 