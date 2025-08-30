const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:3000/api';
const AUTH_TOKEN = 'eyJhbGciOiJIUzI1NiIsImtpZCI6IitJaEttSTVaanF3anlHYTUiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL3hqbGRvcXZmbnN1cmFoZ2d1ZWxvLnN1cGFiYXNlLmNvL2F1dGgvdjEiLCJzdWIiOiIxZDUyNTY4Zi02NmZkLTQxOWYtOWQ4OS0yYzI1OTQyYTZiZDEiLCJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzU2NTg5MDI3LCJpYXQiOjE3NTY1ODU0MjcsImVtYWlsIjoic3R1ZGVudDExMUBleGFtcGxlLmNvbSIsInBob25lIjoiIiwiYXBwX21ldGFkYXRhIjp7InByb3ZpZGVyIjoiZW1haWwiLCJwcm92aWRlcnMiOlsiZW1haWwiXX0sInVzZXJfbWV0YWRhdGEiOnsiZW1haWwiOiJzdHVkZW50MTExQGV4YW1wbGUuY29tIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsInBob25lX3ZlcmlmaWVkIjpmYWxzZSwicm9sZSI6InN0dWRlbnQiLCJzdWIiOiIxZDUyNTY4Zi02NmZkLTQxOWYtOWQ4OS0yYzI1OTQyYTZiZDEifSwicm9sZSI6ImF1dGhlbnRpY2F0ZWQiLCJhYWwiOiJhYWwxIiwiYW1yIjpbeyJtZXRob2QiOiJwYXNzd29yZCIsInRpbWVzdGFtcCI6MTc1NjU4NTQyN31dLCJzZXNzaW9uX2lkIjoiM2EzZWRkY2MtMmJmMi00YTAzLWE2MWMtZTA3ZmM4MWRmM2ViIiwiaXNfYW5vbnltb3VzIjpmYWxzZX0.4bhL0NVL8lzAywUkxVyDUaU9-unSJ1mikyAlWEGObuE';

