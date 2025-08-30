const { supabaseAdmin } = require('./config/supabase');
const { logger } = require('./utils/logger');

/**
 * Script to create sample data for badge system testing
 * This will generate activities, goals, and ensure badges are awarded
 */

// Sample user IDs (replace with actual user IDs from your system)
const SAMPLE_USER_IDS = [
  '1d52568f-66fd-419f-9d89-2c25942a6bd1', // Student 1
];

// Activity types and their point values
const ACTIVITY_TYPES = {
  login: 5,
  test_completed: 15,
  application_submitted: 20,
  resume_updated: 10,
  goal_achieved: 25
};

/**
 * Create sample daily activities for a user
 */
async function createSampleActivities(userId, daysBack = 30) {
  console.log(`Creating sample activities for user: ${userId}`);
  
  const activities = [];
  const today = new Date();
  
  // Create activities for the last N days
  for (let i = daysBack; i >= 0; i--) {
    const activityDate = new Date(today);
    activityDate.setDate(today.getDate() - i);
    
    // Skip some days to create realistic patterns
    if (Math.random() < 0.2) continue; // 20% chance to skip a day
    
    // Determine activity type for this day
    const activityTypes = Object.keys(ACTIVITY_TYPES);
    const activityType = activityTypes[Math.floor(Math.random() * activityTypes.length)];
    const points = ACTIVITY_TYPES[activityType];
    
    // Add some metadata
    const metadata = {
      source: 'web',
      session_duration: Math.floor(Math.random() * 60) + 10,
      timestamp: activityDate.toISOString()
    };
    
    activities.push({
      user_id: userId,
      activity_type: activityType,
      activity_date: activityDate.toISOString().split('T')[0],
      activity_time: activityDate.toISOString(),
      points_earned: points,
      metadata: metadata
    });
  }
  
  // Insert activities in batches
  const batchSize = 10;
  for (let i = 0; i < activities.length; i += batchSize) {
    const batch = activities.slice(i, i + batchSize);
    
    const { error } = await supabaseAdmin
      .from('daily_activities')
      .insert(batch);
    
    if (error) {
      console.error(`Error inserting activities batch ${i / batchSize + 1}:`, error);
    } else {
      console.log(`Inserted batch ${i / batchSize + 1} of activities`);
    }
  }
  
  console.log(`Created ${activities.length} activities for user: ${userId}`);
  return activities.length;
}

/**
 * Create sample user goals
 */
async function createSampleGoals(userId) {
  console.log(`Creating sample goals for user: ${userId}`);
  
  const goals = [
    {
      user_id: userId,
      goal_type: 'daily_login',
      goal_name: 'Login every day for a week',
      target_value: 7,
      current_value: 0,
      goal_period: 'weekly',
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      is_active: true,
      is_completed: false
    },
    {
      user_id: userId,
      goal_type: 'weekly_tests',
      goal_name: 'Complete 5 mock tests this week',
      target_value: 5,
      current_value: 0,
      goal_period: 'weekly',
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      is_active: true,
      is_completed: false
    },
    {
      user_id: userId,
      goal_type: 'monthly_applications',
      goal_name: 'Submit 10 job applications this month',
      target_value: 10,
      current_value: 0,
      goal_period: 'monthly',
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      is_active: true,
      is_completed: false
    }
  ];
  
  const { data, error } = await supabaseAdmin
    .from('user_goals')
    .insert(goals)
    .select();
  
  if (error) {
    console.error('Error creating goals:', error);
    return 0;
  }
  
  console.log(`Created ${data.length} goals for user: ${userId}`);
  return data.length;
}

/**
 * Create sample test results (for academic badges)
 */
async function createSampleTestResults(userId) {
  console.log(`Creating sample test results for user: ${userId}`);
  
  const testResults = [];
  const today = new Date();
  
  // Create 15 test results over the last 30 days
  for (let i = 0; i < 15; i++) {
    const testDate = new Date(today);
    testDate.setDate(today.getDate() - Math.floor(Math.random() * 30));
    
    testResults.push({
      user_id: userId,
      test_name: `Mock Test ${i + 1}`,
      score: Math.floor(Math.random() * 40) + 60, // 60-100 score
      total_questions: 50,
      correct_answers: Math.floor(Math.random() * 20) + 30,
      time_taken: Math.floor(Math.random() * 60) + 30, // 30-90 minutes
      test_date: testDate.toISOString().split('T')[0],
      created_at: testDate.toISOString()
    });
  }
  
  const { data, error } = await supabaseAdmin
    .from('test_results')
    .insert(testResults)
    .select();
  
  if (error) {
    console.error('Error creating test results:', error);
    return 0;
  }
  
  console.log(`Created ${data.length} test results for user: ${userId}`);
  return data.length;
}

