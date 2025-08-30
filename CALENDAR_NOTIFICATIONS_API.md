# 🗓️ Calendar & Notifications API Documentation

## 📋 Overview

The Calendar & Notifications system provides comprehensive event management and real-time notification capabilities for the Placement Tracker application. It includes:

- **Calendar Events**: Application deadlines, interviews, tests, and custom events
- **Notifications**: Real-time alerts with templating and user preferences
- **Reminders**: Automatic notification scheduling based on event timing
- **Statistics**: Event analytics and user activity insights

## 🔐 Authentication

All endpoints require authentication using Bearer token:

```
Authorization: Bearer <your-jwt-token>
```

## 📅 Calendar API Endpoints

### Get All Calendar Events

```http
GET /api/calendar/events
```

**Query Parameters:**
- `start_date` (optional): Filter events from this date
- `end_date` (optional): Filter events until this date
- `event_type` (optional): Filter by event type
- `limit` (optional, default: 50): Number of events to return
- `offset` (optional, default: 0): Pagination offset
- `upcoming_only` (optional): Only return future events

**Response:**
```json
{
  "success": true,
  "data": {
    "events": [
      {
        "id": "uuid",
        "user_id": "uuid",
        "event_type": "interview_scheduled",
        "title": "Google Technical Interview",
        "description": "Technical interview with Google team",
        "start_date": "2025-09-01T15:00:00Z",
        "end_date": "2025-09-01T16:00:00Z",
        "all_day": false,
        "location": "Google Meet",
        "company_name": "Google",
        "job_title": "Software Engineer",
        "interview_type": "technical",
        "priority": "high",
        "color": "#3B82F6",
        "reminder_minutes": 30,
        "is_active": true,
        "created_at": "2025-08-30T19:30:00Z",
        "updated_at": "2025-08-30T19:30:00Z"
      }
    ],
    "total": 1,
    "pagination": {
      "limit": 50,
      "offset": 0,
      "has_more": false
    }
  }
}
```

### Get Today's Events

```http
GET /api/calendar/events/today
```

**Response:**
```json
{
  "success": true,
  "data": {
    "events": [...],
    "total": 2,
    "date": "2025-08-30"
  }
}
```

### Get Upcoming Events

```http
GET /api/calendar/events/upcoming
```

**Query Parameters:**
- `days` (optional, default: 7): Number of days to look ahead

**Response:**
```json
{
  "success": true,
  "data": {
    "events": [
      {
        "id": "uuid",
        "title": "Interview",
        "start_date": "2025-09-01T15:00:00Z",
        "hours_until_start": 48
      }
    ],
    "total": 1,
    "days": 7
  }
}
```

### Create Calendar Event

```http
POST /api/calendar/events
```

**Request Body:**
```json
{
  "event_type": "interview_scheduled",
  "title": "Microsoft Technical Interview",
  "description": "Technical interview with Microsoft team",
  "start_date": "2025-09-01T15:00:00Z",
  "end_date": "2025-09-01T16:00:00Z",
  "all_day": false,
  "location": "Microsoft Teams",
  "company_name": "Microsoft",
  "job_title": "Software Engineer",
  "interview_type": "technical",
  "priority": "high",
  "color": "#3B82F6",
  "reminder_minutes": 30
}
```

**Event Types:**
- `application_deadline`: Job application deadlines
- `interview_scheduled`: Interview appointments
- `test_date`: Mock tests and exams
- `exam_schedule`: Placement exams
- `reminder`: General reminders
- `goal_deadline`: Goal completion deadlines
- `custom_event`: User-defined events

**Interview Types:**
- `phone`: Phone interviews
- `video`: Video call interviews
- `onsite`: In-person interviews
- `technical`: Technical assessments
- `hr`: HR interviews
- `final`: Final round interviews

### Update Calendar Event

```http
PUT /api/calendar/events/:id
```

### Delete Calendar Event

```http
DELETE /api/calendar/events/:id
```

### Get Calendar Statistics

```http
GET /api/calendar/stats
```

**Query Parameters:**
- `start_date` (optional): Start date for statistics
- `end_date` (optional): End date for statistics

**Response:**
```json
{
  "success": true,
  "data": {
    "event_counts": {
      "application_deadline": 5,
      "interview_scheduled": 3,
      "test_date": 8,
      "exam_schedule": 2,
      "reminder": 12,
      "goal_deadline": 4,
      "custom_event": 1
    },
    "upcoming_events": 7,
    "todays_events": 2,
    "total_events": 35
  }
}
```

### Bulk Create Events

```http
POST /api/calendar/events/bulk
```

