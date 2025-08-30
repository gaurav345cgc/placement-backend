const { supabaseAdmin } = require('../config/supabase');
const { logger } = require('../utils/logger');

/**
 * Mock Tests Controller
 * Handles all mock test operations including test management, attempts, and results
 */

// =====================================================
// TEST CATEGORIES & TYPES
// =====================================================

/**
 * Get all test categories
 */
const getTestCategories = async (req, res) => {
  try {
    const { data: categories, error } = await supabaseAdmin
      .from('test_categories')
      .select('*')
      .eq('is_active', true)
      .order('name');

    if (error) {
      logger.error('Error fetching test categories:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch test categories',
        error: error.message
      });
    }

    logger.info('Test categories fetched successfully', {
      count: categories?.length || 0
    });

    res.json({
      success: true,
      data: categories || []
    });

  } catch (error) {
    logger.error('Error in getTestCategories:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get test types by category
 */
const getTestTypesByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { difficulty_level, limit = 50, offset = 0 } = req.query;

    let query = supabaseAdmin
      .from('test_types')
      .select(`
        *,
        test_categories (
          id,
          name,
          description,
          icon,
          color
        )
      `)
      .eq('category_id', categoryId)
      .eq('is_active', true)
      .order('name');

    if (difficulty_level) {
      query = query.eq('difficulty_level', difficulty_level);
    }

    query = query.range(offset, offset + limit - 1);

    const { data: testTypes, error, count } = await query;

    if (error) {
      logger.error('Error fetching test types:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch test types',
        error: error.message
      });
    }

    logger.info('Test types fetched successfully', {
      categoryId,
      count: testTypes?.length || 0
    });

    res.json({
      success: true,
      data: {
        test_types: testTypes || [],
        total: count || 0,
        pagination: {
          limit: parseInt(limit),
          offset: parseInt(offset),
          has_more: testTypes?.length === parseInt(limit)
        }
      }
    });

  } catch (error) {
    logger.error('Error in getTestTypesByCategory:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// =====================================================
// MOCK TESTS
// =====================================================

/**
 * Get all mock tests with filters
 */
const getMockTests = async (req, res) => {
  try {
    const { 
      test_type_id, 
      difficulty_level, 
      is_active = true,
      limit = 50, 
      offset = 0 
    } = req.query;

    let query = supabaseAdmin
      .from('mock_tests')
      .select(`
        *,
        test_types (
          id,
          name,
          description,
          difficulty_level,
          test_categories (
            id,
            name,
            description,
            icon,
            color
          )
        )
      `)
      .eq('is_active', is_active)
      .order('created_at', { ascending: false });

    if (test_type_id) {
      query = query.eq('test_type_id', test_type_id);
    }
    if (difficulty_level) {
      query = query.eq('difficulty_level', difficulty_level);
    }

    query = query.range(offset, offset + limit - 1);

    const { data: tests, error, count } = await query;

    if (error) {
      logger.error('Error fetching mock tests:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch mock tests',
        error: error.message
      });
    }

    logger.info('Mock tests fetched successfully', {
      count: tests?.length || 0,
      filters: { test_type_id, difficulty_level, is_active }
    });

    res.json({
      success: true,
      data: {
        tests: tests || [],
        total: count || 0,
        pagination: {
          limit: parseInt(limit),
          offset: parseInt(offset),
          has_more: tests?.length === parseInt(limit)
        }
      }
    });

  } catch (error) {
    logger.error('Error in getMockTests:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get mock test by ID
 */
const getMockTestById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: test, error } = await supabaseAdmin
      .from('mock_tests')
      .select(`
        *,
        test_types (
          id,
          name,
          description,
          difficulty_level,
          test_categories (
            id,
            name,
            description,
            icon,
            color
          )
        )
      `)
      .eq('id', id)
      .eq('is_active', true)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({
          success: false,
          message: 'Mock test not found'
        });
      }
      logger.error('Error fetching mock test:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch mock test',
        error: error.message
      });
    }

    logger.info('Mock test fetched successfully', { testId: id });

    res.json({
      success: true,
      data: test
    });

  } catch (error) {
    logger.error('Error in getMockTestById:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Create a new mock test
 */
const createMockTest = async (req, res) => {
  try {
    const userId = req.user.id;
    const testData = {
      ...req.body,
      created_by: userId
    };

    // Validate required fields
    if (!testData.test_type_id || !testData.title || !testData.duration_minutes || !testData.total_questions) {
      return res.status(400).json({
        success: false,
        message: 'test_type_id, title, duration_minutes, and total_questions are required'
      });
    }

    const { data: test, error } = await supabaseAdmin
      .from('mock_tests')
      .insert([testData])
      .select()
      .single();

    if (error) {
      logger.error('Error creating mock test:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to create mock test',
        error: error.message
      });
    }

    logger.info('Mock test created successfully', {
      userId,
      testId: test.id,
      testType: test.test_type_id
    });

    res.status(201).json({
      success: true,
      message: 'Mock test created successfully',
      data: test
    });

  } catch (error) {
    logger.error('Error in createMockTest:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// =====================================================
// TEST ATTEMPTS
// =====================================================

/**
 * Start a test attempt
 */
const startTestAttempt = async (req, res) => {
  try {
    const userId = req.user.id;
    const { test_id } = req.body;

    if (!test_id) {
      return res.status(400).json({
        success: false,
        message: 'test_id is required'
      });
    }

    // Get test details
    const { data: test, error: testError } = await supabaseAdmin
      .from('mock_tests')
      .select('*')
      .eq('id', test_id)
      .eq('is_active', true)
      .single();

    if (testError || !test) {
      return res.status(404).json({
        success: false,
        message: 'Test not found or inactive'
      });
    }

    // Check if user has remaining attempts
    const { data: existingAttempts, error: attemptsError } = await supabaseAdmin
      .from('test_attempts')
      .select('attempt_number')
      .eq('user_id', userId)
      .eq('test_id', test_id)
      .order('attempt_number', { ascending: false })
      .limit(1);

    if (attemptsError) {
      logger.error('Error checking existing attempts:', attemptsError);
      return res.status(500).json({
        success: false,
        message: 'Failed to check existing attempts',
        error: attemptsError.message
      });
    }

    const nextAttemptNumber = existingAttempts?.length > 0 ? existingAttempts[0].attempt_number + 1 : 1;

    if (nextAttemptNumber > test.max_attempts) {
      return res.status(400).json({
        success: false,
        message: `Maximum attempts (${test.max_attempts}) reached for this test`
      });
    }

    // Create test attempt
    const attemptData = {
      user_id: userId,
      test_id: test_id,
      attempt_number: nextAttemptNumber,
      status: 'in_progress',
      ip_address: req.ip,
      user_agent: req.get('User-Agent')
    };

    const { data: attempt, error } = await supabaseAdmin
      .from('test_attempts')
      .insert([attemptData])
      .select()
      .single();

    if (error) {
      logger.error('Error creating test attempt:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to start test attempt',
        error: error.message
      });
    }

    logger.info('Test attempt started successfully', {
      userId,
      testId: test_id,
      attemptId: attempt.id,
      attemptNumber: nextAttemptNumber
    });

    res.status(201).json({
      success: true,
      message: 'Test attempt started successfully',
      data: {
        attempt: attempt,
        test: {
          id: test.id,
          title: test.title,
          duration_minutes: test.duration_minutes,
          total_questions: test.total_questions,
          instructions: test.instructions,
          is_timed: test.is_timed
        }
      }
    });

  } catch (error) {
    logger.error('Error in startTestAttempt:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Submit test attempt
 */
const submitTestAttempt = async (req, res) => {
  try {
    const userId = req.user.id;
    const { attempt_id, responses } = req.body;

    if (!attempt_id || !responses) {
      return res.status(400).json({
        success: false,
        message: 'attempt_id and responses are required'
      });
    }

    // Get attempt details
    const { data: attempt, error: attemptError } = await supabaseAdmin
      .from('test_attempts')
      .select('*')
      .eq('id', attempt_id)
      .eq('user_id', userId)
      .eq('status', 'in_progress')
      .single();

    if (attemptError || !attempt) {
      return res.status(404).json({
        success: false,
        message: 'Test attempt not found or already completed'
      });
    }

    // Get test details
    const { data: test, error: testError } = await supabaseAdmin
      .from('mock_tests')
      .select('*')
      .eq('id', attempt.test_id)
      .single();

    if (testError || !test) {
      return res.status(404).json({
        success: false,
        message: 'Test not found'
      });
    }

    // Calculate end time and time taken
    const endTime = new Date();
    const timeTakenMinutes = Math.round((endTime - new Date(attempt.start_time)) / (1000 * 60));

    // Process responses and calculate score
    let totalScore = 0;
    let correctAnswers = 0;
    const processedResponses = [];

    for (const response of responses) {
      const { question_id, selected_options, text_response } = response;

      // Get question details
      const { data: question, error: questionError } = await supabaseAdmin
        .from('test_questions')
        .select('*, question_options(*)')
        .eq('id', question_id)
        .eq('is_active', true)
        .single();

      if (questionError || !question) {
        continue;
      }

      // Check if answer is correct
      let isCorrect = false;
      let pointsEarned = 0;

      if (question.question_type === 'multiple_choice' || question.question_type === 'single_choice') {
        const correctOptions = question.question_options
          .filter(option => option.is_correct)
          .map(option => option.id);
        
        isCorrect = selected_options && 
          selected_options.length === correctOptions.length &&
          selected_options.every(optionId => correctOptions.includes(optionId));
      } else if (question.question_type === 'true_false') {
        // For true/false, selected_options should contain the boolean value
        isCorrect = selected_options && selected_options.length === 1;
      }

      if (isCorrect) {
        pointsEarned = question.points;
        totalScore += question.points;
        correctAnswers++;
      }

      processedResponses.push({
        attempt_id: attempt_id,
        question_id: question_id,
        selected_options: selected_options || [],
        text_response: text_response,
        is_correct: isCorrect,
        points_earned: pointsEarned,
        time_taken_seconds: response.time_taken_seconds || 0
      });
    }

    // Calculate percentage score
    const percentageScore = test.total_questions > 0 ? (correctAnswers / test.total_questions) * 100 : 0;
    const passed = percentageScore >= test.passing_score;

    // Update attempt with results
    const { data: updatedAttempt, error: updateError } = await supabaseAdmin
      .from('test_attempts')
      .update({
        end_time: endTime.toISOString(),
        time_taken_minutes: timeTakenMinutes,
        score: totalScore,
        percentage_score: percentageScore,
        passed: passed,
        status: 'completed'
      })
      .eq('id', attempt_id)
      .select()
      .single();

    if (updateError) {
      logger.error('Error updating test attempt:', updateError);
      return res.status(500).json({
        success: false,
        message: 'Failed to update test attempt',
        error: updateError.message
      });
    }

    // Insert question responses
    if (processedResponses.length > 0) {
      const { error: responsesError } = await supabaseAdmin
        .from('question_responses')
        .insert(processedResponses);

      if (responsesError) {
        logger.error('Error inserting question responses:', responsesError);
        // Don't fail the request, just log the error
      }
    }

    logger.info('Test attempt submitted successfully', {
      userId,
      attemptId: attempt_id,
      score: totalScore,
      percentageScore: percentageScore,
      passed: passed
    });

    res.json({
      success: true,
      message: 'Test submitted successfully',
      data: {
        attempt: updatedAttempt,
        results: {
          total_score: totalScore,
          percentage_score: percentageScore,
          correct_answers: correctAnswers,
          total_questions: test.total_questions,
          passed: passed,
          time_taken_minutes: timeTakenMinutes
        }
      }
    });

  } catch (error) {
    logger.error('Error in submitTestAttempt:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get user's test attempts
 */
const getUserTestAttempts = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      test_id, 
      status, 
      limit = 50, 
      offset = 0 
    } = req.query;

    let query = supabaseAdmin
      .from('test_attempts')
      .select(`
        *,
        mock_tests (
          id,
          title,
          description,
          difficulty_level,
          test_types (
            id,
            name,
            test_categories (
              id,
              name
            )
          )
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (test_id) {
      query = query.eq('test_id', test_id);
    }
    if (status) {
      query = query.eq('status', status);
    }

    query = query.range(offset, offset + limit - 1);

    const { data: attempts, error, count } = await query;

    if (error) {
      logger.error('Error fetching user test attempts:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch test attempts',
        error: error.message
      });
    }

    logger.info('User test attempts fetched successfully', {
      userId,
      count: attempts?.length || 0
    });

    res.json({
      success: true,
      data: {
        attempts: attempts || [],
        total: count || 0,
        pagination: {
          limit: parseInt(limit),
          offset: parseInt(offset),
          has_more: attempts?.length === parseInt(limit)
        }
      }
    });

  } catch (error) {
    logger.error('Error in getUserTestAttempts:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// =====================================================
// PERFORMANCE ANALYTICS
// =====================================================

/**
 * Get user performance summary
 */
const getUserPerformanceSummary = async (req, res) => {
  try {
    const userId = req.user.id;
    const { test_type_id } = req.query;

    let query = supabaseAdmin
      .from('user_performance_summary')
      .select(`
        *,
        test_types (
          id,
          name,
          description,
          difficulty_level,
          test_categories (
            id,
            name,
            description,
            icon,
            color
          )
        )
      `)
      .eq('user_id', userId);

    if (test_type_id) {
      query = query.eq('test_type_id', test_type_id);
    }

    const { data: performance, error } = await query;

    if (error) {
      logger.error('Error fetching user performance summary:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch performance summary',
        error: error.message
      });
    }

    logger.info('User performance summary fetched successfully', {
      userId,
      count: performance?.length || 0
    });

    res.json({
      success: true,
      data: performance || []
    });

  } catch (error) {
    logger.error('Error in getUserPerformanceSummary:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get performance trends
 */
const getPerformanceTrends = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      test_type_id, 
      period_type = 'monthly',
      limit = 12 
    } = req.query;

    let query = supabaseAdmin
      .from('performance_trends')
      .select('*')
      .eq('user_id', userId)
      .eq('period_type', period_type)
      .order('period_start', { ascending: false })
      .limit(limit);

    if (test_type_id) {
      query = query.eq('test_type_id', test_type_id);
    }

    const { data: trends, error } = await query;

    if (error) {
      logger.error('Error fetching performance trends:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch performance trends',
        error: error.message
      });
    }

    logger.info('Performance trends fetched successfully', {
      userId,
      periodType: period_type,
      count: trends?.length || 0
    });

    res.json({
      success: true,
      data: trends || []
    });

  } catch (error) {
    logger.error('Error in getPerformanceTrends:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  // Test Categories & Types
  getTestCategories,
  getTestTypesByCategory,
  
  // Mock Tests
  getMockTests,
  getMockTestById,
  createMockTest,
  
  // Test Attempts
  startTestAttempt,
  submitTestAttempt,
  getUserTestAttempts,
  
  // Performance Analytics
  getUserPerformanceSummary,
  getPerformanceTrends
}; 