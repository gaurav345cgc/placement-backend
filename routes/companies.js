const express = require('express');
const router = express.Router();

// Import controllers
const {
  getMyCompany,
  createCompany,
  updateCompany,
  getAllCompanies,
  getCompanyById,
  updateCompanyVerification
} = require('../controllers/companyController');

// Import middleware
const { authenticateUser } = require('../middleware/auth');
const { requireCompany, requireTPOAdmin, requireAuthenticated } = require('../middleware/authorization');
const { validateBody, validateParams } = require('../middleware/validation');

// Import validation schemas
const {
  createCompanySchema,
  updateCompanySchema,
  idSchema
} = require('../validation/jobSchemas');

/**
 * @route   GET /api/companies/me
 * @desc    Get current user's company profile
 * @access  Private (Company only)
 */
router.get('/me', 
  authenticateUser, 
  requireCompany, 
  getMyCompany
);

/**
 * @route   POST /api/companies
 * @desc    Create company profile
 * @access  Private (Company only)
 */
router.post('/', 
  authenticateUser, 
  requireCompany, 
  validateBody(createCompanySchema), 
  createCompany
);

/**
 * @route   PUT /api/companies/me
 * @desc    Update current user's company profile
 * @access  Private (Company only)
 */
router.put('/me', 
  authenticateUser, 
  requireCompany, 
  validateBody(updateCompanySchema), 
  updateCompany
);

/**
 * @route   GET /api/companies
 * @desc    Get all companies (with filters)
 * @access  Private (TPO Admin only)
 */
router.get('/', 
  authenticateUser, 
  requireTPOAdmin, 
  getAllCompanies
);

/**
 * @route   GET /api/companies/:id
 * @desc    Get company by ID
 * @access  Private (TPO Admin only)
 */
router.get('/:id', 
  authenticateUser, 
  requireTPOAdmin, 
  validateParams(idSchema), 
  getCompanyById
);

/**
 * @route   PUT /api/companies/:id/verify
 * @desc    Update company verification status
 * @access  Private (TPO Admin only)
 */
router.put('/:id/verify', 
  authenticateUser, 
  requireTPOAdmin, 
  validateParams(idSchema), 
  updateCompanyVerification
);

module.exports = router; 