**Request Body:**
```json
{
  "events": [
    {
      "event_type": "reminder",
      "title": "Update Resume",
      "start_date": "2025-09-01T10:00:00Z"
    },
    {
      "event_type": "test_date",
      "title": "Mock Test",
      "start_date": "2025-09-02T14:00:00Z"
    }
  ]
}
```

## 🔔 Notifications API Endpoints

### Get All Notifications

```http
GET /api/notifications
```

**Query Parameters:**
- `notification_type` (optional): Filter by notification type
- `is_read` (optional): Filter by read status
- `priority` (optional): Filter by priority level
- `limit` (optional, default: 20): Number of notifications
- `offset` (optional, default: 0): Pagination offset
- `unread_only` (optional): Only return unread notifications

**Response:**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "uuid",
        "user_id": "uuid",
        "notification_type": "calendar_reminder",
        "title": "Reminder: Google Interview",
        "message": "Your event \"Google Interview\" is starting in 30 minutes.",
        "data": {
          "event_title": "Google Interview",
          "reminder_minutes": 30
        },
        "priority": "high",
        "is_read": false,
        "is_sent": true,
        "scheduled_for": "2025-08-30T19:30:00Z",
        "sent_at": "2025-08-30T19:30:00Z",
        "action_url": "/calendar/events/uuid",
        "action_text": "View Event",
        "created_at": "2025-08-30T19:00:00Z"
      }
    ],
    "total": 1,
    "pagination": {
      "limit": 20,
      "offset": 0,
      "has_more": false
    }
  }
}
```

### Get Unread Count

```http
GET /api/notifications/unread-count
```

**Response:**
```json
{
  "success": true,
  "data": {
    "unread_count": 5
  }
}
```

### Create Custom Notification

```http
POST /api/notifications
```

**Request Body:**
```json
{
  "notification_type": "custom_notification",
  "title": "Welcome to Placement Tracker!",
  "message": "Your calendar and notification system is now active.",
  "priority": "normal",
  "action_url": "/dashboard",
  "action_text": "View Dashboard"
}
```

### Create Notification from Template

```http
POST /api/notifications/template
```

**Request Body:**
```json
{
  "template_name": "calendar_reminder",
  "variables": {
    "event_title": "Google Interview",
    "reminder_minutes": 30
  },
  "priority": "high",
  "scheduled_for": "2025-08-30T19:30:00Z"
}
```

**Available Templates:**
- `calendar_reminder`: Event reminders
- `application_status_update`: Application status changes
- `interview_invitation`: Interview invitations
- `test_reminder`: Test reminders
- `goal_reminder`: Goal deadline reminders
- `badge_earned`: Badge achievement notifications
- `system_alert`: System alerts

### Mark Notifications as Read

```http
PUT /api/notifications/mark-read
```

**Request Body:**
```json
{
  "notification_ids": ["uuid1", "uuid2"]
}
```

OR

```json
{
  "mark_all": true
}
```

### Get Notification Preferences

```http
GET /api/notifications/preferences
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user_id": "uuid",
    "email_notifications": true,
    "push_notifications": true,
    "in_app_notifications": true,
    "sms_notifications": false,
    "calendar_reminder_email": true,
    "calendar_reminder_push": true,
    "calendar_reminder_sms": false,
    "default_reminder_minutes": 60,
    "application_update_email": true,
    "application_update_push": true,
    "application_update_sms": false,
    "interview_email": true,
    "interview_push": true,
    "interview_sms": true,
    "test_reminder_email": true,
    "test_reminder_push": true,
    "test_reminder_sms": false,
    "goal_reminder_email": true,
    "goal_reminder_push": true,
    "goal_reminder_sms": false,
    "badge_notification_email": true,
    "badge_notification_push": true,
    "badge_notification_sms": false,
    "system_alert_email": true,
    "system_alert_push": true,
    "system_alert_sms": false,
    "quiet_hours_enabled": false,
    "quiet_hours_start": "22:00",
    "quiet_hours_end": "08:00",
    "quiet_hours_timezone": "UTC",
    "digest_frequency": "daily",
    "max_notifications_per_day": 50
  }
}
```

### Update Notification Preferences

```http
PUT /api/notifications/preferences
```

**Request Body:**
```json
{
  "email_notifications": true,
  "push_notifications": true,
  "quiet_hours_enabled": true,
  "quiet_hours_start": "22:00",
  "quiet_hours_end": "08:00",
  "digest_frequency": "daily"
}
```

### Get Notification Templates

```http
GET /api/notifications/templates
```

**Response:**
```json
{
  "success": true,
  "data": {
    "templates": [
      {
        "id": "uuid",
        "template_name": "calendar_reminder",
        "notification_type": "calendar_reminder",
        "title_template": "Reminder: {{event_title}}",
        "message_template": "Your event \"{{event_title}}\" is starting in {{reminder_minutes}} minutes.",
        "variables": ["event_title", "reminder_minutes"],
        "is_active": true
      }
    ],
    "total": 7
  }
}
```

## 🎯 Event Types & Use Cases

### Application Deadlines
```json
{
  "event_type": "application_deadline",
  "title": "Google Software Engineer Application",
  "company_name": "Google",
  "job_title": "Software Engineer",
  "priority": "high",
  "color": "#EF4444"
}
```

### Interview Scheduling
```json
{
  "event_type": "interview_scheduled",
  "title": "Microsoft Technical Interview",
  "company_name": "Microsoft",
  "job_title": "Software Engineer",
  "interview_type": "technical",
  "location": "Microsoft Teams",
  "priority": "urgent",
  "color": "#3B82F6"
}
```

### Test Dates
```json
{
  "event_type": "test_date",
  "title": "Mock Coding Test",
  "test_name": "Mock Coding Test",
  "priority": "medium",
  "color": "#10B981"
}
```

### Goal Deadlines
```json
{
  "event_type": "goal_deadline",
  "title": "Weekly Application Goal",
  "priority": "high",
  "color": "#8B5CF6"
}
```

## 🔄 Real-time Features

### Automatic Reminders
When creating calendar events with `reminder_minutes`, the system automatically:
1. Creates a notification using the `calendar_reminder` template
2. Schedules it for the specified time before the event
3. Sends it based on user preferences

### Notification Delivery
Notifications are delivered through:
- **In-app**: Real-time updates in the application
- **Email**: Based on user preferences
- **Push**: For mobile applications
- **SMS**: Optional SMS notifications

### Quiet Hours
Users can configure quiet hours to prevent notifications during specific times:
- `quiet_hours_enabled`: Enable/disable quiet hours
- `quiet_hours_start`: Start time (e.g., "22:00")
- `quiet_hours_end`: End time (e.g., "08:00")
- `quiet_hours_timezone`: Timezone for quiet hours

## 📊 Integration Examples

### Creating an Interview with Reminder
```javascript
// 1. Create calendar event
const event = await fetch('/api/calendar/events', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: JSON.stringify({
    event_type: 'interview_scheduled',
    title: 'Google Technical Interview',
    start_date: '2025-09-01T15:00:00Z',
    company_name: 'Google',
    interview_type: 'technical',
    reminder_minutes: 30 // Creates automatic notification
  })
});