/**
 * Create sample applications (for application badges)
 */
async function createSampleApplications(userId) {
  console.log(`Creating sample applications for user: ${userId}`);
  
  const applications = [];
  const today = new Date();
  
  // Create 8 applications over the last 60 days
  for (let i = 0; i < 8; i++) {
    const appDate = new Date(today);
    appDate.setDate(today.getDate() - Math.floor(Math.random() * 60));
    
    applications.push({
      user_id: userId,
      job_id: `job-${i + 1}`,
      company_name: `Company ${i + 1}`,
      job_title: `Software Engineer ${i + 1}`,
      application_date: appDate.toISOString().split('T')[0],
      status: ['pending', 'shortlisted', 'rejected'][Math.floor(Math.random() * 3)],
      resume_version: 1,
      cover_letter: `Cover letter for application ${i + 1}`,
      created_at: appDate.toISOString()
    });
  }
  
  const { data, error } = await supabaseAdmin
    .from('applications')
    .insert(applications)
    .select();
  
  if (error) {
    console.error('Error creating applications:', error);
    return 0;
  }
  
  console.log(`Created ${data.length} applications for user: ${userId}`);
  return data.length;
}

/**
 * Create sample resume data (for profile badges)
 */
async function createSampleResume(userId) {
  console.log(`Creating sample resume for user: ${userId}`);
  
  const resume = {
    user_id: userId,
    version: 1,
    personal_info: {
      name: 'John Doe',
      email: 'john.doe@example.com',
      phone: '+1234567890',
      location: 'New York, NY',
      linkedin: 'linkedin.com/in/johndoe'
    },
    education: {
      degree: 'Bachelor of Science in Computer Science',
      institution: 'University of Technology',
      graduation_year: 2024,
      gpa: 3.8
    },
    experience: [
      {
        title: 'Software Engineer Intern',
        company: 'Tech Corp',
        duration: 'May 2023 - August 2023',
        description: 'Developed web applications using React and Node.js'
      }
    ],
    skills: ['JavaScript', 'React', 'Node.js', 'Python', 'SQL'],
    projects: [
      {
        name: 'E-commerce Platform',
        description: 'Built a full-stack e-commerce application',
        technologies: ['React', 'Node.js', 'MongoDB']
      }
    ],
    certifications: [
      {
        name: 'AWS Certified Developer',
        issuer: 'Amazon Web Services',
        date: '2023-06-15'
      }
    ],
    achievements: [
      'Dean\'s List for 3 consecutive semesters',
      'First place in University Hackathon 2023'
    ],
    created_at: new Date().toISOString()
  };
  
  const { data, error } = await supabaseAdmin
    .from('resumes')
    .insert(resume)
    .select();
  
  if (error) {
    console.error('Error creating resume:', error);
    return 0;
  }
  
  console.log(`Created resume for user: ${userId}`);
  return 1;
}

/**
 * Force check and award badges for a user
 */
async function checkAndAwardBadges(userId) {
  console.log(`Checking and awarding badges for user: ${userId}`);
  
  const { data, error } = await supabaseAdmin.rpc('check_and_award_badges', {
    p_user_id: userId
  });
  
  if (error) {
    console.error('Error checking badges:', error);
    return 0;
  }
  
  console.log(`Awarded ${data.totalEarned} badges for user: ${userId}`);
  if (data.earnedBadges && data.earnedBadges.length > 0) {
    console.log('Earned badges:', data.earnedBadges.map(b => b.badge_name));
  }
  
  return data.totalEarned;
}

/**
 * Get and display badge data for a user
 */
