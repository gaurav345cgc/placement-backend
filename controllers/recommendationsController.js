const { supabaseAdmin } = require('../config/supabase');
const { logger } = require('../utils/logger');

/**
 * AI Recommendations & Leaderboard Controller
 * Handles AI-powered recommendations, learning paths, and leaderboards
 */

// =====================================================
// AI RECOMMENDATIONS
// =====================================================

/**
 * Get AI recommendations for a user
 */
const getAIRecommendations = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 5, test_type_id } = req.query;

    // Get user's performance data for AI analysis
    const { data: userPerformance, error: performanceError } = await supabaseAdmin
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

    if (performanceError) {
      logger.error('Error fetching user performance for recommendations:', performanceError);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch user performance data',
        error: performanceError.message
      });
    }

    // Get user's recent test attempts for pattern analysis
    const { data: recentAttempts, error: attemptsError } = await supabaseAdmin
      .from('test_attempts')
      .select(`
        *,
        mock_tests (
          id,
          title,
          test_types (
            id,
            name,
            difficulty_level,
            test_categories (
              id,
              name
            )
          )
        )
      `)
      .eq('user_id', userId)
      .eq('status', 'completed')
      .order('end_time', { ascending: false })
      .limit(10);

    if (attemptsError) {
      logger.error('Error fetching recent attempts for recommendations:', attemptsError);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch recent attempts',
        error: attemptsError.message
      });
    }

    // AI Recommendation Logic
    const recommendations = await generateAIRecommendations(
      userId, 
      userPerformance, 
      recentAttempts, 
      limit, 
      test_type_id
    );

    logger.info('AI recommendations generated successfully', {
      userId,
      count: recommendations.length
    });

    res.json({
      success: true,
      data: {
        recommendations: recommendations,
        user_performance_summary: {
          total_tests_taken: recentAttempts?.length || 0,
          average_score: userPerformance?.length > 0 
            ? userPerformance.reduce((sum, p) => sum + p.average_score, 0) / userPerformance.length 
            : 0,
          strong_areas: getStrongAreas(userPerformance),
          weak_areas: getWeakAreas(userPerformance)
        }
      }
    });

  } catch (error) {
    logger.error('Error in getAIRecommendations:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Generate AI recommendations based on user performance
 */
const generateAIRecommendations = async (userId, userPerformance, recentAttempts, limit, testTypeId) => {
  try {
    // Get all available test types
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
      .eq('is_active', true);

    if (testTypeId) {
      query = query.eq('id', testTypeId);
    }

    const { data: allTestTypes, error } = await query;

    if (error || !allTestTypes) {
      return [];
    }

    // Filter out test types user has already taken
    const takenTestTypeIds = new Set(
      recentAttempts?.map(attempt => attempt.mock_tests?.test_types?.id).filter(Boolean) || []
    );

    const availableTestTypes = allTestTypes.filter(testType => !takenTestTypeIds.has(testType.id));

    // Calculate recommendation scores
    const recommendations = availableTestTypes.map(testType => {
      const score = calculateRecommendationScore(testType, userPerformance, recentAttempts);
      return {
        test_type_id: testType.id,
        test_type_name: testType.name,
        category_name: testType.test_categories?.name,
        difficulty_level: testType.difficulty_level,
        confidence_score: score.confidence,
        reasoning: score.reasoning,
        estimated_duration: testType.estimated_duration,
        total_questions: testType.total_questions,
        passing_score: testType.passing_score
      };
    });

    // Sort by confidence score and return top recommendations
    return recommendations
      .sort((a, b) => b.confidence_score - a.confidence_score)
      .slice(0, limit);

  } catch (error) {
    logger.error('Error generating AI recommendations:', error);
    return [];
  }
};

/**
 * Calculate recommendation score for a test type
 */
const calculateRecommendationScore = (testType, userPerformance, recentAttempts) => {
  let confidence = 0.5; // Base confidence
  let reasoning = [];

  // Factor 1: Difficulty progression
  const userAverageScore = userPerformance?.length > 0 
    ? userPerformance.reduce((sum, p) => sum + p.average_score, 0) / userPerformance.length 
    : 0;

  if (userAverageScore >= 80 && testType.difficulty_level === 'advanced') {
    confidence += 0.2;
    reasoning.push('High performer - ready for advanced challenges');
  } else if (userAverageScore >= 60 && testType.difficulty_level === 'intermediate') {
    confidence += 0.15;
    reasoning.push('Good performance - suitable for intermediate level');
  } else if (userAverageScore < 50 && testType.difficulty_level === 'beginner') {
    confidence += 0.2;
    reasoning.push('Needs improvement - start with fundamentals');
  }

  // Factor 2: Category diversity
  const userCategories = new Set(
    recentAttempts?.map(attempt => attempt.mock_tests?.test_types?.test_categories?.name).filter(Boolean) || []
  );

  if (!userCategories.has(testType.test_categories?.name)) {
    confidence += 0.1;
    reasoning.push('New category - expand your knowledge');
  }

  // Factor 3: Recent performance trends
  const recentScores = recentAttempts?.slice(0, 3).map(attempt => attempt.percentage_score) || [];
  if (recentScores.length > 0) {
    const recentAverage = recentScores.reduce((sum, score) => sum + score, 0) / recentScores.length;
    if (recentAverage > 70) {
      confidence += 0.1;
      reasoning.push('Strong recent performance');
    }
  }

  // Factor 4: Test type popularity (placeholder for future enhancement)
  confidence += 0.05;
  reasoning.push('Popular test type');

  return {
    confidence: Math.min(confidence, 1.0),
    reasoning: reasoning.join('; ')
  };
};

/**
 * Get user's strong areas based on performance
 */
const getStrongAreas = (userPerformance) => {
  if (!userPerformance || userPerformance.length === 0) return [];

  return userPerformance
    .filter(p => p.average_score >= 75)
    .map(p => ({
      category: p.test_types?.test_categories?.name,
      test_type: p.test_types?.name,
      average_score: p.average_score
    }))
    .sort((a, b) => b.average_score - a.average_score)
    .slice(0, 3);
};

/**
 * Get user's weak areas based on performance
 */
const getWeakAreas = (userPerformance) => {
  if (!userPerformance || userPerformance.length === 0) return [];

  return userPerformance
    .filter(p => p.average_score < 60)
    .map(p => ({
      category: p.test_types?.test_categories?.name,
      test_type: p.test_types?.name,
      average_score: p.average_score
    }))
    .sort((a, b) => a.average_score - b.average_score)
    .slice(0, 3);
};

/**
 * Save user feedback on recommendations
 */
const saveRecommendationFeedback = async (req, res) => {
  try {
    const userId = req.user.id;
    const { recommendation_id, feedback, test_type_id, test_id } = req.body;

    if (!feedback || !['accepted', 'rejected', 'completed', 'ignored'].includes(feedback)) {
      return res.status(400).json({
        success: false,
        message: 'Valid feedback is required (accepted, rejected, completed, ignored)'
      });
    }

    const feedbackData = {
      user_id: userId,
      recommendation_type: 'test_recommendation',
      test_type_id: test_type_id,
      test_id: test_id,
      confidence_score: 0.8, // Placeholder
      reasoning: 'AI-generated recommendation',
      user_feedback: feedback,
      is_active: true
    };

    const { data: savedFeedback, error } = await supabaseAdmin
      .from('ai_recommendations')
      .insert([feedbackData])
      .select()
      .single();

    if (error) {
      logger.error('Error saving recommendation feedback:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to save feedback',
        error: error.message
      });
    }

    logger.info('Recommendation feedback saved successfully', {
      userId,
      feedbackId: savedFeedback.id,
      feedback: feedback
    });

    res.status(201).json({
      success: true,
      message: 'Feedback saved successfully',
      data: savedFeedback
    });

  } catch (error) {
    logger.error('Error in saveRecommendationFeedback:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// =====================================================
// LEARNING PATHS
// =====================================================

/**
 * Create a personalized learning path
 */
const createLearningPath = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      path_name, 
      description, 
      target_role, 
      difficulty_level,
      estimated_duration_days,
      steps 
    } = req.body;

    if (!path_name || !steps || !Array.isArray(steps)) {
      return res.status(400).json({
        success: false,
        message: 'path_name and steps array are required'
      });
    }

    // Create learning path
    const pathData = {
      user_id: userId,
      path_name,
      description,
      target_role,
      difficulty_level,
      estimated_duration_days,
      current_progress: 0,
      is_active: true
    };

    const { data: learningPath, error: pathError } = await supabaseAdmin
      .from('learning_paths')
      .insert([pathData])
      .select()
      .single();

    if (pathError) {
      logger.error('Error creating learning path:', pathError);
      return res.status(500).json({
        success: false,
        message: 'Failed to create learning path',
        error: pathError.message
      });
    }

    // Create learning path steps
    const pathSteps = steps.map((step, index) => ({
      path_id: learningPath.id,
      step_order: index + 1,
      test_type_id: step.test_type_id,
      test_id: step.test_id,
      step_type: step.step_type || 'test',
      is_completed: false
    }));

    const { error: stepsError } = await supabaseAdmin
      .from('learning_path_steps')
      .insert(pathSteps);

    if (stepsError) {
      logger.error('Error creating learning path steps:', stepsError);
      // Don't fail the request, just log the error
    }

    logger.info('Learning path created successfully', {
      userId,
      pathId: learningPath.id,
      stepsCount: steps.length
    });

    res.status(201).json({
      success: true,
      message: 'Learning path created successfully',
      data: learningPath
    });

  } catch (error) {
    logger.error('Error in createLearningPath:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get user's learning paths
 */
const getUserLearningPaths = async (req, res) => {
  try {
    const userId = req.user.id;
    const { is_active = true } = req.query;

    const { data: learningPaths, error } = await supabaseAdmin
      .from('learning_paths')
      .select(`
        *,
        learning_path_steps (
          id,
          step_order,
          step_type,
          is_completed,
          completed_at,
          test_types (
            id,
            name,
            description,
            difficulty_level
          ),
          mock_tests (
            id,
            title,
            description
          )
        )
      `)
      .eq('user_id', userId)
      .eq('is_active', is_active)
      .order('created_at', { ascending: false });

    if (error) {
      logger.error('Error fetching learning paths:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch learning paths',
        error: error.message
      });
    }

    // Calculate progress for each path
    const pathsWithProgress = learningPaths?.map(path => {
      const totalSteps = path.learning_path_steps?.length || 0;
      const completedSteps = path.learning_path_steps?.filter(step => step.is_completed).length || 0;
      const progress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

      return {
        ...path,
        calculated_progress: progress,
        total_steps: totalSteps,
        completed_steps: completedSteps
      };
    }) || [];

    logger.info('Learning paths fetched successfully', {
      userId,
      count: pathsWithProgress.length
    });

    res.json({
      success: true,
      data: pathsWithProgress
    });

  } catch (error) {
    logger.error('Error in getUserLearningPaths:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Update learning path step completion
 */
const updateLearningPathStep = async (req, res) => {
  try {
    const userId = req.user.id;
    const { step_id } = req.params;
    const { is_completed } = req.body;

    // Verify user owns the learning path
    const { data: step, error: stepError } = await supabaseAdmin
      .from('learning_path_steps')
      .select(`
        *,
        learning_paths!inner (
          id,
          user_id
        )
      `)
      .eq('id', step_id)
      .eq('learning_paths.user_id', userId)
      .single();

    if (stepError || !step) {
      return res.status(404).json({
        success: false,
        message: 'Learning path step not found'
      });
    }

    // Update step
    const updateData = {
      is_completed: is_completed,
      completed_at: is_completed ? new Date().toISOString() : null
    };

    const { data: updatedStep, error: updateError } = await supabaseAdmin
      .from('learning_path_steps')
      .update(updateData)
      .eq('id', step_id)
      .select()
      .single();

    if (updateError) {
      logger.error('Error updating learning path step:', updateError);
      return res.status(500).json({
        success: false,
        message: 'Failed to update learning path step',
        error: updateError.message
      });
    }

    logger.info('Learning path step updated successfully', {
      userId,
      stepId: step_id,
      isCompleted: is_completed
    });

    res.json({
      success: true,
      message: 'Learning path step updated successfully',
      data: updatedStep
    });

  } catch (error) {
    logger.error('Error in updateLearningPathStep:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// =====================================================
// LEADERBOARDS
// =====================================================

/**
 * Get leaderboard for a specific test type and period
 */
const getLeaderboard = async (req, res) => {
  try {
    const { 
      test_type_id, 
      period_type = 'monthly',
      limit = 50,
      offset = 0 
    } = req.query;

    if (!test_type_id) {
      return res.status(400).json({
        success: false,
        message: 'test_type_id is required'
      });
    }

    let query = supabaseAdmin
      .from('leaderboard_entries')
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
        ),
        auth.users (
          id,
          email,
          user_metadata
        )
      `)
      .eq('test_type_id', test_type_id)
      .eq('period_type', period_type)
      .order('rank_position', { ascending: true });

    query = query.range(offset, offset + limit - 1);

    const { data: leaderboard, error, count } = await query;

    if (error) {
      logger.error('Error fetching leaderboard:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch leaderboard',
        error: error.message
      });
    }

    // Format user data (hide sensitive information)
    const formattedLeaderboard = leaderboard?.map(entry => ({
      rank_position: entry.rank_position,
      score: entry.score,
      tests_taken: entry.tests_taken,
      average_score: entry.average_score,
      total_time_minutes: entry.total_time_minutes,
      period_start: entry.period_start,
      period_end: entry.period_end,
      user: {
        id: entry.auth?.users?.id,
        name: entry.auth?.users?.user_metadata?.full_name || 'Anonymous User',
        email: entry.auth?.users?.email ? 
          entry.auth.users.email.replace(/(.{2}).*(@.*)/, '$1***$2') : 
          'anonymous@example.com'
      },
      test_type: entry.test_types
    })) || [];

    logger.info('Leaderboard fetched successfully', {
      testTypeId: test_type_id,
      periodType: period_type,
      count: formattedLeaderboard.length
    });

    res.json({
      success: true,
      data: {
        leaderboard: formattedLeaderboard,
        total: count || 0,
        pagination: {
          limit: parseInt(limit),
          offset: parseInt(offset),
          has_more: formattedLeaderboard.length === parseInt(limit)
        },
        period_type: period_type,
        test_type: leaderboard?.[0]?.test_types
      }
    });

  } catch (error) {
    logger.error('Error in getLeaderboard:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get user's leaderboard position
 */
const getUserLeaderboardPosition = async (req, res) => {
  try {
    const userId = req.user.id;
    const { test_type_id, period_type = 'monthly' } = req.query;

    if (!test_type_id) {
      return res.status(400).json({
        success: false,
        message: 'test_type_id is required'
      });
    }

    const { data: userEntry, error } = await supabaseAdmin
      .from('leaderboard_entries')
      .select('*')
      .eq('user_id', userId)
      .eq('test_type_id', test_type_id)
      .eq('period_type', period_type)
      .single();

    if (error && error.code !== 'PGRST116') {
      logger.error('Error fetching user leaderboard position:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch user position',
        error: error.message
      });
    }

    logger.info('User leaderboard position fetched successfully', {
      userId,
      testTypeId: test_type_id,
      periodType: period_type
    });

    res.json({
      success: true,
      data: userEntry || {
        rank_position: null,
        score: 0,
        tests_taken: 0,
        average_score: 0,
        message: 'No leaderboard entry found for this period'
      }
    });

  } catch (error) {
    logger.error('Error in getUserLeaderboardPosition:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  // AI Recommendations
  getAIRecommendations,
  saveRecommendationFeedback,
  
  // Learning Paths
  createLearningPath,
  getUserLearningPaths,
  updateLearningPathStep,
  
  // Leaderboards
  getLeaderboard,
  getUserLeaderboardPosition
}; 