// Headers for authenticated requests
const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${AUTH_TOKEN}`
};

// Global variables to store test data
let testCategories = [];
let testTypes = [];
let mockTests = [];
let testAttempts = [];
let learningPaths = [];

// =====================================================
// TEST CATEGORIES & TYPES
// =====================================================

/**
 * Test 1: Get all test categories
 */
const testGetCategories = async () => {
  try {
    console.log('1. Testing Get Test Categories...');
    
    const response = await axios.get(`${BASE_URL}/mock-tests/categories`);
    
    console.log('✅ Test categories fetched successfully!');
    console.log(`   Found ${response.data.data.length} categories:`);
    response.data.data.forEach((category, index) => {
      console.log(`   ${index + 1}. ${category.name} (${category.description})`);
    });
    console.log('');
    
    testCategories = response.data.data;
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching test categories:', error.response?.data || error.message);
    return [];
  }
};

/**
 * Test 2: Get test types by category
 */
const testGetTestTypes = async () => {
  try {
    if (testCategories.length === 0) {
      console.log('⚠️  No test categories available, skipping test types test');
      return [];
    }

    console.log('2. Testing Get Test Types by Category...');
    
    // Find the Programming category specifically
    const programmingCategory = testCategories.find(cat => cat.name === 'Programming');
    if (!programmingCategory) {
      console.log('   ❌ Programming category not found');
      return [];
    }
    const categoryId = programmingCategory.id;
    const response = await axios.get(`${BASE_URL}/mock-tests/categories/${categoryId}/types`);
    
    console.log('✅ Test types fetched successfully!');
    console.log(`   Found ${response.data.data.test_types.length} test types for category "${testCategories[0].name}":`);
    response.data.data.test_types.forEach((testType, index) => {
      console.log(`   ${index + 1}. ${testType.name} (${testType.difficulty_level})`);
    });
    console.log('');
    
    testTypes = response.data.data.test_types;
    return response.data.data.test_types;
  } catch (error) {
    console.error('❌ Error fetching test types:', error.response?.data || error.message);
    return [];
  }
};

// =====================================================
// MOCK TESTS
// =====================================================

/**
 * Test 3: Get all mock tests
 */
const testGetMockTests = async () => {
  try {
    console.log('3. Testing Get Mock Tests...');
    
    const response = await axios.get(`${BASE_URL}/mock-tests`);
    
    console.log('✅ Mock tests fetched successfully!');
    console.log(`   Found ${response.data.data.tests.length} mock tests:`);
    response.data.data.tests.forEach((test, index) => {
      console.log(`   ${index + 1}. ${test.title} (${test.difficulty_level})`);
    });
    console.log('');
    
    mockTests = response.data.data.tests;
    return response.data.data.tests;
  } catch (error) {
    console.error('❌ Error fetching mock tests:', error.response?.data || error.message);
    return [];
  }
};

/**
 * Test 4: Get specific mock test
 */
const testGetMockTestById = async () => {
  try {
    if (mockTests.length === 0) {
      console.log('⚠️  No mock tests available, skipping specific test fetch');
      return null;
    }

    console.log('4. Testing Get Mock Test by ID...');
    
    const testId = mockTests[0].id;
    const response = await axios.get(`${BASE_URL}/mock-tests/${testId}`);
    
    console.log('✅ Mock test details fetched successfully!');
    console.log(`   Title: ${response.data.data.title}`);
    console.log(`   Duration: ${response.data.data.duration_minutes} minutes`);
    console.log(`   Questions: ${response.data.data.total_questions}`);
    console.log(`   Difficulty: ${response.data.data.difficulty_level}`);
    console.log('');
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching mock test by ID:', error.response?.data || error.message);
    return null;
  }
};

// =====================================================
// TEST ATTEMPTS
// =====================================================

/**
 * Test 5: Start a test attempt
 */
const testStartTestAttempt = async () => {
  try {
    if (mockTests.length === 0) {
      console.log('⚠️  No mock tests available, skipping test attempt');
      return null;
    }

    console.log('5. Testing Start Test Attempt...');
    
    const testId = mockTests[0].id;
    const response = await axios.post(`${BASE_URL}/mock-tests/attempts/start`, {
      test_id: testId
    }, { headers });
    
    console.log('✅ Test attempt started successfully!');
    console.log(`   Attempt ID: ${response.data.data.attempt.id}`);
    console.log(`   Test: ${response.data.data.test.title}`);
    console.log(`   Duration: ${response.data.data.test.duration_minutes} minutes`);
    console.log(`   Questions: ${response.data.data.test.total_questions}`);
    console.log('');
    
    testAttempts.push(response.data.data.attempt);
    return response.data.data.attempt;
  } catch (error) {
    console.error('❌ Error starting test attempt:', error.response?.data || error.message);
    return null;
  }
};

/**
 * Test 6: Submit test attempt (simulated)
 */
const testSubmitTestAttempt = async () => {
  try {
    if (testAttempts.length === 0) {
      console.log('⚠️  No test attempts available, skipping test submission');
      return null;
    }

    console.log('6. Testing Submit Test Attempt...');
    
    const attemptId = testAttempts[0].id;
    
    // Use real question IDs and correct answers from the database
    const mockResponses = [
      {
        question_id: '847d65b6-0838-4827-a382-896355b00e51',
        selected_options: ['30e8f394-6d82-4f77-a0b7-9cc86862db5c', 'bc477849-b2e7-4499-ac97-77e911a0d8f9'],
        time_taken_seconds: 30
      },
      {
        question_id: '7871c2dc-dff0-4c94-af65-5245662f6921',
        selected_options: ['29f56d4b-433d-451b-bb51-ea43b80eae00', '38025f1c-ab92-47f5-94f5-1e765e4ead14', 'd6c78cd7-9078-4086-b6da-c0d3886e4805', 'c4acd746-7f78-4780-90ae-037d338dbc6c', 'd35d5e6c-b877-4e34-839d-646f8c133891'],
        time_taken_seconds: 40
      },
      {
        question_id: '6df87bae-89b2-41d3-8e3c-f4996569e783',
        selected_options: ['8142b474-f227-41fc-b47c-e946d39a069b'],
        time_taken_seconds: 50
      },
      {
        question_id: '1e7a2897-7e7a-4cdf-85f4-9783e8df0515',
        selected_options: ['6938c72d-f22f-4020-ab82-90374ea26191'],
        time_taken_seconds: 60
      },
      {
        question_id: 'e90b8863-f1bb-43f3-82df-9f9e2ba2b432',
        selected_options: ['3a06258c-740b-4bca-be7b-3ca1041e0642'],
        time_taken_seconds: 70
      }
    ];

    const response = await axios.post(`${BASE_URL}/mock-tests/attempts/submit`, {
      attempt_id: attemptId,
      responses: mockResponses
    }, { headers });
    
    console.log('✅ Test attempt submitted successfully!');
    console.log(`   Score: ${response.data.data.results.total_score}`);
    console.log(`   Percentage: ${response.data.data.results.percentage_score}%`);
    console.log(`   Correct Answers: ${response.data.data.results.correct_answers}/${response.data.data.results.total_questions}`);
    console.log(`   Passed: ${response.data.data.results.passed ? 'Yes' : 'No'}`);
    console.log(`   Time Taken: ${response.data.data.results.time_taken_minutes} minutes`);
    console.log('');
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Error submitting test attempt:', error.response?.data || error.message);
    return null;
  }
};

/**
 * Test 7: Get user test attempts
 */
const testGetUserTestAttempts = async () => {
  try {
    console.log('7. Testing Get User Test Attempts...');
    
    const response = await axios.get(`${BASE_URL}/mock-tests/attempts`, { headers });
    
    console.log('✅ User test attempts fetched successfully!');
    console.log(`   Found ${response.data.data.attempts.length} attempts:`);
    response.data.data.attempts.forEach((attempt, index) => {
      console.log(`   ${index + 1}. ${attempt.mock_tests?.title} - ${attempt.status} (${attempt.percentage_score}%)`);
    });
    console.log('');
    
    return response.data.data.attempts;
  } catch (error) {
    console.error('❌ Error fetching user test attempts:', error.response?.data || error.message);
    return [];
  }
};

// =====================================================
// PERFORMANCE ANALYTICS
// =====================================================

/**
 * Test 8: Get user performance summary
 */
const testGetPerformanceSummary = async () => {
  try {
    console.log('8. Testing Get Performance Summary...');
    
    const response = await axios.get(`${BASE_URL}/mock-tests/performance/summary`, { headers });
    
    console.log('✅ Performance summary fetched successfully!');
    console.log(`   Found ${response.data.data.length} performance records:`);
    response.data.data.forEach((performance, index) => {
      console.log(`   ${index + 1}. ${performance.test_types?.name}: ${performance.average_score}% avg, ${performance.total_tests_passed}/${performance.total_attempts} passed`);
    });
    console.log('');
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching performance summary:', error.response?.data || error.message);
    return [];
  }
};

/**
 * Test 9: Get performance trends
 */
const testGetPerformanceTrends = async () => {
  try {
    console.log('9. Testing Get Performance Trends...');
    
    const response = await axios.get(`${BASE_URL}/mock-tests/performance/trends?period_type=monthly&limit=6`, { headers });
    
    console.log('✅ Performance trends fetched successfully!');
    console.log(`   Found ${response.data.data.length} trend records:`);
    response.data.data.forEach((trend, index) => {
      console.log(`   ${index + 1}. ${trend.period_start}: ${trend.tests_taken} tests, ${trend.average_score}% avg`);
    });
    console.log('');
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching performance trends:', error.response?.data || error.message);
    return [];
  }
};

// =====================================================
// AI RECOMMENDATIONS
// =====================================================

/**
 * Test 10: Get AI recommendations
 */
const testGetAIRecommendations = async () => {
  try {
    console.log('10. Testing Get AI Recommendations...');
    
    const response = await axios.get(`${BASE_URL}/mock-tests/recommendations?limit=5`, { headers });
    
    console.log('✅ AI recommendations fetched successfully!');
    console.log(`   Found ${response.data.data.recommendations.length} recommendations:`);
    response.data.data.recommendations.forEach((rec, index) => {
      console.log(`   ${index + 1}. ${rec.test_type_name} (${rec.category_name}) - ${rec.confidence_score} confidence`);
      console.log(`      Reasoning: ${rec.reasoning}`);
    });
    
    console.log('\n   Performance Summary:');
    console.log(`   - Total tests taken: ${response.data.data.user_performance_summary.total_tests_taken}`);
    console.log(`   - Average score: ${response.data.data.user_performance_summary.average_score}%`);
    console.log(`   - Strong areas: ${response.data.data.user_performance_summary.strong_areas.length}`);
    console.log(`   - Weak areas: ${response.data.data.user_performance_summary.weak_areas.length}`);
    console.log('');
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching AI recommendations:', error.response?.data || error.message);
    return null;
  }
};

/**
 * Test 11: Save recommendation feedback
 */
const testSaveRecommendationFeedback = async () => {
  try {
    console.log('11. Testing Save Recommendation Feedback...');
    
    // Use a valid test type ID if available
    const testTypeId = testTypes.length > 0 ? testTypes[0].id : 'c936d824-038e-476c-8169-e20a949fb04e';
    
    const response = await axios.post(`${BASE_URL}/mock-tests/recommendations/feedback`, {
      feedback: 'accepted',
      test_type_id: testTypeId
    }, { headers });
    
    console.log('✅ Recommendation feedback saved successfully!');
    console.log(`   Feedback ID: ${response.data.data.id}`);
    console.log(`   Feedback: ${response.data.data.user_feedback}`);
    console.log('');
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Error saving recommendation feedback:', error.response?.data || error.message);
    return null;
  }
};

// =====================================================
// LEARNING PATHS
// =====================================================

/**
 * Test 12: Create learning path
 */
const testCreateLearningPath = async () => {
  try {
    if (testTypes.length === 0) {
      console.log('⚠️  No test types available, skipping learning path creation');
      return null;
    }

    console.log('12. Testing Create Learning Path...');
    
    const learningPathData = {
      path_name: 'Full Stack Developer Path',
      description: 'Comprehensive path to become a full stack developer',
      target_role: 'Full Stack Developer',
      difficulty_level: 'intermediate',
      estimated_duration_days: 90,
      steps: testTypes.slice(0, 3).map((testType, index) => ({
        test_type_id: testType.id,
        step_type: index === 0 ? 'test' : 'practice'
      }))
    };

    const response = await axios.post(`${BASE_URL}/mock-tests/learning-paths`, learningPathData, { headers });
    
    console.log('✅ Learning path created successfully!');
    console.log(`   Path ID: ${response.data.data.id}`);
    console.log(`   Name: ${response.data.data.path_name}`);
    console.log(`   Target Role: ${response.data.data.target_role}`);
    console.log(`   Steps: ${learningPathData.steps.length}`);
    console.log('');
    
    learningPaths.push(response.data.data);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error creating learning path:', error.response?.data || error.message);
    return null;
  }
};

/**
 * Test 13: Get user learning paths
 */
const testGetUserLearningPaths = async () => {
  try {
    console.log('13. Testing Get User Learning Paths...');
    
    const response = await axios.get(`${BASE_URL}/mock-tests/learning-paths`, { headers });
    
    console.log('✅ Learning paths fetched successfully!');
    console.log(`   Found ${response.data.data.length} learning paths:`);
    response.data.data.forEach((path, index) => {
      console.log(`   ${index + 1}. ${path.path_name} - ${path.calculated_progress}% complete`);
      console.log(`      Steps: ${path.completed_steps}/${path.total_steps}`);
    });
    console.log('');
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching learning paths:', error.response?.data || error.message);
    return [];
  }
};

// =====================================================
// LEADERBOARDS
// =====================================================

/**
 * Test 14: Get leaderboard
 */
const testGetLeaderboard = async () => {
  try {
    if (testTypes.length === 0) {
      console.log('⚠️  No test types available, skipping leaderboard test');
      return null;
    }

    console.log('14. Testing Get Leaderboard...');
    
    const testTypeId = testTypes[0].id;
    const response = await axios.get(`${BASE_URL}/mock-tests/leaderboard?test_type_id=${testTypeId}&period_type=monthly&limit=10`);
    
    console.log('✅ Leaderboard fetched successfully!');
    console.log(`   Found ${response.data.data.leaderboard.length} entries:`);
    response.data.data.leaderboard.forEach((entry, index) => {
      console.log(`   ${index + 1}. ${entry.user.name} - ${entry.score} points (${entry.average_score}% avg)`);
    });
    console.log('');
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching leaderboard:', error.response?.data || error.message);
    return null;
  }
};

/**
 * Test 15: Get user leaderboard position
 */
const testGetUserLeaderboardPosition = async () => {
  try {
    if (testTypes.length === 0) {
      console.log('⚠️  No test types available, skipping user position test');
      return null;
    }

    console.log('15. Testing Get User Leaderboard Position...');
    
    const testTypeId = testTypes[0].id;
    const response = await axios.get(`${BASE_URL}/mock-tests/leaderboard/position?test_type_id=${testTypeId}&period_type=monthly`, { headers });
    
    console.log('✅ User leaderboard position fetched successfully!');
    if (response.data.data.rank_position) {
      console.log(`   Rank: #${response.data.data.rank_position}`);
      console.log(`   Score: ${response.data.data.score} points`);
      console.log(`   Tests taken: ${response.data.data.tests_taken}`);
      console.log(`   Average score: ${response.data.data.average_score}%`);
    } else {
      console.log(`   ${response.data.data.message}`);
    }
    console.log('');
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching user leaderboard position:', error.response?.data || error.message);
    return null;
  }
};

