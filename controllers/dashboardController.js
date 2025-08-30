const { supabaseAdmin } = require('../config/supabase');
const { logger } = require('../utils/logger');

/**
 * Get dashboard stats for a user
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    logger.info(`Get dashboard stats request for user: ${userId}, role: ${userRole}`);

    // Get application metrics
    const applicationMetrics = await getApplicationMetrics(userId, userRole);
    
    // Get academic performance metrics
    const academicMetrics = await getAcademicMetrics(userId);
    
    // Get profile strength metrics
    const profileMetrics = await getProfileMetrics(userId);

    const dashboardStats = {
      applicationMetrics,
      academicMetrics,
      profileMetrics
    };

    logger.info(`Dashboard stats retrieved successfully for user: ${userId}`);

    res.json({
      success: true,
      data: dashboardStats
    });

  } catch (error) {
    logger.error(`Error getting dashboard stats: ${error.message}`, { error });
    res.status(500).json({
      success: false,
      message: 'Error retrieving dashboard statistics'
    });
  }
};

/**
 * Get application metrics for a user
 * @param {string} userId - User ID
 * @param {string} userRole - User role
 * @returns {Object} Application metrics
 */
const getApplicationMetrics = async (userId, userRole) => {
  try {
    let query = supabaseAdmin
      .from('applications')
      .select('*');

    // Filter based on user role
    if (userRole === 'student') {
      query = query.eq('user_id', userId);
    } else if (userRole === 'company') {
      // Get applications for jobs created by this company
      query = query.in('job_id', 
        supabaseAdmin
          .from('jobs')
          .select('id')
          .eq('company_id', userId)
      );
    }
    // TPO admin can see all applications

    const { data: applications, error } = await query;

    if (error) throw error;

    // Calculate current month and previous month
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const previousYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    // Filter applications by month
    const currentMonthApps = applications.filter(app => {
      const appDate = new Date(app.applied_at);
      return appDate.getMonth() === currentMonth && appDate.getFullYear() === currentYear;
    });

    const previousMonthApps = applications.filter(app => {
      const appDate = new Date(app.applied_at);
      return appDate.getMonth() === previousMonth && appDate.getFullYear() === previousYear;
    });

    // Calculate interview count
    const interviewApps = applications.filter(app => 
      ['test', 'interview', 'offer'].includes(app.status)
    );

    const previousInterviewApps = interviewApps.filter(app => {
      const appDate = new Date(app.updated_at);
      return appDate.getMonth() === previousMonth && appDate.getFullYear() === previousYear;
    });

    // Calculate trends
    const applicationTrend = currentMonthApps.length - previousMonthApps.length;
    const interviewTrend = interviewApps.length - previousInterviewApps.length;

    return {
      totalApplications: applications.length,
      applicationTrend: applicationTrend,
      currentMonthApplications: currentMonthApps.length,
      previousMonthApplications: previousMonthApps.length,
      interviewCount: interviewApps.length,
      interviewTrend: interviewTrend,
      statusDistribution: getStatusDistribution(applications)
    };

  } catch (error) {
    logger.error(`Error calculating application metrics: ${error.message}`, { error });
    throw error;
  }
};

/**
 * Get academic performance metrics
 * @param {string} userId - User ID
 * @returns {Object} Academic metrics
 */
const getAcademicMetrics = async (userId) => {
  try {
    // Get user's test results
    const { data: testResults, error } = await supabaseAdmin
      .from('test_results')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;

    // Get total available tests
    const { data: availableTests, error: testsError } = await supabaseAdmin
      .from('mock_tests')
      .select('id')
      .eq('is_active', true);

    if (testsError) throw testsError;

    const completedTests = testResults.length;
    const totalTests = availableTests.length;
    const testProgress = totalTests > 0 ? Math.round((completedTests / totalTests) * 100) : 0;

    // Calculate average score
    const averageScore = testResults.length > 0 
      ? Math.round(testResults.reduce((sum, test) => sum + (test.score || 0), 0) / testResults.length)
      : 0;

    return {
      testsCompleted: completedTests,
      totalTests: totalTests,
      testProgress: testProgress,
      averageScore: averageScore,
      recentScores: testResults.slice(-5).map(test => ({
        testId: test.test_id,
        score: test.score,
        completedAt: test.completed_at
      }))
    };

  } catch (error) {
    logger.error(`Error calculating academic metrics: ${error.message}`, { error });
    throw error;
  }
};

/**
 * Get profile strength metrics
 * @param {string} userId - User ID
 * @returns {Object} Profile metrics
 */
