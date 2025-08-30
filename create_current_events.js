const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:3000/api';
const AUTH_TOKEN = 'eyJhbGciOiJIUzI1NiIsImtpZCI6IitJaEttSTVaanF3anlHYTUiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL3hqbGRvcXZmbnN1cmFoZ2d1ZWxvLnN1cGFiYXNlLmNvL2F1dGgvdjEiLCJzdWIiOiIxZDUyNTY4Zi02NmZkLTQxOWYtOWQ4OS0yYzI1OTQyYTZiZDEiLCJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzU2NTgzOTM5LCJpYXQiOjE3NTY1ODAzMzksImVtYWlsIjoic3R1ZGVudDExMUBleGFtcGxlLmNvbSIsInBob25lIjoiIiwiYXBwX21ldGFkYXRhIjp7InByb3ZpZGVyIjoiZW1haWwiLCJwcm92aWRlcnMiOlsiZW1haWwiXX0sInVzZXJfbWV0YWRhdGEiOnsiZW1haWwiOiJzdHVkZW50MTExQGV4YW1wbGUuY29tIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsInBob25lX3ZlcmlmaWVkIjpmYWxzZSwicm9sZSI6InN0dWRlbnQiLCJzdWIiOiIxZDUyNTY4Zi02NmZkLTQxOWYtOWQ4OS0yYzI1OTQyYTZiZDEifSwicm9sZSI6ImF1dGhlbnRpY2F0ZWQiLCJhYWwiOiJhYWwxIiwiYW1yIjpbeyJtZXRob2QiOiJwYXNzd29yZCIsInRpbWVzdGFtcCI6MTc1NjU4MDMzOX1dLCJzZXNzaW9uX2lkIjoiNDk4MTQ4NDYtNzBmZC00YTU3LThlMDAtZmM1YzMwZDY4MThkIiwiaXNfYW5vbnltb3VzIjpmYWxzZX0.RlyH1u83NfMJSsCqGIRHnJoyGXQtwT1vBbSZ-bYcAF4';

// Headers for authenticated requests
const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${AUTH_TOKEN}`
};

const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const tomorrow = new Date(today);
tomorrow.setDate(tomorrow.getDate() + 1);
const nextWeek = new Date(today);
nextWeek.setDate(nextWeek.getDate() + 7);

// Current events to create
const currentEvents = [
  {
    event_type: 'reminder',
    title: 'Today\'s Task - Review Resume',
    description: 'Review and update resume for upcoming applications',
    start_date: today.toISOString(),
    all_day: true,
    priority: 'medium',
    color: '#10B981',
    reminder_minutes: 0
  },
  {
    event_type: 'interview_scheduled',
    title: 'Tomorrow\'s Interview - Apple',
    description: 'Phone interview with Apple for iOS Developer position',
    start_date: tomorrow.toISOString().replace('T00:00:00.000Z', 'T14:00:00.000Z'),
    end_date: tomorrow.toISOString().replace('T00:00:00.000Z', 'T15:00:00.000Z'),
    all_day: false,
    location: 'Apple FaceTime',
    company_name: 'Apple',
    job_title: 'iOS Developer',
    interview_type: 'phone',
    priority: 'high',
    color: '#000000',
    reminder_minutes: 30
  },
  {
    event_type: 'application_deadline',
    title: 'Next Week Deadline - Tesla',
    description: 'Submit application for Tesla Software Engineer position',
    start_date: nextWeek.toISOString().replace('T00:00:00.000Z', 'T23:59:59.000Z'),
    all_day: true,
    company_name: 'Tesla',
    job_title: 'Software Engineer',
    priority: 'urgent',
    color: '#DC2626',
    reminder_minutes: 1440 // 24 hours before
  },
  {
    event_type: 'test_date',
    title: 'This Afternoon - Coding Test',
    description: 'HackerRank coding test for startup company',
    start_date: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 16, 0, 0).toISOString(),
    end_date: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 18, 0, 0).toISOString(),
    all_day: false,
    location: 'HackerRank Platform',
    company_name: 'Tech Startup',
    job_title: 'Full Stack Developer',
    test_name: 'Technical Assessment',
    priority: 'high',
    color: '#FF6B35',
    reminder_minutes: 15
  }
];

// Function to create a single event
const createEvent = async (eventData, index) => {
  try {
    console.log(`Creating current event ${index + 1}: ${eventData.title}...`);
    
    const response = await axios.post(`${BASE_URL}/calendar/events`, eventData, { headers });
    
    console.log(`✅ Current event ${index + 1} created successfully!`);
    console.log(`   ID: ${response.data.data.id}`);
    console.log(`   Type: ${response.data.data.event_type}`);
    console.log(`   Title: ${response.data.data.title}`);
    console.log(`   Date: ${response.data.data.start_date}`);
    console.log('');
    
    return response.data.data;
  } catch (error) {
    console.error(`❌ Error creating current event ${index + 1}:`, error.response?.data || error.message);
    console.log('');
    return null;
  }
};

// Function to test today's events
const getTodaysEvents = async () => {
  try {
    console.log('📅 Testing Today\'s Events...');
    
    const response = await axios.get(`${BASE_URL}/calendar/events/today`, { headers });
    
    console.log(`✅ Today's events found: ${response.data.data.events.length}`);
    response.data.data.events.forEach((event, index) => {
      console.log(`   ${index + 1}. ${event.title} (${event.event_type})`);
    });
    console.log('');
    
    return response.data.data.events;
  } catch (error) {
    console.error('❌ Error fetching today\'s events:', error.response?.data || error.message);
    return [];
  }
};

// Function to test upcoming events
const getUpcomingEvents = async () => {
  try {
    console.log('📅 Testing Upcoming Events...');
    
    const response = await axios.get(`${BASE_URL}/calendar/events/upcoming`, { headers });
    
    console.log(`✅ Upcoming events found: ${response.data.data.events.length}`);
    response.data.data.events.forEach((event, index) => {
      console.log(`   ${index + 1}. ${event.title} (${event.event_type}) - ${event.start_date}`);
    });
    console.log('');
    
    return response.data.data.events;
  } catch (error) {
    console.error('❌ Error fetching upcoming events:', error.response?.data || error.message);
    return [];
  }
};

// Main function
const main = async () => {
  console.log('🚀 Creating Current Date Events for Testing\n');
  
  console.log(`Current date: ${now.toISOString()}`);
  console.log(`Today: ${today.toISOString()}`);
  console.log(`Tomorrow: ${tomorrow.toISOString()}`);
  console.log(`Next week: ${nextWeek.toISOString()}\n`);
  
  // Create current events
  const createdEvents = [];
  for (let i = 0; i < currentEvents.length; i++) {
    const event = await createEvent(currentEvents[i], i);
    if (event) {
      createdEvents.push(event);
    }
  }
  
  console.log(`📊 Summary: Created ${createdEvents.length} current events\n`);
  
  // Test today's events
  await getTodaysEvents();
  
  // Test upcoming events
  await getUpcomingEvents();
  
  console.log('🎉 Current events testing completed!');
  console.log('\nNow you can test:');
  console.log('1. Today\'s events should show events for today');
  console.log('2. Upcoming events should show events for the next 7 days');
  console.log('3. All events should include both past and future events');
};

// Run the script
main().catch(console.error); 