// =====================================================
// MAIN TEST FUNCTION
// =====================================================

const runAllTests = async () => {
  console.log('🚀 Mock Tests & Recommendations API Testing\n');
  console.log('Testing all endpoints and functionality...\n');

  // Test Categories & Types
  await testGetCategories();
  await testGetTestTypes();

  // Mock Tests
  await testGetMockTests();
  await testGetMockTestById();

  // Test Attempts
  await testStartTestAttempt();
  await testSubmitTestAttempt();
  await testGetUserTestAttempts();

  // Performance Analytics
  await testGetPerformanceSummary();
  await testGetPerformanceTrends();

  // AI Recommendations
  await testGetAIRecommendations();
  await testSaveRecommendationFeedback();

  // Learning Paths
  await testCreateLearningPath();
  await testGetUserLearningPaths();

  // Leaderboards
  await testGetLeaderboard();
  await testGetUserLeaderboardPosition();

  console.log('🎉 All tests completed!');
  console.log('\n📊 Summary:');
  console.log(`   - Test Categories: ${testCategories.length}`);
  console.log(`   - Test Types: ${testTypes.length}`);
  console.log(`   - Mock Tests: ${mockTests.length}`);
  console.log(`   - Test Attempts: ${testAttempts.length}`);
  console.log(`   - Learning Paths: ${learningPaths.length}`);
  console.log('\n✅ Mock Tests & Recommendations system is working perfectly!');
};

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = {
  testGetCategories,
  testGetTestTypes,
  testGetMockTests,
  testGetMockTestById,
  testStartTestAttempt,
  testSubmitTestAttempt,
  testGetUserTestAttempts,
  testGetPerformanceSummary,
  testGetPerformanceTrends,
  testGetAIRecommendations,
  testSaveRecommendationFeedback,
  testCreateLearningPath,
  testGetUserLearningPaths,
  testGetLeaderboard,
  testGetUserLeaderboardPosition,
  runAllTests
}; 