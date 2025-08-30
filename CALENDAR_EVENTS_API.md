# Calendar Events API Documentation

## Overview
The Calendar Events API allows users to create, manage, and track various types of events related to their job search and placement preparation journey.

## Base URL
```
http://localhost:3000/api/calendar
```

## Authentication
All endpoints require authentication using Bearer token:
```
Authorization: Bearer <your_access_token>
```

## Event Types

### 1. `application_deadline`
- **Purpose**: Track job application deadlines
- **Required Fields**: `title`, `start_date`, `event_type`
- **Optional Fields**: `company_name`, `job_title`, `priority`, `reminder_minutes`

### 2. `interview_scheduled`
- **Purpose**: Schedule and track interviews
- **Required Fields**: `title`, `start_date`, `event_type`
- **Optional Fields**: `end_date`, `location`, `company_name`, `job_title`, `interview_type`, `priority`, `reminder_minutes`
- **Interview Types**: `phone`, `video`, `onsite`, `technical`, `hr`, `final`

### 3. `test_date`
- **Purpose**: Track coding tests, assessments, and exams
- **Required Fields**: `title`, `start_date`, `event_type`
- **Optional Fields**: `end_date`, `location`, `company_name`, `job_title`, `test_name`, `priority`, `reminder_minutes`

### 4. `exam_schedule`
- **Purpose**: Track academic exams and certifications
- **Required Fields**: `title`, `start_date`, `event_type`
- **Optional Fields**: `end_date`, `location`, `exam_type`, `priority`, `reminder_minutes`

### 5. `reminder`
- **Purpose**: General reminders and tasks
- **Required Fields**: `title`, `start_date`, `event_type`
- **Optional Fields**: `description`, `priority`, `reminder_minutes`

### 6. `goal_deadline`
- **Purpose**: Track personal goals and milestones
- **Required Fields**: `title`, `start_date`, `event_type`
- **Optional Fields**: `description`, `priority`, `reminder_minutes`

### 7. `custom_event`
- **Purpose**: Any other type of event
- **Required Fields**: `title`, `start_date`, `event_type`
- **Optional Fields**: All other fields

## API Endpoints

### 1. Create Single Event
**POST** `/api/calendar/events`

**Request Body:**
```json
{
  "event_type": "interview_scheduled",
  "title": "Technical Interview - Google",
  "description": "Final round technical interview",
  "start_date": "2024-02-15T14:00:00Z",
  "end_date": "2024-02-15T15:00:00Z",
  "all_day": false,
  "location": "Google Meet",
  "company_name": "Google",
  "job_title": "Software Engineer",
  "interview_type": "technical",
  "priority": "high",
  "color": "#EF4444",
  "reminder_minutes": 30
}
```

**Response:**
```json
{
  "success": true,
  "message": "Calendar event created successfully",
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "event_type": "interview_scheduled",
    "title": "Technical Interview - Google",
    "description": "Final round technical interview",
    "start_date": "2024-02-15T14:00:00Z",
    "end_date": "2024-02-15T15:00:00Z",
    "all_day": false,
    "location": "Google Meet",
    "company_name": "Google",
    "job_title": "Software Engineer",
    "interview_type": "technical",
    "priority": "high",
    "color": "#EF4444",
    "reminder_minutes": 30,
    "is_active": true,
    "created_at": "2024-02-10T10:00:00Z",
    "updated_at": "2024-02-10T10:00:00Z"
  }
}
```

### 2. Bulk Create Events
**POST** `/api/calendar/events/bulk`

**Request Body:**
```json
{
  "events": [
    {
      "event_type": "application_deadline",
      "title": "Microsoft Application Deadline",
      "start_date": "2024-02-20T23:59:59Z",
      "all_day": true,
      "company_name": "Microsoft",
      "priority": "urgent"
    },
    {
      "event_type": "test_date",
      "title": "Coding Assessment - Amazon",
      "start_date": "2024-02-18T10:00:00Z",
      "end_date": "2024-02-18T12:00:00Z",
      "company_name": "Amazon",
      "test_name": "Amazon Coding Assessment"
    }
  ]
}
```

### 3. Get All Events
**GET** `/api/calendar/events`

