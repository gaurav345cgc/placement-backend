const express = require('express');
const router = express.Router();

// Import controllers
const {
  applyToJob,
  getUserApplications,
  getApplicationById,
  updateApplicationStatus,
  withdrawApplication,
  getApplicationStats
} = require('../controllers/applicationController');

// Import middleware
const { authenticateUser } = require('../middleware/auth');
const { requireStudent, requireCompany, requireTPOAdmin, requireAuthenticated } = require('../middleware/authorization');
const { validateBody, validateParams } = require('../middleware/validation');

// Import validation schemas
const {
  applicationSchema,
  updateApplicationStatusSchema,
  idSchema
} = require('../validation/applicationSchemas');

/**
 * @route   POST /api/applications
 * @desc    Apply to a job
 * @access  Private (Student only)
 */
router.post('/', 
  authenticateUser, 
  requireStudent, 
  validateBody(applicationSchema), 
  applyToJob
);

/**
 * @route   GET /api/applications
 * @desc    Get user's applications
 * @access  Private (Student/Company/TPO Admin)
 */
router.get('/', 
  authenticateUser, 
  requireAuthenticated, 
  getUserApplications
);

/**
 * @route   GET /api/applications/stats
 * @desc    Get application statistics
 * @access  Private (TPO Admin only)
 */
router.get('/stats', 
  authenticateUser, 
  requireTPOAdmin, 
  getApplicationStats
);

/**
 * @route   GET /api/applications/:id
 * @desc    Get application by ID
 * @access  Private (Student/Company/TPO Admin)
 */
router.get('/:id', 
  authenticateUser, 
  requireAuthenticated, 
  validateParams(idSchema), 
  getApplicationById
);

/**
 * @route   PUT /api/applications/:id/status
 * @desc    Update application status
 * @access  Private (Company/TPO Admin only)
 */
router.put('/:id/status', 
  authenticateUser, 
  requireCompany, 
  validateParams(idSchema), 
  validateBody(updateApplicationStatusSchema), 
  updateApplicationStatus
);

/**
 * @route   DELETE /api/applications/:id
 * @desc    Withdraw application
 * @access  Private (Student only)
 */
router.delete('/:id', 
  authenticateUser, 
  requireStudent, 
  validateParams(idSchema), 
  withdrawApplication
);

module.exports = router; 