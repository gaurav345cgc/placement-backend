const express = require('express');
const router = express.Router();

// Import controllers
const {
  getTestCategories,
  getTestTypesByCategory,
  getMockTests,
  getMockTestById,
  createMockTest,
  startTestAttempt,
  submitTestAttempt,
  getUserTestAttempts,
  getUserPerformanceSummary,
  getPerformanceTrends
} = require('../controllers/mockTestController');

const {
  getAIRecommendations,
  saveRecommendationFeedback,
  createLearningPath,
  getUserLearningPaths,
  updateLearningPathStep,
  getLeaderboard,
  getUserLeaderboardPosition
} = require('../controllers/recommendationsController');

// Import middleware
const { authenticateUser } = require('../middleware/auth');
const { requireAuthenticated } = require('../middleware/authorization');
const { validateBody, validateParams } = require('../middleware/validation');

// Import validation schemas
const Joi = require('joi');

// Validation schemas
const createMockTestSchema = Joi.object({
  test_type_id: Joi.string().uuid().required(),
  title: Joi.string().max(255).required(),
  description: Joi.string().optional(),
  instructions: Joi.string().optional(),
  difficulty_level: Joi.string().valid('beginner', 'intermediate', 'advanced', 'expert').default('intermediate'),
  duration_minutes: Joi.number().integer().min(1).max(480).required(), // Max 8 hours
  total_questions: Joi.number().integer().min(1).max(200).required(),
  passing_score: Joi.number().integer().min(0).max(100).default(60),
  max_attempts: Joi.number().integer().min(1).max(10).default(3),
  is_timed: Joi.boolean().default(true),
  is_randomized: Joi.boolean().default(true)
});

const startTestAttemptSchema = Joi.object({
  test_id: Joi.string().uuid().required()
});

const submitTestAttemptSchema = Joi.object({
  attempt_id: Joi.string().uuid().required(),
  responses: Joi.array().items(
    Joi.object({
      question_id: Joi.string().uuid().required(),
      selected_options: Joi.array().items(Joi.string().uuid()).optional(),
      text_response: Joi.string().optional(),
      time_taken_seconds: Joi.number().integer().min(0).optional()
    })
  ).min(1).required()
});

const createLearningPathSchema = Joi.object({
  path_name: Joi.string().max(255).required(),
  description: Joi.string().optional(),
  target_role: Joi.string().max(100).optional(),
  difficulty_level: Joi.string().valid('beginner', 'intermediate', 'advanced', 'expert').default('intermediate'),
  estimated_duration_days: Joi.number().integer().min(1).max(365).optional(),
  steps: Joi.array().items(
    Joi.object({
      test_type_id: Joi.string().uuid().required(),
      test_id: Joi.string().uuid().optional(),
      step_type: Joi.string().valid('test', 'practice', 'review', 'assessment').default('test')
    })
  ).min(1).max(50).required()
});

const saveRecommendationFeedbackSchema = Joi.object({
  recommendation_id: Joi.string().uuid().optional(),
  feedback: Joi.string().valid('accepted', 'rejected', 'completed', 'ignored').required(),
  test_type_id: Joi.string().uuid().optional(),
  test_id: Joi.string().uuid().optional()
});

const updateLearningPathStepSchema = Joi.object({
  is_completed: Joi.boolean().required()
});

const idSchema = Joi.object({
  id: Joi.string().uuid().required()
});

const categoryIdSchema = Joi.object({
  categoryId: Joi.string().uuid().required()
});

const stepIdSchema = Joi.object({
  step_id: Joi.string().uuid().required()
});

// =====================================================
// TEST CATEGORIES & TYPES
// =====================================================

/**
 * @route   GET /api/mock-tests/categories
 * @desc    Get all test categories
 * @access  Public
 */
router.get('/categories', getTestCategories);

/**
 * @route   GET /api/mock-tests/categories/:categoryId/types
 * @desc    Get test types by category
 * @access  Public
 */
router.get('/categories/:categoryId/types', 
  validateParams(categoryIdSchema),
  getTestTypesByCategory
);

// =====================================================
// MOCK TESTS
// =====================================================

/**
 * @route   GET /api/mock-tests
 * @desc    Get all mock tests with filters
 * @access  Public
 */
router.get('/', getMockTests);