**Query Parameters:**
- `start_date` (optional): Filter events from this date
- `end_date` (optional): Filter events until this date
- `event_type` (optional): Filter by event type
- `limit` (optional, default: 50): Number of events to return
- `offset` (optional, default: 0): Number of events to skip
- `upcoming_only` (optional): If true, only return future events

**Response:**
```json
{
  "success": true,
  "data": {
    "events": [...],
    "total": 25,
    "pagination": {
      "limit": 50,
      "offset": 0,
      "has_more": false
    }
  }
}
```

### 4. Get Today's Events
**GET** `/api/calendar/events/today`

### 5. Get Upcoming Events
**GET** `/api/calendar/events/upcoming`

### 6. Get Event by ID
**GET** `/api/calendar/events/:id`

### 7. Update Event
**PUT** `/api/calendar/events/:id`

### 8. Delete Event
**DELETE** `/api/calendar/events/:id`

### 9. Get Calendar Statistics
**GET** `/api/calendar/stats`

## Field Descriptions

### Required Fields
- **`event_type`**: Type of event (see Event Types above)
- **`title`**: Event title (max 255 characters)
- **`start_date`**: Event start date in ISO format

### Optional Fields
- **`description`**: Event description
- **`end_date`**: Event end date (must be after start_date)
- **`all_day`**: Boolean indicating if it's an all-day event (default: false)
- **`location`**: Event location (max 255 characters)
- **`company_name`**: Company name (max 255 characters)
- **`job_title`**: Job title (max 255 characters)
- **`application_id`**: UUID of related application
- **`interview_type`**: Type of interview (for interview events)
- **`test_name`**: Name of test (for test events)
- **`exam_type`**: Type of exam (for exam events)
- **`priority`**: Event priority - `low`, `medium`, `high`, `urgent` (default: medium)
- **`color`**: Event color in hex format (default: #3B82F6)
- **`is_recurring`**: Boolean for recurring events (default: false)
- **`recurrence_rule`**: Recurrence rule string
- **`reminder_minutes`**: Minutes before event to send reminder (0-10080, default: 60)

## Priority Levels
- **`low`**: Green color, minimal urgency
- **`medium`**: Blue color, normal priority
- **`high`**: Orange color, important
- **`urgent`**: Red color, immediate attention required

## Reminder System
- Events with `reminder_minutes` > 0 will automatically create notifications
- Reminders are sent via the notification system
- Maximum reminder time is 1 week (10080 minutes)

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Title, start_date, and event_type are required"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Authentication required"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Internal server error",
  "error": "Error details"
}
```

## Usage Examples

### Create an Interview Event
```bash
curl -X POST http://localhost:3000/api/calendar/events \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "event_type": "interview_scheduled",
    "title": "Technical Interview - Google",
    "description": "Final round technical interview",
    "start_date": "2024-02-15T14:00:00Z",
    "end_date": "2024-02-15T15:00:00Z",
    "location": "Google Meet",
    "company_name": "Google",
    "job_title": "Software Engineer",
    "interview_type": "technical",
    "priority": "high",
    "reminder_minutes": 30
  }'
```

### Create an Application Deadline
```bash
curl -X POST http://localhost:3000/api/calendar/events \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "event_type": "application_deadline",
    "title": "Microsoft Application Deadline",
    "description": "Submit application for Microsoft Summer Internship",
    "start_date": "2024-02-20T23:59:59Z",
    "all_day": true,
    "company_name": "Microsoft",
    "job_title": "Software Engineering Intern",
    "priority": "urgent",
    "reminder_minutes": 1440
  }'
```

### Get All Events with Filters
```bash
curl -X GET "http://localhost:3000/api/calendar/events?event_type=interview_scheduled&upcoming_only=true&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Testing
Use the provided `test_calendar_events.js` file to test all API endpoints:

```bash
# Install axios if not already installed
npm install axios

# Update the AUTH_TOKEN in the file with your actual token
# Then run the test file
node test_calendar_events.js
```

## Notes
- All dates should be in ISO 8601 format
- Events are automatically associated with the authenticated user
- Deleted events are soft-deleted (marked as inactive)
- The API automatically creates reminder notifications for events with reminder_minutes > 0
- Color codes should be in hex format (e.g., #3B82F6)
- Maximum reminder time is 1 week (10080 minutes) 