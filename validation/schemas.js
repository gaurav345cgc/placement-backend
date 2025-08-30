const Joi = require('joi');

// User registration schema
const userRegistrationSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  role: Joi.string().valid('student', 'tpo_admin', 'company').default('student'),
  first_name: Joi.string().min(1).max(50).required(),
  last_name: Joi.string().min(1).max(50).required(),
  phone: Joi.string().pattern(/^\+?[\d\s\-\(\)]+$/).optional(),
  date_of_birth: Joi.date().max('now').optional(),
  
  // Academic fields (for students)
  department: Joi.when('role', {
    is: 'student',
    then: Joi.string().required(),
    otherwise: Joi.forbidden()
  }),
  cgpa: Joi.when('role', {
    is: 'student',
    then: Joi.number().min(0).max(10).precision(2).required(),
    otherwise: Joi.forbidden()
  }),
  current_semester: Joi.when('role', {
    is: 'student',
    then: Joi.number().integer().min(1).max(8).required(),
    otherwise: Joi.forbidden()
  }),
  graduation_year: Joi.when('role', {
    is: 'student',
    then: Joi.number().integer().min(new Date().getFullYear() - 1).max(new Date().getFullYear() + 5).required(),
    otherwise: Joi.forbidden()
  }),
  backlogs: Joi.when('role', {
    is: 'student',
    then: Joi.number().integer().min(0).default(0),
    otherwise: Joi.forbidden()
  }),
  
  // Company fields (for company users)
  company_name: Joi.when('role', {
    is: 'company',
    then: Joi.string().required(),
    otherwise: Joi.forbidden()
  }),
  company_website: Joi.when('role', {
    is: 'company',
    then: Joi.string().uri().optional(),
    otherwise: Joi.forbidden()
  }),
  designation: Joi.when('role', {
    is: 'company',
    then: Joi.string().optional(),
    otherwise: Joi.forbidden()
  }),
  
  // TPO fields (for admin users)
  tpo_department: Joi.when('role', {
    is: 'tpo_admin',
    then: Joi.string().optional(),
    otherwise: Joi.forbidden()
  }),
  tpo_designation: Joi.when('role', {
    is: 'tpo_admin',
    then: Joi.string().optional(),
    otherwise: Joi.forbidden()
  })
});

// Profile update schema
const profileUpdateSchema = Joi.object({
  first_name: Joi.string().min(1).max(50).optional(),
  last_name: Joi.string().min(1).max(50).optional(),
  phone: Joi.string().pattern(/^\+?[\d\s\-\(\)]+$/).optional(),
  date_of_birth: Joi.date().max('now').optional(),
  profile_picture_url: Joi.string().uri().optional(),
  
  // Academic fields (for students)
  department: Joi.when('$role', {
    is: 'student',
    then: Joi.string().optional(),
    otherwise: Joi.forbidden()
  }),
  cgpa: Joi.when('$role', {
    is: 'student',
    then: Joi.number().min(0).max(10).precision(2).optional(),
    otherwise: Joi.forbidden()
  }),
  current_semester: Joi.when('$role', {
    is: 'student',
    then: Joi.number().integer().min(1).max(8).optional(),
    otherwise: Joi.forbidden()
  }),
  graduation_year: Joi.when('$role', {
    is: 'student',
    then: Joi.number().integer().min(new Date().getFullYear() - 1).max(new Date().getFullYear() + 5).optional(),
    otherwise: Joi.forbidden()
  }),
  backlogs: Joi.when('$role', {
    is: 'student',
    then: Joi.number().integer().min(0).optional(),
    otherwise: Joi.forbidden()
  }),
  
  // Company fields (for company users)
  company_name: Joi.when('$role', {
    is: 'company',
    then: Joi.string().optional(),
    otherwise: Joi.forbidden()
  }),
  company_website: Joi.when('$role', {
    is: 'company',
    then: Joi.string().uri().optional(),
    otherwise: Joi.forbidden()
  }),
  designation: Joi.when('$role', {
    is: 'company',
    then: Joi.string().optional(),
    otherwise: Joi.forbidden()
  }),
  
  // TPO fields (for admin users)
  tpo_department: Joi.when('$role', {
    is: 'tpo_admin',
    then: Joi.string().optional(),
    otherwise: Joi.forbidden()
  }),
  tpo_designation: Joi.when('$role', {
    is: 'tpo_admin',
    then: Joi.string().optional(),
    otherwise: Joi.forbidden()
  })
});

// User login schema
const userLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

// User ID parameter schema
const userIdSchema = Joi.object({
  id: Joi.string().uuid().required()
});

// Role update schema (for TPO Admin)
const roleUpdateSchema = Joi.object({
  role: Joi.string().valid('student', 'tpo_admin', 'company').required()
});

module.exports = {
  userRegistrationSchema,
  profileUpdateSchema,
  userLoginSchema,
  userIdSchema,
  roleUpdateSchema
}; 