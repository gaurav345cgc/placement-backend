# Student API Documentation
## Authentication & Student Modules - Placement Preparation Tracker

**Base URL:** `http://localhost:3000`  
**Content-Type:** `application/json`  
**Authentication:** Bearer Token (JWT)

---

## 🔐 **1. Authentication Endpoints**

### **1.1 Student Registration**
```http
POST /api/auth/signup
```

**Request Payload:**
```json
{
  "email": "student@example.com",
  "password": "password123",
  "role": "student",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+91-9876543210",
  "date_of_birth": "2000-01-15",
  "department": "Computer Science",
  "cgpa": 8.5,
  "current_semester": 6,
  "graduation_year": 2025,
  "backlogs": 0
}
```

**Expected Response (Success - 201):**
```json
{
  "success": true,
  "message": "Student registered successfully",
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "student@example.com",
      "role": "student"
    },
    "profile": {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "user_id": "550e8400-e29b-41d4-a716-446655440000",
      "first_name": "John",
      "last_name": "Doe",
      "phone": "+91-9876543210",
      "date_of_birth": "2000-01-15",
      "department": "Computer Science",
      "cgpa": 8.5,
      "current_semester": 6,
      "graduation_year": 2025,
      "backlogs": 0,
      "is_active": true,
      "created_at": "2024-01-15T10:30:00Z"
    },
    "session": {
      "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "expires_at": "2024-01-15T18:30:00Z"
    }
  }
}
```

**Error Response (400 - Validation Error):**
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "field": "email",
      "message": "\"email\" must be a valid email"
    },
    {
      "field": "cgpa",
      "message": "\"cgpa\" must be a number between 0 and 10"
    }
  ]
}
```

### **1.2 Student Login**
```http
POST /api/auth/login
```

**Request Payload:**
```json
{
  "email": "student@example.com",
  "password": "password123"
}
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "student@example.com",
      "role": "student"
    },
    "profile": {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "user_id": "550e8400-e29b-41d4-a716-446655440000",
      "first_name": "John",
      "last_name": "Doe",
      "phone": "+91-9876543210",
      "department": "Computer Science",
      "cgpa": 8.5,
      "current_semester": 6,
      "graduation_year": 2025,
      "backlogs": 0,
      "is_active": true
    },
    "session": {
      "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "expires_at": "2024-01-15T18:30:00Z"
    }
  }
}
```

**Error Response (401 - Invalid Credentials):**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

### **1.3 Get Current User**
```http
GET /api/auth/me
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "student@example.com",
      "role": "student"
    },
    "profile": {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "user_id": "550e8400-e29b-41d4-a716-446655440000",
      "first_name": "John",
      "last_name": "Doe",
      "phone": "+91-9876543210",
      "department": "Computer Science",
      "cgpa": 8.5,
      "current_semester": 6,
      "graduation_year": 2025,
      "backlogs": 0,
      "is_active": true
    }
  }
}
```

### **1.4 Logout**
```http
POST /api/auth/logout
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

---

## 📊 **2. Dashboard Stats & Metrics**

### **2.1 Get Dashboard Stats**
```http
GET /api/dashboard/stats
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "applicationMetrics": {
      "totalApplications": 15,
      "currentMonthApplications": 5,
      "previousMonthApplications": 3,
      "applicationGrowth": 66.67,
      "statusDistribution": {
        "applied": 8,
        "test": 3,
        "shortlisted": 2,
        "interview": 1,
        "offer": 1,
        "joined": 0,
        "rejected": 0,
        "withdrawn": 0
      },
      "interviewCount": 4,
      "previousInterviewCount": 2,
      "interviewGrowth": 100,
      "monthlyTrends": [
        {
          "month": "2024-01",
          "applications": 5,
          "interviews": 2
        },
        {
          "month": "2023-12",
          "applications": 3,
          "interviews": 1
        }
      ]
    },
    "academicMetrics": {
      "cgpa": 8.5,
      "currentSemester": 6,
      "graduationYear": 2025,
      "backlogs": 0,
      "department": "Computer Science",
      "testsCompleted": 12,
      "testProgressPercentage": 75.0,
      "averageTestScore": 78.5,
      "testStreak": 7
    },
    "profileMetrics": {
      "profileStrength": 85,
      "profileProgressPercentage": 85.0,
      "resumeCount": 2,
      "skillsCount": 12,
      "projectCount": 3,
      "experienceCount": 1,
      "profileCompletion": {
        "basicInfo": 100,
        "education": 100,
        "skills": 80,
        "projects": 60,
        "experience": 40,
        "certifications": 20
      }
    },
    "streakMetrics": {
      "currentStreak": 7,
      "longestStreak": 15,
      "weeklyProgress": 85,
      "totalPoints": 1250,
      "currentLevel": "Bronze",
      "nextLevel": "Silver",
      "pointsNeeded": 500
    }
  }
}
```