const getProfileMetrics = async (userId) => {
  try {
    // Get user's resume
    const { data: resume, error } = await supabaseAdmin
      .from('resumes')
      .select('*')
      .eq('user_id', userId)
      .order('version', { ascending: false })
      .limit(1);

    if (error) throw error;

    if (!resume || resume.length === 0) {
      return {
        profileScore: 0,
        profileProgress: 0,
        missingSections: ['personal_info', 'education', 'experience', 'skills', 'projects'],
        completedSections: []
      };
    }

    const latestResume = resume[0];
    
    // Calculate profile strength based on resume completeness
    const sections = [
      'personal_info',
      'education', 
      'experience',
      'skills',
      'projects',
      'certifications',
      'achievements'
    ];

    const completedSections = [];
    const missingSections = [];

    sections.forEach(section => {
      if (latestResume[section] && Object.keys(latestResume[section]).length > 0) {
        completedSections.push(section);
      } else {
        missingSections.push(section);
      }
    });

    const profileProgress = Math.round((completedSections.length / sections.length) * 100);
    
    // Calculate profile score based on content quality and completeness
    let profileScore = profileProgress;
    
    // Bonus points for having more content
    if (latestResume.experience && latestResume.experience.length > 0) {
      profileScore += Math.min(latestResume.experience.length * 5, 20);
    }
    
    if (latestResume.projects && latestResume.projects.length > 0) {
      profileScore += Math.min(latestResume.projects.length * 3, 15);
    }
    
    if (latestResume.skills && latestResume.skills.length > 0) {
      profileScore += Math.min(latestResume.skills.length * 2, 10);
    }

    profileScore = Math.min(profileScore, 100);

    return {
      profileScore: Math.round(profileScore),
      profileProgress: profileProgress,
      missingSections: missingSections,
      completedSections: completedSections,
      resumeVersion: latestResume.version,
      lastUpdated: latestResume.updated_at
    };

  } catch (error) {
    logger.error(`Error calculating profile metrics: ${error.message}`, { error });
    throw error;
  }
};

/**
 * Get status distribution for applications
 * @param {Array} applications - Array of applications
 * @returns {Object} Status distribution
 */
const getStatusDistribution = (applications) => {
  const distribution = {
    applied: 0,
    test: 0,
    shortlisted: 0,
    interview: 0,
    offer: 0,
    joined: 0,
    rejected: 0,
    withdrawn: 0
  };

  applications.forEach(app => {
    if (distribution.hasOwnProperty(app.status)) {
      distribution[app.status]++;
    }
  });

  return distribution;
};

/**
 * Get streak data for a user
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getStreakData = async (req, res) => {
  try {
    const userId = req.user.id;

    logger.info(`Get streak data request for user: ${userId}`);

    // Get user's activity log
    const { data: activities, error } = await supabaseAdmin
      .from('user_activities')
      .select('*')
      .eq('user_id', userId)
      .order('activity_date', { ascending: false })
      .limit(100);

    if (error) throw error;

    const streakData = calculateStreakData(activities);

    logger.info(`Streak data retrieved successfully for user: ${userId}`);

    res.json({
      success: true,
      data: streakData
    });

  } catch (error) {
    logger.error(`Error getting streak data: ${error.message}`, { error });
    res.status(500).json({
      success: false,
      message: 'Error retrieving streak data'
    });
  }
};

/**
 * Calculate streak data from activities
 * @param {Array} activities - Array of user activities
 * @returns {Object} Streak data
 */
const calculateStreakData = (activities) => {
  if (!activities || activities.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalDays: 0,
      weeklyGoal: 5,
      weeklyProgress: 0,
      lastActivityDate: null
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const activityDates = activities.map(activity => {
    const date = new Date(activity.activity_date);
    date.setHours(0, 0, 0, 0);
    return date;
  });

  // Calculate current streak
  let currentStreak = 0;
  let checkDate = new Date(today);
  
  while (activityDates.some(date => date.getTime() === checkDate.getTime())) {
    currentStreak++;
    checkDate.setDate(checkDate.getDate() - 1);
  }

  // Calculate longest streak
  let longestStreak = 0;
  let tempStreak = 0;
  let prevDate = null;

  for (let i = 0; i < activityDates.length; i++) {
    const currentDate = activityDates[i];
    
    if (prevDate) {
      const dayDiff = Math.floor((prevDate - currentDate) / (1000 * 60 * 60 * 24));
      
      if (dayDiff === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    } else {
      tempStreak = 1;
    }
    
    prevDate = currentDate;
  }
  
  longestStreak = Math.max(longestStreak, tempStreak);

  // Calculate weekly progress
  const weekStart = new Date(today);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  
  const weeklyActivities = activityDates.filter(date => 
    date >= weekStart
  );

  const weeklyProgress = weeklyActivities.length;

  return {
    currentStreak: currentStreak,
    longestStreak: longestStreak,
    totalDays: activityDates.length,
    weeklyGoal: 5,
    weeklyProgress: weeklyProgress,
    lastActivityDate: activities[0]?.activity_date || null
  };
};

module.exports = {
  getDashboardStats,
  getStreakData
}; 