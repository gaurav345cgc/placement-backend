const axios = require('axios');

/**
 * Test script to verify badge API endpoints
 * This will test the API endpoints and show the JSON responses with badge data
 */

// Configuration
const BASE_URL = 'http://localhost:3000/api'; // Adjust if your server runs on different port
const TEST_USER_TOKEN = 'eyJhbGciOiJIUzI1NiIsImtpZCI6IitJaEttSTVaanF3anlHYTUiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL3hqbGRvcXZmbnN1cmFoZ2d1ZWxvLnN1cGFiYXNlLmNvL2F1dGgvdjEiLCJzdWIiOiIxZDUyNTY4Zi02NmZkLTQxOWYtOWQ4OS0yYzI1OTQyYTZiZDEiLCJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzU2NTgzOTM5LCJpYXQiOjE3NTY1ODAzMzksImVtYWlsIjoic3R1ZGVudDExMUBleGFtcGxlLmNvbSIsInBob25lIjoiIiwiYXBwX21ldGFkYXRhIjp7InByb3ZpZGVyIjoiZW1haWwiLCJwcm92aWRlcnMiOlsiZW1haWwiXX0sInVzZXJfbWV0YWRhdGEiOnsiZW1haWwiOiJzdHVkZW50MTExQGV4YW1wbGUuY29tIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsInBob25lX3ZlcmlmaWVkIjpmYWxzZSwicm9sZSI6InN0dWRlbnQiLCJzdWIiOiIxZDUyNTY4Zi02NmZkLTQxOWYtOWQ4OS0yYzI1OTQyYTZiZDEifSwicm9sZSI6ImF1dGhlbnRpY2F0ZWQiLCJhYWwiOiJhYWwxIiwiYW1yIjpbeyJtZXRob2QiOiJwYXNzd29yZCIsInRpbWVzdGFtcCI6MTc1NjU4MDMzOX1dLCJzZXNzaW9uX2lkIjoiNDk4MTQ4NDYtNzBmZC00YTU3LThlMDAtZmM1YzMwZDY4MThkIiwiaXNfYW5vbnltb3VzIjpmYWxzZX0.RlyH1u83NfMJSsCqGIRHnJoyGXQtwT1vBbSZ-bYcAF4'; // Replace with actual user token

// Test user ID (should match one from create_badge_data.js)
const TEST_USER_ID = '550e8400-e29b-41d4-a716-446655440001';

/**
 * Make authenticated API request
 */
async function makeRequest(endpoint, method = 'GET', data = null) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {
        'Authorization': `Bearer ${TEST_USER_TOKEN}`,
        'Content-Type': 'application/json'
      }
    };

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return {
      success: true,
      status: response.status,
      data: response.data
    };
  } catch (error) {
    return {
      success: false,
      status: error.response?.status || 500,
      error: error.response?.data || error.message
    };
  }
}

/**
 * Test streak data endpoint
 */
async function testStreakData() {
  console.log('\n🔍 Testing Streak Data Endpoint...');
  console.log('GET /api/streak/data');
  
  const result = await makeRequest('/streak/data');
  
  if (result.success) {
    console.log('✅ Success!');
    console.log('Status:', result.status);
    console.log('Response Data:');
    console.log(JSON.stringify(result.data, null, 2));
    
    // Check if streak data contains expected fields
    const data = result.data.data;
    if (data.currentStreak !== undefined && data.totalPoints !== undefined) {
      console.log('✅ Streak data contains expected fields');
    } else {
      console.log('❌ Streak data missing expected fields');
    }
  } else {
    console.log('❌ Failed!');
    console.log('Status:', result.status);
    console.log('Error:', result.error);
  }
}

/**
 * Test badges endpoint
 */
