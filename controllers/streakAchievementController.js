const { supabaseAdmin } = require('../config/supabase');
const { logger } = require('../utils/logger');

/**
 * Log user activity and update streak data
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const logActivity = async (req, res) => {
  try {
    const userId = req.user.id;
    const { activity_type, points = 0, metadata = {} } = req.body;

    logger.info(`Log activity request for user: ${userId}, type: ${activity_type}`);

    // Validate activity type
    const validActivityTypes = ['login', 'test_completed', 'application_submitted', 'resume_updated', 'goal_achieved'];
    if (!validActivityTypes.includes(activity_type)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid activity type'
      });
    }

    // Log activity using database function
    const { error } = await supabaseAdmin.rpc('log_daily_activity', {
      p_user_id: userId,
      p_activity_type: activity_type,
      p_points: points,
      p_metadata: metadata
    });

    if (error) throw error;

    // Check for new badges
    let badgeResult = null;
    try {
      const { data, error: badgeError } = await supabaseAdmin.rpc('check_and_award_badges', {
        p_user_id: userId
      });

      if (badgeError) {
        logger.warn(`Badge checking function not available: ${badgeError.message}`);
      } else {
        badgeResult = data;
      }
    } catch (error) {
      logger.warn(`Badge checking function failed: ${error.message}`);
    }

    logger.info(`Activity logged successfully for user: ${userId}`);

    res.json({
      success: true,
      message: 'Activity logged successfully',
      data: {
        activity_type,
        points_earned: points,
        new_badges: badgeResult?.earned_badges || []
      }
    });

  } catch (error) {
    logger.error(`Error logging activity: ${error.message}`, { error });
    res.status(500).json({
      success: false,
      message: 'Error logging activity'
    });
  }
};

/**
 * Get advanced streak data for a user
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getAdvancedStreakData = async (req, res) => {
  try {
    const userId = req.user.id;

    logger.info(`Get advanced streak data request for user: ${userId}`);

    // Try to get advanced streak data using database function
    let streakData;
    try {
      const { data, error } = await supabaseAdmin.rpc('get_advanced_streak_data', {
        p_user_id: userId
      });

      if (error) {
        logger.warn(`Database function not available, calculating manually: ${error.message}`);
        streakData = await calculateStreakDataManually(userId);
      } else {
        streakData = data;
      }
    } catch (error) {
      logger.warn(`Database function failed, calculating manually: ${error.message}`);
      streakData = await calculateStreakDataManually(userId);
    }

    logger.info(`Advanced streak data retrieved successfully for user: ${userId}`);

    res.json({
      success: true,
      data: streakData
    });

  } catch (error) {
    logger.error(`Error getting advanced streak data: ${error.message}`, { error });
    res.status(500).json({
      success: false,
      message: 'Error retrieving streak data'
    });
  }
};

/**
 * Calculate streak data manually if database function is not available
 */