### **2.2 Get Quick Stats**
```http
GET /api/dashboard/quick-stats
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "applications": {
      "total": 15,
      "pending": 8,
      "shortlisted": 4,
      "interview": 2,
      "offer": 1
    },
    "tests": {
      "completed": 12,
      "average_score": 78.5,
      "streak": 7
    },
    "upcoming_events": 3,
    "unread_notifications": 5,
    "profile_completion": 85,
    "current_streak": 7
  }
}
```

---

## 🏆 **3. Streak Tracker & Achievement System**

### **3.1 Get Current Streak**
```http
GET /api/streak/current
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "currentStreak": {
      "id": "oo0e8400-e29b-41d4-a716-446655440019",
      "user_id": "550e8400-e29b-41d4-a716-446655440000",
      "streak_type": "daily_login",
      "current_count": 7,
      "longest_count": 15,
      "last_activity_date": "2024-01-15",
      "is_active": true,
      "start_date": "2024-01-09",
      "created_at": "2024-01-09T10:00:00Z"
    },
    "streakStats": {
      "total_streaks": 3,
      "total_achievements": 8,
      "current_level": "Bronze",
      "points": 1250,
      "next_level": "Silver",
      "points_needed": 500,
      "weekly_progress": 85,
      "monthly_progress": 70
    },
    "recentActivities": [
      {
        "id": "activity1",
        "activity_type": "login",
        "points_earned": 10,
        "date": "2024-01-15"
      },
      {
        "id": "activity2",
        "activity_type": "test_completed",
        "points_earned": 50,
        "date": "2024-01-14"
      }
    ]
  }
}
```

### **3.2 Get User Goals**
```http
GET /api/streak/goals
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "goals": [
      {
        "id": "goal1",
        "title": "Complete 10 Applications",
        "description": "Apply to 10 different companies",
        "target": 10,
        "current": 7,
        "progress_percentage": 70,
        "deadline": "2024-02-15",
        "is_completed": false,
        "points_reward": 100
      },
      {
        "id": "goal2",
        "title": "Maintain 7-Day Streak",
        "description": "Login for 7 consecutive days",
        "target": 7,
        "current": 7,
        "progress_percentage": 100,
        "deadline": "2024-01-22",
        "is_completed": true,
        "points_reward": 50
      }
    ],
    "total_goals": 2,
    "completed_goals": 1,
    "total_points_earned": 50
  }
}
```

### **3.3 Get Achievements**
```http
GET /api/streak/achievements?page=1&limit=10
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "achievements": [
      {
        "id": "pp0e8400-e29b-41d4-a716-446655440020",
        "title": "First Application",
        "description": "Applied to your first job",
        "icon": "application",
        "points": 100,
        "is_unlocked": true,
        "unlocked_at": "2024-01-10T12:00:00Z",
        "category": "applications",
        "badge_url": "https://example.com/badges/first-application.png"
      },
      {
        "id": "qq0e8400-e29b-41d4-a716-446655440021",
        "title": "7-Day Login Streak",
        "description": "Logged in for 7 consecutive days",
        "icon": "streak",
        "points": 50,
        "is_unlocked": true,
        "unlocked_at": "2024-01-15T10:00:00Z",
        "category": "streaks",
        "badge_url": "https://example.com/badges/7-day-streak.png"
      },
      {
        "id": "rr0e8400-e29b-41d4-a716-446655440022",
        "title": "Test Master",
        "description": "Complete 10 tests with 80%+ score",
        "icon": "test",
        "points": 200,
        "is_unlocked": false,
        "progress": {
          "current": 8,
          "target": 10,
          "percentage": 80
        },
        "category": "tests",
        "badge_url": "https://example.com/badges/test-master.png"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 3,
      "totalPages": 1
    },
    "summary": {
      "total_achievements": 15,
      "unlocked_count": 2,
      "total_points_earned": 150
    }
  }
}
```