async function testBadges() {
  console.log('\n🏆 Testing Badges Endpoint...');
  console.log('GET /api/streak/badges');
  
  const result = await makeRequest('/streak/badges');
  
  if (result.success) {
    console.log('✅ Success!');
    console.log('Status:', result.status);
    console.log('Response Data:');
    console.log(JSON.stringify(result.data, null, 2));
    
    // Check if badges data contains expected fields
    const data = result.data.data;
    if (data.earned_badges && data.badges_by_category) {
      console.log('✅ Badges data contains expected fields');
      console.log(`📊 Total earned badges: ${data.total_earned}`);
      console.log(`📊 Total available badges: ${data.total_badges}`);
      
      // Show earned badges
      if (data.earned_badges.length > 0) {
        console.log('\n🎖️ Earned Badges:');
        data.earned_badges.forEach(badge => {
          const badgeInfo = badge.achievement_badges;
          console.log(`  ${badgeInfo.badge_icon} ${badgeInfo.badge_name} (${badgeInfo.badge_category})`);
        });
      }
      
      // Show badges by category
      Object.keys(data.badges_by_category).forEach(category => {
        const categoryBadges = data.badges_by_category[category];
        if (categoryBadges.length > 0) {
          console.log(`\n📂 ${category.toUpperCase()} Badges:`);
          categoryBadges.forEach(badge => {
            const status = badge.is_earned ? '✅ EARNED' : '⏳ LOCKED';
            console.log(`  ${badge.badge_icon} ${badge.badge_name} - ${status} (${badge.progress}% progress)`);
          });
        }
      });
    } else {
      console.log('❌ Badges data missing expected fields');
    }
  } else {
    console.log('❌ Failed!');
    console.log('Status:', result.status);
    console.log('Error:', result.error);
  }
}

/**
 * Test badges by category
 */
async function testBadgesByCategory() {
  console.log('\n🏷️ Testing Badges by Category...');
  
  const categories = ['streak', 'academic', 'application', 'profile', 'special'];
  
  for (const category of categories) {
    console.log(`GET /api/streak/badges?category=${category}`);
    
    const result = await makeRequest(`/streak/badges?category=${category}`);
    
    if (result.success) {
      console.log(`✅ ${category.toUpperCase()} badges retrieved successfully`);
      const data = result.data.data;
      console.log(`   Found ${data.total_earned} earned badges in this category`);
    } else {
      console.log(`❌ Failed to get ${category} badges`);
      console.log('   Error:', result.error);
    }
  }
}

/**
 * Test goals endpoint
 */
async function testGoals() {
  console.log('\n🎯 Testing Goals Endpoint...');
  console.log('GET /api/streak/goals');
  
  const result = await makeRequest('/streak/goals');
  
  if (result.success) {
    console.log('✅ Success!');
    console.log('Status:', result.status);
    console.log('Response Data:');
    console.log(JSON.stringify(result.data, null, 2));
    
    // Check if goals data contains expected fields
    const data = result.data.data;
    if (data.goals && Array.isArray(data.goals)) {
      console.log('✅ Goals data contains expected fields');
      console.log(`📊 Total goals: ${data.total}`);
      console.log(`📊 Active goals: ${data.active}`);
      console.log(`📊 Completed goals: ${data.completed}`);
      
      // Show goals
      if (data.goals.length > 0) {
        console.log('\n🎯 User Goals:');
        data.goals.forEach(goal => {
          const status = goal.is_completed ? '✅ COMPLETED' : '⏳ IN PROGRESS';
          console.log(`  ${goal.goal_name} - ${status} (${goal.current_value}/${goal.target_value})`);
        });
      }
    } else {
      console.log('❌ Goals data missing expected fields');
    }
  } else {
    console.log('❌ Failed!');
    console.log('Status:', result.status);
    console.log('Error:', result.error);
  }
}

/**
 * Test activity logging
 */
async function testActivityLogging() {
  console.log('\n📝 Testing Activity Logging...');
  console.log('POST /api/streak/activity');
  
  const activityData = {
    activity_type: 'login',
    points: 10,
    metadata: {
      source: 'test_script',
      session_duration: 45
    }
  };
  
  const result = await makeRequest('/streak/activity', 'POST', activityData);
  
  if (result.success) {
    console.log('✅ Success!');
    console.log('Status:', result.status);
    console.log('Response Data:');
    console.log(JSON.stringify(result.data, null, 2));
    
    // Check if new badges were awarded
    const data = result.data.data;
    if (data.new_badges && data.new_badges.length > 0) {
      console.log('🎉 New badges awarded!');
      data.new_badges.forEach(badge => {
        console.log(`  ${badge.badge_icon} ${badge.badge_name} - ${badge.badge_description}`);
      });
    } else {
      console.log('ℹ️ No new badges awarded for this activity');
    }
  } else {
    console.log('❌ Failed!');
    console.log('Status:', result.status);
    console.log('Error:', result.error);
  }
}