const calculateStreakDataManually = async (userId) => {
  try {
    // Get total days of activity
    const { count: totalDays } = await supabaseAdmin
      .from('daily_activities')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    // Get total points earned
    const { data: activities } = await supabaseAdmin
      .from('daily_activities')
      .select('points_earned')
      .eq('user_id', userId);

    const totalPoints = activities?.reduce((sum, activity) => sum + (activity.points_earned || 0), 0) || 0;

    // Get today's activities count
    const { count: todayActivities } = await supabaseAdmin
      .from('daily_activities')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('activity_date', new Date().toISOString().split('T')[0]);

    // Get weekly progress (current week)
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const { count: weeklyProgress } = await supabaseAdmin
      .from('daily_activities')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('activity_date', weekStart.toISOString().split('T')[0]);

    // Get monthly progress (current month)
    const monthStart = new Date();
    monthStart.setDate(1);
    const { count: monthlyProgress } = await supabaseAdmin
      .from('daily_activities')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('activity_date', monthStart.toISOString().split('T')[0]);

    // Calculate current streak (simplified)
    const { data: recentActivities } = await supabaseAdmin
      .from('daily_activities')
      .select('activity_date')
      .eq('user_id', userId)
      .order('activity_date', { ascending: false })
      .limit(100);

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    let lastDate = null;

    if (recentActivities && recentActivities.length > 0) {
      for (const activity of recentActivities) {
        const activityDate = new Date(activity.activity_date);
        
        if (lastDate === null) {
          lastDate = activityDate;
          tempStreak = 1;
          currentStreak = 1;
        } else {
          const dayDiff = Math.floor((lastDate - activityDate) / (1000 * 60 * 60 * 24));
          
          if (dayDiff === 1) {
            tempStreak++;
            if (tempStreak > longestStreak) {
              longestStreak = tempStreak;
            }
            if (currentStreak === tempStreak - 1) {
              currentStreak = tempStreak;
            }
          } else if (dayDiff > 1) {
            break;
          }
        }
      }
    }

    return {
      currentStreak: currentStreak || 0,
      longestStreak: longestStreak || 0,
      totalDays: totalDays || 0,
      weeklyGoal: 5,
      weeklyProgress: weeklyProgress || 0,
      monthlyProgress: monthlyProgress || 0,
      totalPoints: totalPoints || 0,
      todayActivities: todayActivities || 0,
      lastActivityDate: recentActivities?.[0]?.activity_date || null
    };
  } catch (error) {
    logger.error(`Error calculating streak data manually: ${error.message}`);
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalDays: 0,
      weeklyGoal: 5,
      weeklyProgress: 0,
      monthlyProgress: 0,
      totalPoints: 0,
      todayActivities: 0,
      lastActivityDate: null
    };
  }
};

