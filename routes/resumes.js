const express = require('express');
const router = express.Router();

// Import controllers
const {
  getAllResumes,
  getResumeById,
  createResume,
  updateResume,
  deleteResume,
  getResumeTemplates,
  duplicateResume
} = require('../controllers/resumeController');

// Import middleware
const { authenticateUser } = require('../middleware/auth');
const { validateBody, validateParams } = require('../middleware/validation');

// Import validation schemas
const {
  createResumeSchema,
  updateResumeSchema,
  resumeIdSchema
} = require('../validation/resumeSchemas');

/**
 * @route   GET /api/resumes
 * @desc    Get all resumes for authenticated user
 * @access  Private (Students only)
 */
router.get('/', authenticateUser, getAllResumes);

/**
 * @route   GET /api/resumes/templates
 * @desc    Get available resume templates
 * @access  Private
 */
router.get('/templates', authenticateUser, getResumeTemplates);

/**
 * @route   GET /api/resumes/:id
 * @desc    Get a specific resume by ID
 * @access  Private (Owner only)
 */
router.get('/:id', 
  authenticateUser, 
  validateParams(resumeIdSchema), 
  getResumeById
);

/**
 * @route   POST /api/resumes
 * @desc    Create a new resume
 * @access  Private (Students only)
 */
router.post('/', 
  authenticateUser, 
  validateBody(createResumeSchema), 
  createResume
);

/**
 * @route   PUT /api/resumes/:id
 * @desc    Update a resume
 * @access  Private (Owner only)
 */
router.put('/:id', 
  authenticateUser, 
  validateParams(resumeIdSchema),
  validateBody(updateResumeSchema), 
  updateResume
);

/**
 * @route   DELETE /api/resumes/:id
 * @desc    Delete a resume
 * @access  Private (Owner only)
 */
router.delete('/:id', 
  authenticateUser, 
  validateParams(resumeIdSchema), 
  deleteResume
);

/**
 * @route   POST /api/resumes/:id/duplicate
 * @desc    Duplicate a resume
 * @access  Private (Owner only)
 */
router.post('/:id/duplicate', 
  authenticateUser, 
  validateParams(resumeIdSchema), 
  duplicateResume
);

module.exports = router; 