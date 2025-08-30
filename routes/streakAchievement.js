const express = require('express');
const router = express.Router();

// Import controllers
const {
  logActivity,
  getAdvancedStreakData,
  getUserGoals,
  createUserGoal,
  updateGoalProgress,
  getUserBadges,
  getBadgeProgress,
  getActivityHistory
} = require('../controllers/streakAchievementController');

// Import middleware
const { authenticateUser } = require('../middleware/auth');
const { requireAuthenticated } = require('../middleware/authorization');
const { validateBody, validateParams } = require('../middleware/validation');

// Import validation schemas
const Joi = require('joi');

// Validation schemas
const activitySchema = Joi.object({
  activity_type: Joi.string().valid('login', 'test_completed', 'application_submitted', 'resume_updated', 'goal_achieved').required(),
  points: Joi.number().integer().min(0).default(0),
  metadata: Joi.object().default({})
});

const goalSchema = Joi.object({
  goal_type: Joi.string().required(),
  goal_name: Joi.string().required(),
  target_value: Joi.number().integer().positive().required(),
  goal_period: Joi.string().valid('daily', 'weekly', 'monthly', 'continuous').required(),
  end_date: Joi.date().optional()
});

const goalProgressSchema = Joi.object({
  current_value: Joi.number().integer().min(0).required()
});

const idSchema = Joi.object({
  id: Joi.string().uuid().required()
});

const badgeIdSchema = Joi.object({
  badgeId: Joi.string().uuid().required()
});

/**
 * @route   POST /api/streak/activity
 * @desc    Log user activity and update streak data
 * @access  Private (All authenticated users)
 */
router.post('/activity', 
  authenticateUser, 
  requireAuthenticated, 
  validateBody(activitySchema), 
  logActivity
);

/**
 * @route   GET /api/streak/data
 * @desc    Get advanced streak data for authenticated user
 * @access  Private (All authenticated users)
 */
router.get('/data', 
  authenticateUser, 
  requireAuthenticated, 
  getAdvancedStreakData
);

/**
 * @route   GET /api/streak/goals
 * @desc    Get user goals
 * @access  Private (All authenticated users)
 */
router.get('/goals', 
  authenticateUser, 
  requireAuthenticated, 
  getUserGoals
);

/**
 * @route   POST /api/streak/goals
 * @desc    Create a new user goal
 * @access  Private (All authenticated users)
 */
router.post('/goals', 
  authenticateUser, 
  requireAuthenticated, 
  validateBody(goalSchema), 
  createUserGoal
);

/**
 * @route   PUT /api/streak/goals/:id/progress
 * @desc    Update user goal progress
 * @access  Private (All authenticated users)
 */
router.put('/goals/:id/progress', 
  authenticateUser, 
  requireAuthenticated, 
  validateParams(idSchema), 
  validateBody(goalProgressSchema), 
  updateGoalProgress
);

/**
 * @route   GET /api/streak/badges
 * @desc    Get user badges and achievements
 * @access  Private (All authenticated users)
 */
router.get('/badges', 
  authenticateUser, 
  requireAuthenticated, 
  getUserBadges
);

/**
 * @route   GET /api/streak/badges/:badgeId/progress
 * @desc    Get badge progress for a specific badge
 * @access  Private (All authenticated users)
 */
router.get('/badges/:badgeId/progress', 
  authenticateUser, 
  requireAuthenticated, 
  validateParams(badgeIdSchema), 
  getBadgeProgress
);

/**
 * @route   GET /api/streak/activities
 * @desc    Get user activity history
 * @access  Private (All authenticated users)
 */
router.get('/activities', 
  authenticateUser, 
  requireAuthenticated, 
  getActivityHistory
);

module.exports = router; 