### **3.4 Get Badge Progress**
```http
GET /api/streak/badges/progress
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "badgeProgress": [
      {
        "badge_id": "test_master",
        "title": "Test Master",
        "description": "Complete 10 tests with 80%+ score",
        "current_progress": 8,
        "target": 10,
        "progress_percentage": 80,
        "is_unlocked": false,
        "category": "tests"
      },
      {
        "badge_id": "application_expert",
        "title": "Application Expert",
        "description": "Apply to 25 different companies",
        "current_progress": 15,
        "target": 25,
        "progress_percentage": 60,
        "is_unlocked": false,
        "category": "applications"
      }
    ],
    "unlockConditions": {
      "test_master": {
        "tests_completed": 8,
        "average_score": 82.5,
        "days_remaining": 15
      },
      "application_expert": {
        "applications_submitted": 15,
        "companies_applied": 12,
        "days_remaining": 30
      }
    }
  }
}
```

---

## 📅 **4. Placement Calendar & Events**

### **4.1 Get Calendar Events**
```http
GET /api/calendar/events?start_date=2024-01-01&end_date=2024-01-31&event_type=interview&upcoming_only=true
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "events": [
      {
        "id": "ll0e8400-e29b-41d4-a716-446655440016",
        "title": "Technical Interview - TechCorp",
        "description": "Technical interview for Software Engineer position",
        "event_type": "interview",
        "start_date": "2024-01-20T15:00:00Z",
        "end_date": "2024-01-20T16:00:00Z",
        "location": "Online (Zoom)",
        "is_all_day": false,
        "reminder_minutes": 30,
        "is_active": true,
        "created_at": "2024-01-15T10:00:00Z",
        "application_id": "aa0e8400-e29b-41d4-a716-446655440005",
        "job_title": "Software Engineer - Full Stack",
        "company_name": "TechCorp Solutions"
      },
      {
        "id": "mm0e8400-e29b-41d4-a716-446655440017",
        "title": "Application Deadline - StartupXYZ",
        "description": "Last date to apply for Frontend Developer position",
        "event_type": "deadline",
        "start_date": "2024-01-25T23:59:59Z",
        "end_date": "2024-01-25T23:59:59Z",
        "location": null,
        "is_all_day": true,
        "reminder_minutes": 1440,
        "is_active": true,
        "created_at": "2024-01-15T10:00:00Z",
        "job_id": "770e8400-e29b-41d4-a716-446655440002",
        "job_title": "Frontend Developer",
        "company_name": "StartupXYZ"
      },
      {
        "id": "nn0e8400-e29b-41d4-a716-446655440018",
        "title": "Mock Test - JavaScript Fundamentals",
        "description": "Scheduled mock test for JavaScript fundamentals",
        "event_type": "test",
        "start_date": "2024-01-22T14:00:00Z",
        "end_date": "2024-01-22T15:00:00Z",
        "location": "Online Platform",
        "is_all_day": false,
        "reminder_minutes": 60,
        "is_active": true,
        "created_at": "2024-01-15T10:00:00Z",
        "test_id": "ee0e8400-e29b-41d4-a716-446655440009",
        "test_title": "JavaScript Fundamentals - Practice Test 1"
      }
    ],
    "total": 3,
    "pagination": {
      "limit": 50,
      "offset": 0,
      "has_more": false
    }
  }
}
```

