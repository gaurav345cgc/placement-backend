const { supabaseAdmin } = require('./config/supabase');

async function getCorrectTestId() {
  console.log('🔍 Getting Correct Test IDs...\n');

  try {
    // 1. Get all test types
    console.log('1. Getting test types...');
    const { data: testTypes, error: testTypesError } = await supabaseAdmin
      .from('test_types')
      .select('*');

    if (testTypesError) {
      console.log('   ❌ Error fetching test types:', testTypesError.message);
      return;
    }

    console.log(`   ✅ Found ${testTypes.length} test types:`);
    testTypes.forEach((testType, index) => {
      console.log(`   ${index + 1}. ${testType.name} (ID: ${testType.id})`);
    });

    // 2. Get all mock tests
    console.log('\n2. Getting mock tests...');
    const { data: mockTests, error: mockTestsError } = await supabaseAdmin
      .from('mock_tests')
      .select('*');

    if (mockTestsError) {
      console.log('   ❌ Error fetching mock tests:', mockTestsError.message);
      return;
    }

    console.log(`   ✅ Found ${mockTests.length} mock tests:`);
    mockTests.forEach((mockTest, index) => {
      console.log(`   ${index + 1}. ${mockTest.title} (ID: ${mockTest.id})`);
      console.log(`      Test Type ID: ${mockTest.test_type_id}`);
      console.log(`      Status: ${mockTest.is_active ? 'Active' : 'Inactive'}`);
    });

    // 3. Show the difference
    console.log('\n📋 ID Comparison:');
    console.log('='.repeat(80));
    console.log('❌ WRONG ID (Test Type): c936d824-038e-476c-8169-e20a949fb04e');
    console.log('✅ CORRECT ID (Mock Test): ' + (mockTests[0]?.id || 'No mock tests found'));
    console.log('='.repeat(80));

    // 4. Show the correct payload
    if (mockTests.length > 0) {
      const correctMockTest = mockTests[0];
      console.log('\n🎯 Correct Payload for Starting Test Attempt:');
      console.log('POST http://localhost:3000/api/mock-tests/attempts/start');
      console.log('Content-Type: application/json');
      console.log('Authorization: Bearer <your_token>');
      console.log('\nBody:');
      console.log(JSON.stringify({
        test_id: correctMockTest.id
      }, null, 2));

      console.log('\n📝 Key Points:');
      console.log('   - Use mock_test.id (NOT test_type.id)');
      console.log('   - Mock test must be active (is_active: true)');
      console.log('   - User must not have exceeded max_attempts');
    }

  } catch (error) {
    console.error('❌ Error getting test IDs:', error);
  }
}

getCorrectTestId().catch(console.error); 