/**
 * Get user goals
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getUserGoals = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status = 'all' } = req.query; // 'all', 'active', 'completed'

    logger.info(`Get user goals request for user: ${userId}, status: ${status}`);

    let query = supabaseAdmin
      .from('user_goals')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (status === 'active') {
      query = query.eq('is_active', true).eq('is_completed', false);
    } else if (status === 'completed') {
      query = query.eq('is_completed', true);
    }

    const { data: goals, error } = await query;

    if (error) throw error;

    logger.info(`User goals retrieved successfully for user: ${userId}`);

    res.json({
      success: true,
      data: {
        goals: goals || [],
        total: goals?.length || 0,
        active: goals?.filter(g => g.is_active && !g.is_completed).length || 0,
        completed: goals?.filter(g => g.is_completed).length || 0
      }
    });

  } catch (error) {
    logger.error(`Error getting user goals: ${error.message}`, { error });
    res.status(500).json({
      success: false,
      message: 'Error retrieving user goals'
    });
  }
};

/**
 * Create a new user goal
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const createUserGoal = async (req, res) => {
  try {
    const userId = req.user.id;
    const { goal_type, goal_name, target_value, goal_period, end_date } = req.body;

    logger.info(`Create user goal request for user: ${userId}, type: ${goal_type}`);

    // Validate required fields
    if (!goal_type || !goal_name || !target_value || !goal_period) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Validate goal period
    const validPeriods = ['daily', 'weekly', 'monthly', 'continuous'];
    if (!validPeriods.includes(goal_period)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid goal period'
      });
    }

    const goalData = {
      user_id: userId,
      goal_type,
      goal_name,
      target_value,
      goal_period,
      start_date: new Date().toISOString().split('T')[0],
      end_date: end_date || null
    };

    const { data: goal, error } = await supabaseAdmin
      .from('user_goals')
      .insert(goalData)
      .select()
      .single();

    if (error) throw error;

    logger.info(`User goal created successfully for user: ${userId}`);

    res.status(201).json({
      success: true,
      message: 'Goal created successfully',
      data: goal
    });

  } catch (error) {
    logger.error(`Error creating user goal: ${error.message}`, { error });
    res.status(500).json({
      success: false,
      message: 'Error creating user goal'
    });
  }
};

/**
 * Update user goal progress
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const updateGoalProgress = async (req, res) => {
  try {
    const userId = req.user.id;
    const goalId = req.params.id;
    const { current_value } = req.body;

    logger.info(`Update goal progress request for user: ${userId}, goal: ${goalId}`);

    // Get the goal first
    const { data: goal, error: fetchError } = await supabaseAdmin
      .from('user_goals')
      .select('*')
      .eq('id', goalId)
      .eq('user_id', userId)
      .single();

    if (fetchError || !goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    // Check if goal is completed
    const isCompleted = current_value >= goal.target_value;
    const completedAt = isCompleted && !goal.is_completed ? new Date().toISOString() : goal.completed_at;

    const updateData = {
      current_value,
      is_completed: isCompleted,
      completed_at: completedAt,
      updated_at: new Date().toISOString()
    };

    const { data: updatedGoal, error } = await supabaseAdmin
      .from('user_goals')
      .update(updateData)
      .eq('id', goalId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;

    logger.info(`Goal progress updated successfully for user: ${userId}`);

    res.json({
      success: true,
      message: 'Goal progress updated successfully',
      data: updatedGoal
    });

  } catch (error) {
    logger.error(`Error updating goal progress: ${error.message}`, { error });
    res.status(500).json({
      success: false,
      message: 'Error updating goal progress'
    });
  }
};

/**
 * Get user badges and achievements
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getUserBadges = async (req, res) => {
  try {
    const userId = req.user.id;
    const { category } = req.query;

    logger.info(`Get user badges request for user: ${userId}, category: ${category}`);

    // Get user's earned badges
    let query = supabaseAdmin
      .from('user_badges')
      .select(`
        *,
        achievement_badges (
          badge_name,
          badge_description,
          badge_category,
          badge_icon,
          badge_color,
          points_reward,
          rarity
        )
      `)
      .eq('user_id', userId);

    if (category) {
      query = query.eq('achievement_badges.badge_category', category);
    }

    const { data: earnedBadges, error: earnedError } = await query;

    if (earnedError) throw earnedError;

    // Get all available badges for progress tracking
    const { data: allBadges, error: allError } = await supabaseAdmin
      .from('achievement_badges')
      .select('*')
      .eq('is_active', true)
      .order('badge_category', { ascending: true })
      .order('unlock_condition_value', { ascending: true });

    if (allError) throw allError;

    // Calculate progress for each badge
    const badgeProgress = await calculateBadgeProgress(userId, allBadges);

    // Group badges by category
    const badgesByCategory = {
      streak: [],
      academic: [],
      application: [],
      profile: [],
      special: []
    };

    allBadges.forEach(badge => {
      const earned = earnedBadges?.find(eb => eb.badge_id === badge.id);
      const progress = badgeProgress.find(bp => bp.badge_id === badge.id);
      
      const badgeData = {
        ...badge,
        is_earned: !!earned,
        earned_at: earned?.earned_at,
        progress: progress?.progress_percentage || 0,
        current_progress: progress?.current_progress || 0
      };

      badgesByCategory[badge.badge_category].push(badgeData);
    });

    logger.info(`User badges retrieved successfully for user: ${userId}`);

    res.json({
      success: true,
      data: {
        earned_badges: earnedBadges || [],
        total_earned: earnedBadges?.length || 0,
        badges_by_category: badgesByCategory,
        total_badges: allBadges?.length || 0
      }
    });

  } catch (error) {
    logger.error(`Error getting user badges: ${error.message}`, { error });
    res.status(500).json({
      success: false,
      message: 'Error retrieving user badges'
    });
  }
};

/**
 * Get badge progress for a user
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getBadgeProgress = async (req, res) => {
  try {
    const userId = req.user.id;
    const badgeId = req.params.badgeId;

    logger.info(`Get badge progress request for user: ${userId}, badge: ${badgeId}`);

    // Get badge details
    const { data: badge, error: badgeError } = await supabaseAdmin
      .from('achievement_badges')
      .select('*')
      .eq('id', badgeId)
      .single();

    if (badgeError || !badge) {
      return res.status(404).json({
        success: false,
        message: 'Badge not found'
      });
    }

    // Calculate current progress based on badge type
    const progress = await calculateSpecificBadgeProgress(userId, badge);

    // Check if user has earned this badge
    const { data: earnedBadge } = await supabaseAdmin
      .from('user_badges')
      .select('*')
      .eq('user_id', userId)
      .eq('badge_id', badgeId)
      .single();

    logger.info(`Badge progress retrieved successfully for user: ${userId}`);

    res.json({
      success: true,
      data: {
        badge,
        progress,
        is_earned: !!earnedBadge,
        earned_at: earnedBadge?.earned_at
      }
    });

  } catch (error) {
    logger.error(`Error getting badge progress: ${error.message}`, { error });
    res.status(500).json({
      success: false,
      message: 'Error retrieving badge progress'
    });
  }
};

/**
 * Calculate badge progress for all badges
 * @param {string} userId - User ID
 * @param {Array} badges - Array of badges
 * @returns {Array} Badge progress data
 */
