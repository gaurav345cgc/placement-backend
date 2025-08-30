const Joi = require('joi');

// Job status enum
const jobStatusEnum = ['pending', 'approved', 'rejected'];

// Package tier enum
const packageTierEnum = ['Tier-1', 'Tier-2', 'Tier-3'];

// Job type enum
const jobTypeEnum = ['full-time', 'part-time', 'internship'];

// Experience level enum
const experienceLevelEnum = ['entry', 'mid', 'senior'];

// Eligibility criteria schema
const eligibilityCriteriaSchema = Joi.object({
  min_cgpa: Joi.number().min(0).max(10).required(),
  max_backlogs: Joi.number().integer().min(0).required(),
  required_skills: Joi.array().items(Joi.string().trim().min(1)).min(1).required(),
  preferred_skills: Joi.array().items(Joi.string().trim().min(1)).optional(),
  education: Joi.string().trim().min(1).required(),
  graduation_year: Joi.array().items(Joi.number().integer().min(2020).max(2030)).min(1).required(),
  branches: Joi.array().items(Joi.string().trim().min(1)).min(1).required(),
  additional_requirements: Joi.string().trim().optional()
});

// Create job schema
const createJobSchema = Joi.object({
  title: Joi.string().trim().min(1).max(255).required()
    .messages({
      'string.empty': 'Job title is required',
      'string.max': 'Job title cannot exceed 255 characters'
    }),
  description: Joi.string().trim().min(10).required()
    .messages({
      'string.empty': 'Job description is required',
      'string.min': 'Job description must be at least 10 characters long'
    }),
  package: Joi.number().positive().precision(2).required()
    .messages({
      'number.base': 'Package must be a valid number',
      'number.positive': 'Package must be positive',
      'number.precision': 'Package can have maximum 2 decimal places'
    }),
  eligibility_criteria: eligibilityCriteriaSchema.required(),
  deadline: Joi.date().greater('now').required()
    .messages({
      'date.base': 'Deadline must be a valid date',
      'date.greater': 'Deadline must be a future date'
    }),
  location: Joi.string().trim().min(1).max(255).required()
    .messages({
      'string.empty': 'Job location is required',
      'string.max': 'Location cannot exceed 255 characters'
    }),
  job_type: Joi.string().valid(...jobTypeEnum).default('full-time'),
  experience_level: Joi.string().valid(...experienceLevelEnum).optional(),
  skills_required: Joi.array().items(Joi.string().trim().min(1)).min(1).required(),
  benefits: Joi.array().items(Joi.string().trim().min(1)).optional()
});

// Update job schema
const updateJobSchema = Joi.object({
  title: Joi.string().trim().min(1).max(255).optional(),
  description: Joi.string().trim().min(10).optional(),
  package: Joi.number().positive().precision(2).optional(),
  eligibility_criteria: eligibilityCriteriaSchema.optional(),
  deadline: Joi.date().greater('now').optional(),
  location: Joi.string().trim().min(1).max(255).optional(),
  job_type: Joi.string().valid(...jobTypeEnum).optional(),
  experience_level: Joi.string().valid(...experienceLevelEnum).optional(),
  skills_required: Joi.array().items(Joi.string().trim().min(1)).min(1).optional(),
  benefits: Joi.array().items(Joi.string().trim().min(1)).optional(),
  is_active: Joi.boolean().optional()
});

// Update job status schema (TPO Admin only)
const updateJobStatusSchema = Joi.object({
  status: Joi.string().valid(...jobStatusEnum).required()
    .messages({
      'any.only': 'Status must be one of: pending, approved, rejected'
    }),
  rejection_reason: Joi.string().trim().min(1).max(500).optional()
    .when('status', {
      is: 'rejected',
      then: Joi.required(),
      otherwise: Joi.forbidden()
    })
});

// Job filters schema
const jobFiltersSchema = Joi.object({
  domain: Joi.string().trim().min(1).optional(),
  min_package: Joi.number().positive().optional(),
  max_package: Joi.number().positive().optional(),
  location: Joi.string().trim().min(1).optional(),
  job_type: Joi.string().valid(...jobTypeEnum).optional(),
  experience_level: Joi.string().valid(...experienceLevelEnum).optional(),
  tier: Joi.string().valid(...packageTierEnum).optional(),
  status: Joi.string().valid(...jobStatusEnum).optional(),
  skills: Joi.array().items(Joi.string().trim().min(1)).optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  search: Joi.string().trim().min(1).optional()
});

// Company profile schema
const createCompanySchema = Joi.object({
  name: Joi.string().trim().min(1).max(255).required()
    .messages({
      'string.empty': 'Company name is required',
      'string.max': 'Company name cannot exceed 255 characters'
    }),
  description: Joi.string().trim().min(10).max(1000).required()
    .messages({
      'string.empty': 'Company description is required',
      'string.min': 'Company description must be at least 10 characters long',
      'string.max': 'Company description cannot exceed 1000 characters'
    }),
  industry: Joi.string().trim().min(1).max(100).required(),
  website: Joi.string().uri().optional(),
  location: Joi.string().trim().min(1).max(255).required(),
  company_size: Joi.string().trim().min(1).max(50).optional(),
  founded_year: Joi.number().integer().min(1900).max(new Date().getFullYear()).optional(),
  logo_url: Joi.string().uri().optional(),
  contact_email: Joi.string().email().required()
    .messages({
      'string.email': 'Contact email must be a valid email address'
    }),
  contact_phone: Joi.string().trim().min(1).max(50).optional()
});

// Update company schema
const updateCompanySchema = Joi.object({
  name: Joi.string().trim().min(1).max(255).optional(),
  description: Joi.string().trim().min(10).max(1000).optional(),
  industry: Joi.string().trim().min(1).max(100).optional(),
  website: Joi.string().uri().optional(),
  location: Joi.string().trim().min(1).max(255).optional(),
  company_size: Joi.string().trim().min(1).max(50).optional(),
  founded_year: Joi.number().integer().min(1900).max(new Date().getFullYear()).optional(),
  logo_url: Joi.string().uri().optional(),
  contact_email: Joi.string().email().optional(),
  contact_phone: Joi.string().trim().min(1).max(50).optional(),
  is_active: Joi.boolean().optional()
});

// ID validation schema
const idSchema = Joi.object({
  id: Joi.string().uuid().required()
    .messages({
      'string.guid': 'Invalid ID format',
      'any.required': 'ID is required'
    })
});

// Company ID validation schema
const companyIdSchema = Joi.object({
  companyId: Joi.string().uuid().required()
    .messages({
      'string.guid': 'Invalid company ID format',
      'any.required': 'Company ID is required'
    })
});

module.exports = {
  createJobSchema,
  updateJobSchema,
  updateJobStatusSchema,
  jobFiltersSchema,
  createCompanySchema,
  updateCompanySchema,
  idSchema,
  companyIdSchema,
  jobStatusEnum,
  packageTierEnum,
  jobTypeEnum,
  experienceLevelEnum,
  eligibilityCriteriaSchema
}; 