// 2. System automatically creates reminder notification
// 3. User receives notification 30 minutes before interview
```

### Badge Achievement Notification
```javascript
// When user earns a badge
await fetch('/api/notifications/template', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: JSON.stringify({
    template_name: 'badge_earned',
    variables: {
      badge_name: 'Interview Ready',
      badge_description: 'Completed 5 mock interviews!'
    }
  })
});
```

## 🚀 Next Steps

### WebSocket Implementation
For real-time notifications, implement WebSocket connection:

```javascript
// Frontend WebSocket connection
const ws = new WebSocket('ws://localhost:3000/ws');

ws.onmessage = (event) => {
  const notification = JSON.parse(event.data);
  // Display notification in real-time
  showNotification(notification);
};
```

### Email Integration
Integrate with email service providers:
- SendGrid
- AWS SES
- Nodemailer

### Push Notifications
Implement push notifications for mobile:
- Firebase Cloud Messaging
- Apple Push Notification Service

### SMS Integration
Add SMS notifications using:
- Twilio
- AWS SNS
- MessageBird

## 🔧 Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error information"
}
```

Common HTTP status codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request (validation errors)
- `401`: Unauthorized
- `404`: Not Found
- `500`: Internal Server Error

## 📝 Validation Rules

### Calendar Events
- `title`: Required, max 255 characters
- `start_date`: Required, valid ISO date
- `event_type`: Required, must be valid type
- `reminder_minutes`: 0-10080 (max 1 week)

### Notifications
- `title`: Required, max 255 characters
- `message`: Required
- `notification_type`: Required, must be valid type
- `priority`: Must be 'low', 'normal', 'high', or 'urgent'

### Notification Preferences
- `quiet_hours_start/end`: Must be valid time format (HH:MM)
- `max_notifications_per_day`: 1-1000
- `digest_frequency`: Must be 'immediate', 'hourly', 'daily', or 'weekly' 