const calculateBadgeProgress = async (userId, badges) => {
  const progress = [];

  for (const badge of badges) {
    const specificProgress = await calculateSpecificBadgeProgress(userId, badge);
    progress.push({
      badge_id: badge.id,
      current_progress: specificProgress.current_progress,
      target_progress: specificProgress.target_progress,
      progress_percentage: specificProgress.progress_percentage
    });
  }

  return progress;
};

/**
 * Calculate progress for a specific badge
 * @param {string} userId - User ID
 * @param {Object} badge - Badge object
 * @returns {Object} Progress data
 */
const calculateSpecificBadgeProgress = async (userId, badge) => {
  let currentProgress = 0;
  let targetProgress = badge.unlock_condition_value;

  switch (badge.unlock_condition_type) {
    case 'streak_days':
      // Get current streak
      const { data: streakData } = await supabaseAdmin.rpc('get_advanced_streak_data', {
        p_user_id: userId
      });
      currentProgress = streakData?.currentStreak || 0;
      break;

    case 'test_count':
      // Get test completion count
      const { count: testCount } = await supabaseAdmin
        .from('test_results')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);
      currentProgress = testCount || 0;
      break;

    case 'application_count':
      // Get application count
      const { count: appCount } = await supabaseAdmin
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);
      currentProgress = appCount || 0;
      break;

    case 'profile_score':
      // Get profile completion score (simplified)
      const { data: resume } = await supabaseAdmin
        .from('resumes')
        .select('*')
        .eq('user_id', userId)
        .order('version', { ascending: false })
        .limit(1);
      
      if (resume && resume.length > 0) {
        const sections = ['personal_info', 'education', 'experience', 'skills', 'projects', 'certifications', 'achievements'];
        const completedSections = sections.filter(section => 
          resume[0][section] && Object.keys(resume[0][section]).length > 0
        );
        currentProgress = Math.round((completedSections.length / sections.length) * 100);
      }
      break;

    default:
      currentProgress = 0;
  }

  const progressPercentage = Math.min((currentProgress / targetProgress) * 100, 100);

  return {
    current_progress: currentProgress,
    target_progress: targetProgress,
    progress_percentage: Math.round(progressPercentage)
  };
};

/**
 * Get user activity history
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getActivityHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 50, offset = 0, activity_type } = req.query;

    logger.info(`Get activity history request for user: ${userId}`);

    let query = supabaseAdmin
      .from('daily_activities')
      .select('*')
      .eq('user_id', userId)
      .order('activity_date', { ascending: false })
      .order('activity_time', { ascending: false })
      .range(offset, offset + limit - 1);

    if (activity_type) {
      query = query.eq('activity_type', activity_type);
    }

    const { data: activities, error } = await query;

    if (error) throw error;

    logger.info(`Activity history retrieved successfully for user: ${userId}`);

    res.json({
      success: true,
      data: {
        activities: activities || [],
        total: activities?.length || 0,
        has_more: activities?.length === parseInt(limit)
      }
    });

  } catch (error) {
    logger.error(`Error getting activity history: ${error.message}`, { error });
    res.status(500).json({
      success: false,
      message: 'Error retrieving activity history'
    });
  }
};

module.exports = {
  logActivity,
  getAdvancedStreakData,
  getUserGoals,
  createUserGoal,
  updateGoalProgress,
  getUserBadges,
  getBadgeProgress,
  getActivityHistory
}; 