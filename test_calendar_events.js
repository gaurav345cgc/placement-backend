const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:3000/api';
const AUTH_TOKEN = 'eyJhbGciOiJIUzI1NiIsImtpZCI6IitJaEttSTVaanF3anlHYTUiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL3hqbGRvcXZmbnN1cmFoZ2d1ZWxvLnN1cGFiYXNlLmNvL2F1dGgvdjEiLCJzdWIiOiIxZDUyNTY4Zi02NmZkLTQxOWYtOWQ4OS0yYzI1OTQyYTZiZDEiLCJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzU2NTgzOTM5LCJpYXQiOjE3NTY1ODAzMzksImVtYWlsIjoic3R1ZGVudDExMUBleGFtcGxlLmNvbSIsInBob25lIjoiIiwiYXBwX21ldGFkYXRhIjp7InByb3ZpZGVyIjoiZW1haWwiLCJwcm92aWRlcnMiOlsiZW1haWwiXX0sInVzZXJfbWV0YWRhdGEiOnsiZW1haWwiOiJzdHVkZW50MTExQGV4YW1wbGUuY29tIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsInBob25lX3ZlcmlmaWVkIjpmYWxzZSwicm9sZSI6InN0dWRlbnQiLCJzdWIiOiIxZDUyNTY4Zi02NmZkLTQxOWYtOWQ4OS0yYzI1OTQyYTZiZDEifSwicm9sZSI6ImF1dGhlbnRpY2F0ZWQiLCJhYWwiOiJhYWwxIiwiYW1yIjpbeyJtZXRob2QiOiJwYXNzd29yZCIsInRpbWVzdGFtcCI6MTc1NjU4MDMzOX1dLCJzZXNzaW9uX2lkIjoiNDk4MTQ4NDYtNzBmZC00YTU3LThlMDAtZmM1YzMwZDY4MThkIiwiaXNfYW5vbnltb3VzIjpmYWxzZX0.RlyH1u83NfMJSsCqGIRHnJoyGXQtwT1vBbSZ-bYcAF4'; // Replace with actual token

