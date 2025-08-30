const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';
const AUTH_TOKEN = 'eyJhbGciOiJIUzI1NiIsImtpZCI6IitJaEttSTVaanF3anlHYTUiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL3hqbGRvcXZmbnN1cmFoZ2d1ZWxvLnN1cGFiYXNlLmNvL2F1dGgvdjEiLCJzdWIiOiIxZDUyNTY4Zi02NmZkLTQxOWYtOWQ4OS0yYzI1OTQyYTZiZDEiLCJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzU2NTgzOTM5LCJpYXQiOjE3NTY1ODAzMzksImVtYWlsIjoic3R1ZGVudDExMUBleGFtcGxlLmNvbSIsInBob25lIjoiIiwiYXBwX21ldGFkYXRhIjp7InByb3ZpZGVyIjoiZW1haWwiLCJwcm92aWRlcnMiOlsiZW1haWwiXX0sInVzZXJfbWV0YWRhdGEiOnsiZW1haWwiOiJzdHVkZW50MTExQGV4YW1wbGUuY29tIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsInBob25lX3ZlcmlmaWVkIjpmYWxzZSwicm9sZSI6InN0dWRlbnQiLCJzdWIiOiIxZDUyNTY4Zi02NmZkLTQxOWYtOWQ4OS0yYzI1OTQyYTZiZDEifSwicm9sZSI6ImF1dGhlbnRpY2F0ZWQiLCJhYWwiOiJhYWwxIiwiYW1yIjpbeyJtZXRob2QiOiJwYXNzd29yZCIsInRpbWVzdGFtcCI6MTc1NjU4MDMzOX1dLCJzZXNzaW9uX2lkIjoiNDk4MTQ4NDYtNzBmZC00YTU3LThlMDAtZmM1YzMwZDY4MThkIiwiaXNfYW5vbnltb3VzIjpmYWxzZX0.RlyH1u83NfMJSsCqGIRHnJoyGXQtwT1vBbSZ-bYcAF4';

const headers = {
  'Authorization': `Bearer ${AUTH_TOKEN}`,
  'Content-Type': 'application/json'
};

async function testEndpoint(method, url, data = null) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${url}`,
      headers,
      data
    };
    
    console.log(`\n🔍 Testing: ${method} ${url}`);
    const response = await axios(config);
    
    console.log(`✅ Status: ${response.status}`);
    console.log(`📊 Response:`, JSON.stringify(response.data, null, 2));
    
    return { success: true, data: response.data };
  } catch (error) {
    console.log(`❌ Error: ${error.response?.status || error.code}`);
    console.log(`📝 Message: ${error.response?.data?.message || error.message}`);
    return { success: false, error: error.response?.data || error.message };
  }
}

async function runAllTests() {
  console.log('🚀 Testing All Streak Achievement Endpoints\n');
  
  // Test GET endpoints
  await testEndpoint('GET', '/streak/data');
  await testEndpoint('GET', '/streak/badges');
  await testEndpoint('GET', '/streak/badges?category=streak');
  await testEndpoint('GET', '/streak/goals');
  await testEndpoint('GET', '/streak/activities');
  
  // Test POST endpoints
  await testEndpoint('POST', '/streak/activity', {
    activity_type: 'login',
    points: 10,
    metadata: { source: 'postman_test' }
  });
  
  console.log('\n🎉 All tests completed!');
}

// Run tests
runAllTests().catch(console.error); 