### **4.2 Get Today's Events**
```http
GET /api/calendar/events/today
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "events": [
      {
        "id": "ll0e8400-e29b-41d4-a716-446655440016",
        "title": "Technical Interview - TechCorp",
        "description": "Technical interview for Software Engineer position",
        "event_type": "interview",
        "start_date": "2024-01-15T15:00:00Z",
        "end_date": "2024-01-15T16:00:00Z",
        "location": "Online (Zoom)",
        "is_all_day": false,
        "reminder_minutes": 30,
        "time_until_start": "2 hours 30 minutes"
      }
    ],
    "total": 1,
    "summary": {
      "interviews": 1,
      "deadlines": 0,
      "tests": 0
    }
  }
}
```

### **4.3 Get Upcoming Deadlines**
```http
GET /api/calendar/deadlines?days_ahead=7
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "deadlines": [
      {
        "id": "mm0e8400-e29b-41d4-a716-446655440017",
        "title": "Application Deadline - StartupXYZ",
        "description": "Last date to apply for Frontend Developer position",
        "deadline": "2024-01-25T23:59:59Z",
        "days_remaining": 10,
        "is_urgent": false,
        "job": {
          "id": "770e8400-e29b-41d4-a716-446655440002",
          "title": "Frontend Developer",
          "package": 12.0,
          "company": "StartupXYZ"
        }
      }
    ],
    "total": 1,
    "urgent_count": 0
  }
}
```

### **4.4 Create Calendar Event**
```http
POST /api/calendar/events
Authorization: Bearer <access_token>
```

**Request Payload:**
```json
{
  "title": "Technical Interview - TechCorp",
  "description": "Technical interview for Software Engineer position",
  "event_type": "interview",
  "start_date": "2024-01-20T15:00:00Z",
  "end_date": "2024-01-20T16:00:00Z",
  "location": "Online (Zoom)",
  "is_all_day": false,
  "reminder_minutes": 30,
  "application_id": "aa0e8400-e29b-41d4-a716-446655440005"
}
```

**Expected Response (Success - 201):**
```json
{
  "success": true,
  "message": "Calendar event created successfully",
  "data": {
    "event": {
      "id": "ll0e8400-e29b-41d4-a716-446655440016",
      "title": "Technical Interview - TechCorp",
      "description": "Technical interview for Software Engineer position",
      "event_type": "interview",
      "start_date": "2024-01-20T15:00:00Z",
      "end_date": "2024-01-20T16:00:00Z",
      "location": "Online (Zoom)",
      "is_all_day": false,
      "reminder_minutes": 30,
      "is_active": true,
      "created_at": "2024-01-15T10:00:00Z"
    }
  }
}
```

---

## 🔔 **5. Notifications System**

### **5.1 Get Notifications**
```http
GET /api/notifications?page=1&limit=20&type=application&is_read=false
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "mm0e8400-e29b-41d4-a716-446655440017",
        "title": "Application Status Updated",
        "message": "Your application for Software Engineer at TechCorp has been shortlisted",
        "type": "application",
        "priority": "high",
        "is_read": false,
        "action_url": "/applications/aa0e8400-e29b-41d4-a716-446655440005",
        "created_at": "2024-01-15T10:30:00Z",
        "application_id": "aa0e8400-e29b-41d4-a716-446655440005",
        "job_title": "Software Engineer - Full Stack",
        "company_name": "TechCorp Solutions"
      },
      {
        "id": "nn0e8400-e29b-41d4-a716-446655440018",
        "title": "New Job Posted",
        "message": "A new job matching your profile has been posted",
        "type": "job",
        "priority": "medium",
        "is_read": false,
        "action_url": "/jobs/770e8400-e29b-41d4-a716-446655440002",
        "created_at": "2024-01-15T09:00:00Z",
        "job_id": "770e8400-e29b-41d4-a716-446655440002",
        "job_title": "Frontend Developer",
        "company_name": "StartupXYZ"
      },
      {
        "id": "oo0e8400-e29b-41d4-a716-446655440019",
        "title": "Test Reminder",
        "message": "Your JavaScript Fundamentals test starts in 1 hour",
        "type": "test",
        "priority": "high",
        "is_read": false,
        "action_url": "/tests/ee0e8400-e29b-41d4-a716-446655440009",
        "created_at": "2024-01-15T13:00:00Z",
        "test_id": "ee0e8400-e29b-41d4-a716-446655440009",
        "test_title": "JavaScript Fundamentals - Practice Test 1"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 3,
      "totalPages": 1
    },
    "unread_count": 3,
    "summary": {
      "application": 1,
      "job": 1,
      "test": 1,
      "general": 0
    }
  }
}
```