// Headers for authenticated requests
const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${AUTH_TOKEN}`
};

// Example 1: Create an interview event
const createInterviewEvent = async () => {
  try {
    const interviewEvent = {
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
    };

    const response = await axios.post(`${BASE_URL}/calendar/events`, interviewEvent, { headers });
    console.log('✅ Interview event created:', response.data);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error creating interview event:', error.response?.data || error.message);
  }
};

// Example 2: Create an application deadline
const createApplicationDeadline = async () => {
  try {
    const deadlineEvent = {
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
    };

    const response = await axios.post(`${BASE_URL}/calendar/events`, deadlineEvent, { headers });
    console.log('✅ Application deadline created:', response.data);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error creating deadline event:', error.response?.data || error.message);
  }
};

// Example 3: Create a test/assessment event
const createTestEvent = async () => {
  try {
    const testEvent = {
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
    };

    const response = await axios.post(`${BASE_URL}/calendar/events`, testEvent, { headers });
    console.log('✅ Test event created:', response.data);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error creating test event:', error.response?.data || error.message);
  }
};

// Example 4: Create a custom reminder
const createCustomReminder = async () => {
  try {
    const reminderEvent = {
      event_type: 'reminder',
      title: 'Update Resume',
      description: 'Update resume with latest projects and achievements',
      start_date: '2024-02-12T09:00:00Z',
      all_day: true,
      priority: 'medium',
      color: '#10B981',
      reminder_minutes: 120
    };

    const response = await axios.post(`${BASE_URL}/calendar/events`, reminderEvent, { headers });
    console.log('✅ Custom reminder created:', response.data);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error creating reminder:', error.response?.data || error.message);
  }
};

// Example 5: Create a goal deadline
const createGoalDeadline = async () => {
  try {
    const goalEvent = {
      event_type: 'goal_deadline',
      title: 'Complete 50 LeetCode Problems',
      description: 'Target: Solve 50 medium/hard problems on LeetCode',
      start_date: '2024-03-01T23:59:59Z',
      all_day: true,
      priority: 'high',
      color: '#8B5CF6',
      reminder_minutes: 2880 // 48 hours before
    };

    const response = await axios.post(`${BASE_URL}/calendar/events`, goalEvent, { headers });
    console.log('✅ Goal deadline created:', response.data);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error creating goal deadline:', error.response?.data || error.message);
  }
};

// Example 6: Bulk create events
const bulkCreateEvents = async () => {
  try {
    const events = [
      {
        event_type: 'interview_scheduled',
        title: 'Phone Interview - Facebook',
        description: 'Initial phone screening',
        start_date: '2024-02-22T16:00:00Z',
        end_date: '2024-02-22T17:00:00Z',
        company_name: 'Facebook',
        job_title: 'Software Engineer',
        interview_type: 'phone',
        priority: 'medium',
        color: '#1877F2',
        reminder_minutes: 15
      },
      {
        event_type: 'application_deadline',
        title: 'Netflix Application Deadline',
        description: 'Submit application for Netflix internship',
        start_date: '2024-02-25T23:59:59Z',
        all_day: true,
        company_name: 'Netflix',
        job_title: 'Software Engineering Intern',
        priority: 'high',
        color: '#E50914',
        reminder_minutes: 1440
      },
      {
        event_type: 'test_date',
        title: 'Aptitude Test - TCS',
        description: 'TCS Digital Aptitude Test',
        start_date: '2024-02-28T14:00:00Z',
        end_date: '2024-02-28T16:00:00Z',
        company_name: 'TCS',
        job_title: 'Digital Graduate Engineer',
        test_name: 'TCS Digital Aptitude Test',
        priority: 'medium',
        color: '#FF6B35',
        reminder_minutes: 30
      }
    ];

    const response = await axios.post(`${BASE_URL}/calendar/events/bulk`, { events }, { headers });
    console.log('✅ Bulk events created:', response.data);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error creating bulk events:', error.response?.data || error.message);
  }
};

// Example 7: Get all events
const getAllEvents = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/calendar/events`, { headers });
    console.log('📅 All calendar events:', response.data);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching events:', error.response?.data || error.message);
  }
};

// Example 8: Get today's events
const getTodaysEvents = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/calendar/events/today`, { headers });
    console.log('📅 Today\'s events:', response.data);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching today\'s events:', error.response?.data || error.message);
  }
};

// Example 9: Get upcoming events
const getUpcomingEvents = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/calendar/events/upcoming`, { headers });
    console.log('📅 Upcoming events:', response.data);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching upcoming events:', error.response?.data || error.message);
  }
};

// Main function to run examples
const runExamples = async () => {
  console.log('🚀 Calendar Events API Examples\n');

  // Create individual events
  console.log('1. Creating Interview Event...');
  await createInterviewEvent();

  console.log('\n2. Creating Application Deadline...');
  await createApplicationDeadline();

  console.log('\n3. Creating Test Event...');
  await createTestEvent();

  console.log('\n4. Creating Custom Reminder...');
  await createCustomReminder();

  console.log('\n5. Creating Goal Deadline...');
  await createGoalDeadline();

  console.log('\n6. Creating Bulk Events...');
  await bulkCreateEvents();

  // Fetch events
  console.log('\n7. Fetching All Events...');
  await getAllEvents();

  console.log('\n8. Fetching Today\'s Events...');
  await getTodaysEvents();

  console.log('\n9. Fetching Upcoming Events...');
  await getUpcomingEvents();
};

// Run examples if this file is executed directly
if (require.main === module) {
  runExamples().catch(console.error);
}

module.exports = {
  createInterviewEvent,
  createApplicationDeadline,
  createTestEvent,
  createCustomReminder,
  createGoalDeadline,
  bulkCreateEvents,
  getAllEvents,
  getTodaysEvents,
  getUpcomingEvents
}; 