async function displayBadgeData(userId) {
  console.log(`\n=== Badge Data for User: ${userId} ===`);
  
  // Get streak data
  const { data: streakData, error: streakError } = await supabaseAdmin.rpc('get_advanced_streak_data', {
    p_user_id: userId
  });
  
  if (!streakError && streakData) {
    console.log('Streak Data:', JSON.stringify(streakData, null, 2));
  }
  
  // Get user badges
  const { data: badges, error: badgesError } = await supabaseAdmin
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
  
  if (!badgesError && badges) {
    console.log(`\nEarned Badges (${badges.length}):`);
    badges.forEach(badge => {
      console.log(`- ${badge.achievement_badges.badge_icon} ${badge.achievement_badges.badge_name} (${badge.achievement_badges.badge_category})`);
    });
  }
  
  // Get all badges with progress
  const { data: allBadges, error: allError } = await supabaseAdmin
    .from('achievement_badges')
    .select('*')
    .eq('is_active', true)
    .order('badge_category', { ascending: true });
  
  if (!allError && allBadges) {
    console.log(`\nAll Available Badges (${allBadges.length}):`);
    const categories = {};
    allBadges.forEach(badge => {
      if (!categories[badge.badge_category]) {
        categories[badge.badge_category] = [];
      }
      categories[badge.badge_category].push(badge);
    });
    
    Object.keys(categories).forEach(category => {
      console.log(`\n${category.toUpperCase()} Badges:`);
      categories[category].forEach(badge => {
        const isEarned = badges?.some(eb => eb.badge_id === badge.id);
        const status = isEarned ? '✅ EARNED' : '⏳ LOCKED';
        console.log(`  ${badge.badge_icon} ${badge.badge_name} - ${status}`);
      });
    });
  }
}

/**
 * Main function to create all sample data
 */
async function createAllSampleData() {
  console.log('🚀 Starting to create sample badge data...\n');
  
  for (const userId of SAMPLE_USER_IDS) {
    console.log(`\n📝 Processing user: ${userId}`);
    
    try {
      // Create activities (this will trigger badge checks)
      await createSampleActivities(userId, 45); // 45 days of activities
      
      // Create test results for academic badges
      await createSampleTestResults(userId);
      
      // Create applications for application badges
      await createSampleApplications(userId);
      
      // Create resume for profile badges
      await createSampleResume(userId);
      
      // Create user goals
      await createSampleGoals(userId);
      
      // Force check and award badges
      await checkAndAwardBadges(userId);
      
      // Display the badge data
      await displayBadgeData(userId);
      
    } catch (error) {
      console.error(`Error processing user ${userId}:`, error);
    }
  }
  
  console.log('\n✅ Sample data creation completed!');
  console.log('\n📋 Next steps:');
  console.log('1. Test the API endpoints:');
  console.log('   - GET /api/streak/data');
  console.log('   - GET /api/streak/badges');
  console.log('   - GET /api/streak/goals');
  console.log('2. Check the JSON responses for badge data');
  console.log('3. Verify that badges are showing up in the responses');
}

/**
 * Clean up sample data (optional)
 */
async function cleanupSampleData() {
  console.log('🧹 Cleaning up sample data...');
  
  for (const userId of SAMPLE_USER_IDS) {
    try {
      // Delete in reverse order to avoid foreign key constraints
      await supabaseAdmin.from('user_badges').delete().eq('user_id', userId);
      await supabaseAdmin.from('badge_progress').delete().eq('user_id', userId);
      await supabaseAdmin.from('user_goals').delete().eq('user_id', userId);
      await supabaseAdmin.from('daily_activities').delete().eq('user_id', userId);
      await supabaseAdmin.from('test_results').delete().eq('user_id', userId);
      await supabaseAdmin.from('applications').delete().eq('user_id', userId);
      await supabaseAdmin.from('resumes').delete().eq('user_id', userId);
      
      console.log(`Cleaned up data for user: ${userId}`);
    } catch (error) {
      console.error(`Error cleaning up user ${userId}:`, error);
    }
  }
  
  console.log('✅ Cleanup completed!');
}

// Export functions for use in other scripts
module.exports = {
  createAllSampleData,
  cleanupSampleData,
  createSampleActivities,
  createSampleGoals,
  createSampleTestResults,
  createSampleApplications,
  createSampleResume,
  checkAndAwardBadges,
  displayBadgeData
};

// Run the script if called directly
if (require.main === module) {
  const command = process.argv[2];
  
  if (command === 'cleanup') {
    cleanupSampleData().then(() => process.exit(0));
  } else {
    createAllSampleData().then(() => process.exit(0));
  }
} 