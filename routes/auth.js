const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validateBody } = require('../middleware/validation');
const { authenticateUser } = require('../middleware/auth');
const { userRegistrationSchema, userLoginSchema } = require('../validation/schemas');

// POST /api/auth/signup - Register new user
router.post('/signup', 
  validateBody(userRegistrationSchema),
  authController.signup
);

// POST /api/auth/login - User login
router.post('/login',
  validateBody(userLoginSchema),
  authController.login
);

// POST /api/auth/logout - User logout (requires authentication)
router.post('/logout', 
  authenticateUser,
  authController.logout
);

// POST /api/auth/refresh - Refresh access token
router.post('/refresh', authController.refreshToken);

// GET /api/auth/me - Get current user (requires authentication)
router.get('/me', 
  authenticateUser,
  authController.getCurrentUser
);

module.exports = router; 