### **5.2 Get Unread Notifications Count**
```http
GET /api/notifications/unread-count
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "unread_count": 5,
    "breakdown": {
      "application": 2,
      "job": 1,
      "test": 1,
      "general": 1
    },
    "high_priority_count": 2
  }
}
```

### **5.3 Mark Notification as Read**
```http
PUT /api/notifications/mm0e8400-e29b-41d4-a716-446655440017/read
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "message": "Notification marked as read",
  "data": {
    "notification": {
      "id": "mm0e8400-e29b-41d4-a716-446655440017",
      "is_read": true,
      "read_at": "2024-01-15T11:00:00Z"
    }
  }
}
```

### **5.4 Mark All Notifications as Read**
```http
PUT /api/notifications/read-all
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "message": "All notifications marked as read",
  "data": {
    "updated_count": 3
  }
}
```

### **5.5 Get Notification Preferences**
```http
GET /api/notifications/preferences
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "preferences": {
      "email_notifications": true,
      "push_notifications": true,
      "sms_notifications": false,
      "notification_types": {
        "application_updates": true,
        "new_jobs": true,
        "test_reminders": true,
        "deadline_reminders": true,
        "achievement_unlocks": true,
        "streak_reminders": true
      },
      "reminder_timing": {
        "interview_reminder": 30,
        "deadline_reminder": 1440,
        "test_reminder": 60
      }
    }
  }
}
```

### **5.6 Update Notification Preferences**
```http
PUT /api/notifications/preferences
Authorization: Bearer <access_token>
```

**Request Payload:**
```json
{
  "email_notifications": true,
  "push_notifications": true,
  "sms_notifications": false,
  "notification_types": {
    "application_updates": true,
    "new_jobs": true,
    "test_reminders": true,
    "deadline_reminders": true,
    "achievement_unlocks": true,
    "streak_reminders": false
  },
  "reminder_timing": {
    "interview_reminder": 60,
    "deadline_reminder": 1440,
    "test_reminder": 30
  }
}
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "message": "Notification preferences updated successfully",
  "data": {
    "preferences": {
      "email_notifications": true,
      "push_notifications": true,
      "sms_notifications": false,
      "notification_types": {
        "application_updates": true,
        "new_jobs": true,
        "test_reminders": true,
        "deadline_reminders": true,
        "achievement_unlocks": true,
        "streak_reminders": false
      },
      "reminder_timing": {
        "interview_reminder": 60,
        "deadline_reminder": 1440,
        "test_reminder": 30
      },
      "updated_at": "2024-01-15T11:00:00Z"
    }
  }
}
```

---

## 📝 **6. Error Handling**

### **Common Error Responses:**

**401 Unauthorized:**
```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "message": "Insufficient permissions"
}
```

**404 Not Found:**
```json
{
  "success": false,
  "message": "Resource not found"
}
```

**422 Validation Error:**
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "field": "email",
      "message": "\"email\" must be a valid email"
    }
  ]
}
```

**429 Too Many Requests:**
```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again later."
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

## 🔧 **7. Frontend Integration Examples**

### **7.1 Authentication Flow**
```javascript
// Student Registration
const registerStudent = async (studentData) => {
  const response = await fetch('/api/auth/signup', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      ...studentData,
      role: 'student'
    })
  });
  
  const result = await response.json();
  if (result.success) {
    localStorage.setItem('access_token', result.data.session.access_token);
    localStorage.setItem('refresh_token', result.data.session.refresh_token);
    window.location.href = '/dashboard';
  } else {
    displayErrors(result.errors);
  }
};

// Student Login
const loginStudent = async (credentials) => {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(credentials)
  });
  
  const result = await response.json();
  if (result.success) {
    localStorage.setItem('access_token', result.data.session.access_token);
    localStorage.setItem('refresh_token', result.data.session.refresh_token);
    window.location.href = '/dashboard';
  } else {
    showErrorMessage(result.message);
  }
};
```

