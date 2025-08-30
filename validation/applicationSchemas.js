const Joi = require('joi');

// Application status enum
const applicationStatusEnum = ['applied', 'test', 'shortlisted', 'interview', 'offer', 'joined', 'rejected', 'withdrawn'];

// Application schema
const applicationSchema = Joi.object({
  job_id: Joi.string().uuid().required()
    .messages({
      'string.guid': 'Invalid job ID format',
      'any.required': 'Job ID is required'
    }),
  resume_id: Joi.string().uuid().required()
    .messages({
      'string.guid': 'Invalid resume ID format',
      'any.required': 'Resume ID is required'
    })
});

// Update application status schema
const updateApplicationStatusSchema = Joi.object({
  status: Joi.string().valid(...applicationStatusEnum).required()
    .messages({
      'any.only': `Status must be one of: ${applicationStatusEnum.join(', ')}`,
      'any.required': 'Status is required'
    }),
  notes: Joi.string().trim().max(1000).optional()
    .messages({
      'string.max': 'Notes cannot exceed 1000 characters'
    }),
  scheduled_at: Joi.date().greater('now').optional()
    .messages({
      'date.base': 'Scheduled date must be a valid date',
      'date.greater': 'Scheduled date must be in the future'
    })
});

// ID validation schema
const idSchema = Joi.object({
  id: Joi.string().uuid().required()
    .messages({
      'string.guid': 'Invalid ID format',
      'any.required': 'ID is required'
    })
});

// Application filters schema
const applicationFiltersSchema = Joi.object({
  status: Joi.string().valid(...applicationStatusEnum).optional(),
  job_id: Joi.string().uuid().optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10)
});

module.exports = {
  applicationSchema,
  updateApplicationStatusSchema,
  applicationFiltersSchema,
  idSchema,
  applicationStatusEnum
}; 