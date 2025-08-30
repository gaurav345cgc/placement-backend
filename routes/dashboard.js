const express = require('express');
const router = express.Router();

// Import controllers
const {
  getDashboardStats,
  getStreakData
} = require('../controllers/dashboardController');

// Import middleware
const { authenticateUser } = require('../middleware/auth');
const { requireAuthenticated } = require('../middleware/authorization');

/**
 * @route   GET /api/dashboard/stats
 * @desc    Get dashboard statistics for authenticated user
 * @access  Private (All authenticated users)
 */
router.get('/stats', 
  authenticateUser, 
  requireAuthenticated, 
  getDashboardStats
);

/**
 * @route   GET /api/dashboard/streak
 * @desc    Get streak data for authenticated user
 * @access  Private (All authenticated users)
 */
router.get('/streak', 
  authenticateUser, 
  requireAuthenticated, 
  getStreakData
);

module.exports = router; 