/**
 * @route   GET /api/mock-tests/:id
 * @desc    Get mock test by ID
 * @access  Public
 */
router.get('/:id', 
  validateParams(idSchema),
  getMockTestById
);

/**
 * @route   POST /api/mock-tests
 * @desc    Create a new mock test
 * @access  Private (TPO Admin only)
 */
router.post('/', 
  authenticateUser, 
  requireAuthenticated, 
  validateBody(createMockTestSchema),
  createMockTest
);

// =====================================================
// TEST ATTEMPTS
// =====================================================

/**
 * @route   POST /api/mock-tests/attempts/start
 * @desc    Start a test attempt
 * @access  Private (All authenticated users)
 */
router.post('/attempts/start', 
  authenticateUser, 
  requireAuthenticated, 
  validateBody(startTestAttemptSchema),
  startTestAttempt
);

/**
 * @route   POST /api/mock-tests/attempts/submit
 * @desc    Submit test attempt
 * @access  Private (All authenticated users)
 */
router.post('/attempts/submit', 
  authenticateUser, 
  requireAuthenticated, 
  validateBody(submitTestAttemptSchema),
  submitTestAttempt
);

/**
 * @route   GET /api/mock-tests/attempts
 * @desc    Get user's test attempts
 * @access  Private (All authenticated users)
 */
router.get('/attempts', 
  authenticateUser, 
  requireAuthenticated, 
  getUserTestAttempts
);

// =====================================================
// PERFORMANCE ANALYTICS
// =====================================================

/**
 * @route   GET /api/mock-tests/performance/summary
 * @desc    Get user performance summary
 * @access  Private (All authenticated users)
 */
router.get('/performance/summary', 
  authenticateUser, 
  requireAuthenticated, 
  getUserPerformanceSummary
);

/**
 * @route   GET /api/mock-tests/performance/trends
 * @desc    Get performance trends
 * @access  Private (All authenticated users)
 */
router.get('/performance/trends', 
  authenticateUser, 
  requireAuthenticated, 
  getPerformanceTrends
);

// =====================================================
// AI RECOMMENDATIONS
// =====================================================

/**
 * @route   GET /api/mock-tests/recommendations
 * @desc    Get AI recommendations for user
 * @access  Private (All authenticated users)
 */
router.get('/recommendations', 
  authenticateUser, 
  requireAuthenticated, 
  getAIRecommendations
);

/**
 * @route   POST /api/mock-tests/recommendations/feedback
 * @desc    Save user feedback on recommendations
 * @access  Private (All authenticated users)
 */
router.post('/recommendations/feedback', 
  authenticateUser, 
  requireAuthenticated, 
  validateBody(saveRecommendationFeedbackSchema),
  saveRecommendationFeedback
);

// =====================================================
// LEARNING PATHS
// =====================================================

/**
 * @route   POST /api/mock-tests/learning-paths
 * @desc    Create a personalized learning path
 * @access  Private (All authenticated users)
 */
router.post('/learning-paths', 
  authenticateUser, 
  requireAuthenticated, 
  validateBody(createLearningPathSchema),
  createLearningPath
);

/**
 * @route   GET /api/mock-tests/learning-paths
 * @desc    Get user's learning paths
 * @access  Private (All authenticated users)
 */
router.get('/learning-paths', 
  authenticateUser, 
  requireAuthenticated, 
  getUserLearningPaths
);

/**
 * @route   PUT /api/mock-tests/learning-paths/steps/:step_id
 * @desc    Update learning path step completion
 * @access  Private (All authenticated users)
 */
router.put('/learning-paths/steps/:step_id', 
  authenticateUser, 
  requireAuthenticated, 
  validateParams(stepIdSchema),
  validateBody(updateLearningPathStepSchema),
  updateLearningPathStep
);

// =====================================================
// LEADERBOARDS
// =====================================================

/**
 * @route   GET /api/mock-tests/leaderboard
 * @desc    Get leaderboard for a specific test type and period
 * @access  Public
 */
router.get('/leaderboard', getLeaderboard);

/**
 * @route   GET /api/mock-tests/leaderboard/position
 * @desc    Get user's leaderboard position
 * @access  Private (All authenticated users)
 */
router.get('/leaderboard/position', 
  authenticateUser, 
  requireAuthenticated, 
  getUserLeaderboardPosition
);

module.exports = router; 