### **7.2 Dashboard Integration**
```javascript
// Load Dashboard Stats
const loadDashboardStats = async () => {
  const response = await fetch('/api/dashboard/stats', {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('access_token')}`
    }
  });
  
  const result = await response.json();
  if (result.success) {
    updateDashboardUI(result.data);
  }
};

// Update Dashboard UI
const updateDashboardUI = (data) => {
  // Update application metrics
  document.getElementById('total-applications').textContent = data.applicationMetrics.totalApplications;
  document.getElementById('application-growth').textContent = `${data.applicationMetrics.applicationGrowth}%`;
  
  // Update academic metrics
  document.getElementById('tests-completed').textContent = data.academicMetrics.testsCompleted;
  document.getElementById('test-progress').textContent = `${data.academicMetrics.testProgressPercentage}%`;
  
  // Update profile metrics
  document.getElementById('profile-strength').textContent = `${data.profileMetrics.profileStrength}%`;
  
  // Update streak metrics
  document.getElementById('current-streak').textContent = data.streakMetrics.currentStreak;
  document.getElementById('total-points').textContent = data.streakMetrics.totalPoints;
};
```

### **7.3 Real-time Notifications**
```javascript
// Poll for new notifications
setInterval(async () => {
  const response = await fetch('/api/notifications/unread-count', {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('access_token')}`
    }
  });
  
  const result = await response.json();
  if (result.success && result.data.unread_count > 0) {
    updateNotificationBadge(result.data.unread_count);
    showNotificationToast(result.data.breakdown);
  }
}, 30000); // Check every 30 seconds

// Update notification badge
const updateNotificationBadge = (count) => {
  const badge = document.getElementById('notification-badge');
  badge.textContent = count;
  badge.style.display = count > 0 ? 'block' : 'none';
};
```

### **7.4 Calendar Integration**
```javascript
// Load calendar events
const loadCalendarEvents = async (startDate, endDate) => {
  const response = await fetch(`/api/calendar/events?start_date=${startDate}&end_date=${endDate}`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('access_token')}`
    }
  });
  
  const result = await response.json();
  if (result.success) {
    renderCalendarEvents(result.data.events);
  }
};

// Render calendar events
const renderCalendarEvents = (events) => {
  events.forEach(event => {
    const eventElement = createEventElement(event);
    document.getElementById('calendar-container').appendChild(eventElement);
  });
};
```

---

## 📋 **8. Testing Checklist**

### **Authentication:**
- [ ] Student registration with valid data
- [ ] Student registration with invalid data (validation errors)
- [ ] Student login with correct credentials
- [ ] Student login with incorrect credentials
- [ ] Token validation and refresh
- [ ] Logout functionality

### **Dashboard:**
- [ ] Load dashboard stats
- [ ] Display application metrics
- [ ] Display academic metrics
- [ ] Display profile strength
- [ ] Display streak information
- [ ] Real-time updates

### **Streak & Achievements:**
- [ ] Load current streak
- [ ] Display user goals
- [ ] Show achievement badges
- [ ] Track badge progress
- [ ] Update streak on activities

### **Calendar:**
- [ ] Load calendar events
- [ ] Display today's events
- [ ] Show upcoming deadlines
- [ ] Create new events
- [ ] Event reminders

### **Notifications:**
- [ ] Load notifications
- [ ] Mark as read
- [ ] Mark all as read
- [ ] Update preferences
- [ ] Real-time notification updates

---

This documentation provides comprehensive API details for student authentication and all student-specific modules including dashboard stats, streak tracking, calendar management, and notifications. Your frontend developer can use this to implement a complete student experience with real-time updates and interactive features. 