/**
 * Test specific badge progress
 */
async function testBadgeProgress() {
  console.log('\n📊 Testing Badge Progress...');
  
  // First get all badges to find a badge ID
  const badgesResult = await makeRequest('/streak/badges');
  
  if (badgesResult.success) {
    const data = badgesResult.data.data;
    const allBadges = [];
    
    // Flatten all badges from categories
    Object.keys(data.badges_by_category).forEach(category => {
      allBadges.push(...data.badges_by_category[category]);
    });
    
    if (allBadges.length > 0) {
      const testBadge = allBadges[0];
      console.log(`GET /api/streak/badges/${testBadge.id}/progress`);
      
      const result = await makeRequest(`/streak/badges/${testBadge.id}/progress`);
      
      if (result.success) {
        console.log('✅ Success!');
        console.log('Status:', result.status);
        console.log('Response Data:');
        console.log(JSON.stringify(result.data, null, 2));
        
        // Check if progress data contains expected fields
        const progressData = result.data.data;
        if (progressData.badge && progressData.progress) {
          console.log('✅ Badge progress data contains expected fields');
          console.log(`📊 Badge: ${progressData.badge.badge_name}`);
          console.log(`📊 Progress: ${progressData.progress.current_progress}/${progressData.progress.target_progress} (${progressData.progress.progress_percentage}%)`);
          console.log(`📊 Status: ${progressData.is_earned ? 'EARNED' : 'IN PROGRESS'}`);
        } else {
          console.log('❌ Badge progress data missing expected fields');
        }
      } else {
        console.log('❌ Failed!');
        console.log('Status:', result.status);
        console.log('Error:', result.error);
      }
    } else {
      console.log('ℹ️ No badges available to test progress');
    }
  } else {
    console.log('❌ Failed to get badges for progress testing');
  }
}

/**
 * Main test function
 */
async function runAllTests() {
  console.log('🚀 Starting Badge API Tests...');
  console.log('=====================================');
  console.log(`Testing with user ID: ${TEST_USER_ID}`);
  console.log(`Base URL: ${BASE_URL}`);
  console.log('=====================================\n');
  
  try {
    // Run all tests
    await testStreakData();
    await testBadges();
    await testBadgesByCategory();
    await testGoals();
    await testActivityLogging();
    await testBadgeProgress();
    
    console.log('\n✅ All tests completed!');
    console.log('\n📋 Summary:');
    console.log('- Check the JSON responses above to see badge data');
    console.log('- Verify that badges are showing up in the responses');
    console.log('- Look for earned badges, progress percentages, and badge categories');
    
  } catch (error) {
    console.error('❌ Test execution failed:', error.message);
  }
}

/**
 * Quick test without authentication (for debugging)
 */
async function quickTest() {
  console.log('🔍 Quick Test (without authentication)...');
  
  try {
    const response = await axios.get(`${BASE_URL}/streak/badges`);
    console.log('✅ API is accessible');
    console.log('Status:', response.status);
    console.log('Response:', response.data);
  } catch (error) {
    console.log('❌ API test failed');
    console.log('Status:', error.response?.status);
    console.log('Error:', error.response?.data || error.message);
  }
}

// Export functions
module.exports = {
  runAllTests,
  quickTest,
  testStreakData,
  testBadges,
  testGoals,
  testActivityLogging,
  testBadgeProgress
};

// Run tests if called directly
if (require.main === module) {
  const command = process.argv[2];
  
  if (command === 'quick') {
    quickTest().then(() => process.exit(0));
  } else {
    runAllTests().then(() => process.exit(0));
  }
} 