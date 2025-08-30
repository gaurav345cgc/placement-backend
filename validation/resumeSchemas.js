const Joi = require('joi');

// Resume template types
const resumeTemplateTypes = ['modern', 'classic', 'minimal', 'professional'];

// Resume creation schema
const createResumeSchema = Joi.object({
  version: Joi.string().required().min(1).max(50),
  template_type: Joi.string().valid(...resumeTemplateTypes).required(),
  title: Joi.string().required().min(1).max(200),
  content: Joi.object().default({}),
  is_active: Joi.boolean().default(true)
});

// Resume update schema
const updateResumeSchema = Joi.object({
  version: Joi.string().min(1).max(50),
  template_type: Joi.string().valid(...resumeTemplateTypes),
  title: Joi.string().min(1).max(200),
  content: Joi.object(),
  is_active: Joi.boolean()
});

// Academic entry schema
const academicEntrySchema = Joi.object({
  degree: Joi.string().required().min(1).max(200),
  institution: Joi.string().required().min(1).max(200),
  field_of_study: Joi.string().max(200),
  start_date: Joi.date().iso(),
  end_date: Joi.date().iso().min(Joi.ref('start_date')),
  gpa: Joi.number().min(0).max(10).precision(2),
  achievements: Joi.array().items(Joi.string().max(500)),
  description: Joi.string().max(1000),
  order_index: Joi.number().integer().min(0).default(0)
});

// Skill schema
const skillSchema = Joi.object({
  name: Joi.string().required().min(1).max(100),
  category: Joi.string().required().min(1).max(50),
  proficiency_level: Joi.number().integer().min(1).max(5).required(),
  years_of_experience: Joi.number().integer().min(0).max(50),
  description: Joi.string().max(500),
  order_index: Joi.number().integer().min(0).default(0)
});

// Project schema
const projectSchema = Joi.object({
  title: Joi.string().required().min(1).max(200),
  description: Joi.string().required().min(1).max(1000),
  technologies: Joi.array().items(Joi.string().max(100)),
  github_url: Joi.string().uri().allow(''),
  live_url: Joi.string().uri().allow(''),
  start_date: Joi.date().iso(),
  end_date: Joi.date().iso().min(Joi.ref('start_date')),
  highlights: Joi.array().items(Joi.string().max(500)),
  order_index: Joi.number().integer().min(0).default(0)
});

// Resume ID parameter schema
const resumeIdSchema = Joi.object({
  id: Joi.string().uuid().required()
});

// Academic entry ID parameter schema
const academicEntryIdSchema = Joi.object({
  id: Joi.string().uuid().required()
});

// Skill ID parameter schema
const skillIdSchema = Joi.object({
  id: Joi.string().uuid().required()
});

// Project ID parameter schema
const projectIdSchema = Joi.object({
  id: Joi.string().uuid().required()
});

// Resume with related data schema
const resumeWithRelatedDataSchema = Joi.object({
  resume: createResumeSchema,
  academic_entries: Joi.array().items(academicEntrySchema),
  skills: Joi.array().items(skillSchema),
  projects: Joi.array().items(projectSchema)
});

module.exports = {
  createResumeSchema,
  updateResumeSchema,
  academicEntrySchema,
  skillSchema,
  projectSchema,
  resumeIdSchema,
  academicEntryIdSchema,
  skillIdSchema,
  projectIdSchema,
  resumeWithRelatedDataSchema,
  resumeTemplateTypes
}; 