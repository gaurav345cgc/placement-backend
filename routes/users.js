const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateUser, requireTPOAdmin, requireOwnershipOrAdmin } = require('../middleware/auth');
const { validateBody, validateParams } = require('../middleware/validation');
const { profileUpdateSchema, userIdSchema, roleUpdateSchema } = require('../validation/schemas');

// All routes require authentication
router.use(authenticateUser);

// GET /api/users/me - Get current user profile
router.get('/me', userController.getMyProfile);

// PUT /api/users/me - Update current user profile
router.put('/me',
  validateBody(profileUpdateSchema),
  userController.updateMyProfile
);

// TPO Admin only routes
// GET /api/users - Get all users (with pagination and filters)
router.get('/',
  requireTPOAdmin,
  userController.getAllUsers
);

// GET /api/users/:id - Get user by ID
router.get('/:id',
  validateParams(userIdSchema),
  requireOwnershipOrAdmin,
  userController.getUserById
);

// PUT /api/users/:id/role - Update user role
router.put('/:id/role',
  validateParams(userIdSchema),
  validateBody(roleUpdateSchema),
  requireTPOAdmin,
  userController.updateUserRole
);

// PUT /api/users/:id/deactivate - Deactivate user
router.put('/:id/deactivate',
  validateParams(userIdSchema),
  requireTPOAdmin,
  userController.deactivateUser
);

// PUT /api/users/:id/reactivate - Reactivate user
router.put('/:id/reactivate',
  validateParams(userIdSchema),
  requireTPOAdmin,
  userController.reactivateUser
);

module.exports = router; 