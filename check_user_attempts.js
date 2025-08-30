const { supabaseAdmin } = require('./config/supabase');

async function checkUserAttempts() {
  console.log('🔍 Checking User Test Attempts...\n');

  try {
    const userId = '1d52568f-66fd-419f-9d89-2c25942a6bd1'; // From the JWT token
    const mockTestId = '73dfa015-bc20-4cdd-a8f3-40f3233d2dd5';

    // 1. Get user's test attempts for this specific test
    console.log('1. Getting user test attempts...');
    const { data: attempts, error: attemptsError } = await supabaseAdmin
      .from('test_attempts')
      .select('*')
      .eq('user_id', userId)
      .eq('test_id', mockTestId)
      .order('attempt_number', { ascending: false });

    if (attemptsError) {
      console.log('   ❌ Error fetching attempts:', attemptsError.message);
      return;
    }

    console.log(`   ✅ Found ${attempts.length} attempts for this test:`);
    attempts.forEach((attempt, index) => {
      console.log(`   ${index + 1}. Attempt #${attempt.attempt_number} - ${attempt.status} (${attempt.percentage_score || 0}%)`);
      console.log(`      Started: ${attempt.start_time}`);
      console.log(`      Ended: ${attempt.end_time || 'Not finished'}`);
    });

    // 2. Get the mock test details
    console.log('\n2. Getting mock test details...');
    const { data: mockTest, error: mockTestError } = await supabaseAdmin
      .from('mock_tests')
      .select('*')
      .eq('id', mockTestId)
      .single();

    if (mockTestError) {
      console.log('   ❌ Error fetching mock test:', mockTestError.message);
      return;
    }

    console.log(`   ✅ Mock Test: ${mockTest.title}`);
    console.log(`   Max Attempts: ${mockTest.max_attempts}`);
    console.log(`   Current Attempts: ${attempts.length}`);

    // 3. Check if user can start a new attempt
    const canStartNewAttempt = attempts.length < mockTest.max_attempts;
    console.log(`\n📊 Can Start New Attempt: ${canStartNewAttempt ? '✅ YES' : '❌ NO'}`);

    if (!canStartNewAttempt) {
      console.log('\n🔧 Options to fix this:');
      console.log('   1. Reset user attempts (delete existing attempts)');
      console.log('   2. Increase max_attempts for this test');
      console.log('   3. Create a new mock test instance');
      
      // Ask if user wants to reset attempts
      console.log('\n💡 To reset attempts, run this SQL in Supabase:');
      console.log(`DELETE FROM test_attempts WHERE user_id = '${userId}' AND test_id = '${mockTestId}';`);
    } else {
      console.log('\n✅ User can start a new test attempt!');
      console.log('\n🎯 Correct Request:');
      console.log('POST http://localhost:3000/api/mock-tests/attempts/start');
      console.log('Body:');
      console.log(JSON.stringify({
        test_id: mockTestId
      }, null, 2));
    }

  } catch (error) {
    console.error('❌ Error checking user attempts:', error);
  }
}

checkUserAttempts().catch(console.error); 