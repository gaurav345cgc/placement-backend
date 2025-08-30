const axios = require('axios');

// Configuration - UPDATE THESE VALUES
const BASE_URL = 'http://localhost:3000/api';
const AUTH_TOKEN = 'eyJhbGciOiJIUzI1NiIsImtpZCI6IitJaEttSTVaanF3anlHYTUiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL3hqbGRvcXZmbnN1cmFoZ2d1ZWxvLnN1cGFiYXNlLmNvL2F1dGgvdjEiLCJzdWIiOiIxZDUyNTY4Zi02NmZkLTQxOWYtOWQ4OS0yYzI1OTQyYTZiZDEiLCJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzU2NTgzOTM5LCJpYXQiOjE3NTY1ODAzMzksImVtYWlsIjoic3R1ZGVudDExMUBleGFtcGxlLmNvbSIsInBob25lIjoiIiwiYXBwX21ldGFkYXRhIjp7InByb3ZpZGVyIjoiZW1haWwiLCJwcm92aWRlcnMiOlsiZW1haWwiXX0sInVzZXJfbWV0YWRhdGEiOnsiZW1haWwiOiJzdHVkZW50MTExQGV4YW1wbGUuY29tIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsInBob25lX3ZlcmlmaWVkIjpmYWxzZSwicm9sZSI6InN0dWRlbnQiLCJzdWIiOiIxZDUyNTY4Zi02NmZkLTQxOWYtOWQ4OS0yYzI1OTQyYTZiZDEifSwicm9sZSI6ImF1dGhlbnRpY2F0ZWQiLCJhYWwiOiJhYWwxIiwiYW1yIjpbeyJtZXRob2QiOiJwYXNzd29yZCIsInRpbWVzdGFtcCI6MTc1NjU4MDMzOX1dLCJzZXNzaW9uX2lkIjoiNDk4MTQ4NDYtNzBmZC00YTU3LThlMDAtZmM1YzMwZDY4MThkIiwiaXNfYW5vbnltb3VzIjpmYWxzZX0.RlyH1u83NfMJSsCqGIRHnJoyGXQtwT1vBbSZ-bYcAF4'; // Replace with your actual token

// Headers for authenticated requests
const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${AUTH_TOKEN}`
};

// Sample events to create
const sampleEvents = [
  {
    event_type: 'interview_scheduled',
    title: 'Technical Interview - Google',
    description: 'Final round technical interview for Software Engineer position',
    start_date: '2024-02-15T14:00:00Z',
    end_date: '2024-02-15T15:00:00Z',
    all_day: false,
    location: 'Google Meet',
    company_name: 'Google',
    job_title: 'Software Engineer',
    interview_type: 'technical',
    priority: 'high',
    color: '#EF4444',
    reminder_minutes: 30
  },
  {
    event_type: 'application_deadline',
    title: 'Microsoft Application Deadline',
    description: 'Submit application for Microsoft Summer Internship',
    start_date: '2024-02-20T23:59:59Z',
    all_day: true,
    company_name: 'Microsoft',
    job_title: 'Software Engineering Intern',
    priority: 'urgent',
    color: '#DC2626',
    reminder_minutes: 1440 // 24 hours before
  },
  {
    event_type: 'test_date',
    title: 'Coding Assessment - Amazon',
    description: 'Online coding test for Amazon SDE position',
    start_date: '2024-02-18T10:00:00Z',
    end_date: '2024-02-18T12:00:00Z',
    all_day: false,
    location: 'HackerRank Platform',
    company_name: 'Amazon',
    job_title: 'Software Development Engineer',
    test_name: 'Amazon Coding Assessment',
    priority: 'high',
    color: '#FF6B35',
    reminder_minutes: 60
  },
  {
    event_type: 'reminder',
    title: 'Update Resume',
    description: 'Update resume with latest projects and achievements',
    start_date: '2024-02-12T09:00:00Z',
    all_day: true,
    priority: 'medium',
    color: '#10B981',
    reminder_minutes: 120
  },
  {
    event_type: 'goal_deadline',
    title: 'Complete 50 LeetCode Problems',
    description: 'Target: Solve 50 medium/hard problems on LeetCode',
    start_date: '2024-03-01T23:59:59Z',
    all_day: true,
    priority: 'high',
    color: '#8B5CF6',
    reminder_minutes: 2880 // 48 hours before
  }
];

// Function to create a single event
const createEvent = async (eventData, index) => {
  try {
    console.log(`Creating event ${index + 1}: ${eventData.title}...`);
    
    const response = await axios.post(`${BASE_URL}/calendar/events`, eventData, { headers });
    
    console.log(`✅ Event ${index + 1} created successfully!`);
    console.log(`   ID: ${response.data.data.id}`);
    console.log(`   Type: ${response.data.data.event_type}`);
    console.log(`   Title: ${response.data.data.title}`);
    console.log('');
    
    return response.data.data;
  } catch (error) {
    console.error(`❌ Error creating event ${index + 1}:`, error.response?.data || error.message);
    console.log('');
    return null;
  }
};

// Function to get all events
const getAllEvents = async () => {
  try {
    console.log('📅 Fetching all calendar events...');
    
    const response = await axios.get(`${BASE_URL}/calendar/events`, { headers });
    
    console.log(`✅ Found ${response.data.data.events.length} events:`);
    response.data.data.events.forEach((event, index) => {
      console.log(`   ${index + 1}. ${event.title} (${event.event_type}) - ${event.start_date}`);
    });
    console.log('');
    
    return response.data.data.events;
  } catch (error) {
    console.error('❌ Error fetching events:', error.response?.data || error.message);
    return [];
  }
};

// Main function
const main = async () => {
  console.log('🚀 Calendar Events Creation Script\n');
  
  // Check if AUTH_TOKEN is set
  if (AUTH_TOKEN === 'YOUR_AUTH_TOKEN_HERE') {
    console.log('❌ Please update the AUTH_TOKEN in this file with your actual authentication token.');
    console.log('   You can get a token by logging in through the auth API.\n');
    return;
  }
  
  console.log('Creating sample calendar events...\n');
  
  // Create all sample events
  const createdEvents = [];
  for (let i = 0; i < sampleEvents.length; i++) {
    const event = await createEvent(sampleEvents[i], i);
    if (event) {
      createdEvents.push(event);
    }
  }
  
  console.log(`📊 Summary: Created ${createdEvents.length} out of ${sampleEvents.length} events\n`);
  
  // Fetch all events to verify
  await getAllEvents();
  
  console.log('🎉 Script completed!');
  console.log('\nNext steps:');
  console.log('1. Check your calendar to see the created events');
  console.log('2. Use the API endpoints to manage your events');
  console.log('3. Check the CALENDAR_EVENTS_API.md file for full documentation');
};

// Run the script
main().catch(console.error); 