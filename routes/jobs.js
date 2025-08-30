const express = require('express');
const router = express.Router();

// Import controllers
const {
  getAllJobs,
  getJobById,
  createJob,
  updateJob,
  updateJobStatus,
  deleteJob,
  getJobStats
} = require('../controllers/jobController');

// Import middleware
const { authenticateUser } = require('../middleware/auth');
const { requireCompany, requireTPOAdmin, requireAuthenticated } = require('../middleware/authorization');
const { validateBody, validateParams } = require('../middleware/validation');

// Import validation schemas
const {
  createJobSchema,
  updateJobSchema,
  updateJobStatusSchema,
  idSchema
} = require('../validation/jobSchemas');

/**
 * @route   GET /api/jobs
 * @desc    Get all jobs with filters
 * @access  Private (All authenticated users)
 */
router.get('/', 
  authenticateUser, 
  requireAuthenticated, 
  getAllJobs
);

/**
 * @route   GET /api/jobs/stats
 * @desc    Get job statistics
 * @access  Private (TPO Admin only)
 */
router.get('/stats', 
  authenticateUser, 
  requireTPOAdmin, 
  getJobStats
);

/**
 * @route   GET /api/jobs/:id
 * @desc    Get job by ID
 * @access  Private (All authenticated users)
 */
router.get('/:id', 
  authenticateUser, 
  requireAuthenticated, 
  validateParams(idSchema), 
  getJobById
);

/**
 * @route   POST /api/jobs
 * @desc    Create new job posting
 * @access  Private (Company only)
 */
router.post('/', 
  authenticateUser, 
  requireCompany, 
  validateBody(createJobSchema), 
  createJob
);

/**
 * @route   PUT /api/jobs/:id
 * @desc    Update job posting
 * @access  Private (Company owner or TPO Admin)
 */
router.put('/:id', 
  authenticateUser, 
  requireCompany, 
  validateParams(idSchema),
  validateBody(updateJobSchema), 
  updateJob
);

/**
 * @route   PUT /api/jobs/:id/status
 * @desc    Update job status (approve/reject)
 * @access  Private (TPO Admin only)
 */
router.put('/:id/status', 
  authenticateUser, 
  requireTPOAdmin, 
  validateParams(idSchema),
  validateBody(updateJobStatusSchema), 
  updateJobStatus
);

/**
 * @route   DELETE /api/jobs/:id
 * @desc    Delete job posting
 * @access  Private (Company owner or TPO Admin)
 */
router.delete('/:id', 
  authenticateUser, 
  requireCompany, 
  validateParams(idSchema), 
  deleteJob
);

module.exports = router; 