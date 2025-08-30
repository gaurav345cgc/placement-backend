# Advanced Features API Documentation
## Mock Tests, Calendar, Notifications & More

**Base URL:** `http://localhost:3000`  
**Content-Type:** `application/json`  
**Authentication:** Bearer Token (JWT)

---

## 🧪 **1. Mock Tests System**

### **1.1 Get Test Categories**
```http
GET /api/mock-tests/categories
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "bb0e8400-e29b-41d4-a716-446655440006",
      "name": "Programming",
      "description": "Programming and coding tests",
      "icon": "code",
      "color": "#3B82F6",
      "is_active": true
    },
    {
      "id": "cc0e8400-e29b-41d4-a716-446655440007",
      "name": "Aptitude",
      "description": "Logical reasoning and aptitude tests",
      "icon": "brain",
      "color": "#10B981",
      "is_active": true
    }
  ]
}
```

### **1.2 Get Test Types by Category**
```http
GET /api/mock-tests/categories/bb0e8400-e29b-41d4-a716-446655440006/types?difficulty_level=beginner&limit=10
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "testTypes": [
      {
        "id": "dd0e8400-e29b-41d4-a716-446655440008",
        "name": "JavaScript Fundamentals",
        "description": "Test your JavaScript basics",
        "difficulty_level": "beginner",
        "duration_minutes": 30,
        "total_questions": 20,
        "passing_score": 70,
        "is_active": true,
        "test_categories": {
          "id": "bb0e8400-e29b-41d4-a716-446655440006",
          "name": "Programming",
          "description": "Programming and coding tests"
        }
      }
    ],
    "pagination": {
      "limit": 10,
      "offset": 0,
      "has_more": false
    }
  }
}
```

### **1.3 Get Available Tests**
```http
GET /api/mock-tests/available?category_id=bb0e8400-e29b-41d4-a716-446655440006&difficulty_level=beginner
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "tests": [
      {
        "id": "ee0e8400-e29b-41d4-a716-446655440009",
        "title": "JavaScript Fundamentals - Practice Test 1",
        "description": "Test your JavaScript basics with this comprehensive practice test",
        "test_type_id": "dd0e8400-e29b-41d4-a716-446655440008",
        "duration_minutes": 30,
        "total_questions": 20,
        "passing_score": 70,
        "is_active": true,
        "attempts_allowed": 3,
        "user_attempts": 1,
        "best_score": 85,
        "last_attempt_date": "2024-01-10T14:30:00Z"
      }
    ]
  }
}
```

### **1.4 Start Test**
```http
POST /api/mock-tests/ee0e8400-e29b-41d4-a716-446655440009/start
Authorization: Bearer <access_token>
```

**Expected Response (Success - 201):**
```json
{
  "success": true,
  "message": "Test started successfully",
  "data": {
    "test_attempt": {
      "id": "ff0e8400-e29b-41d4-a716-446655440010",
      "test_id": "ee0e8400-e29b-41d4-a716-446655440009",
      "user_id": "550e8400-e29b-41d4-a716-446655440000",
      "status": "in_progress",
      "started_at": "2024-01-15T14:00:00Z",
      "expires_at": "2024-01-15T14:30:00Z",
      "total_questions": 20,
      "questions_answered": 0
    },
    "questions": [
      {
        "id": "gg0e8400-e29b-41d4-a716-446655440011",
        "question_text": "What is the output of console.log(typeof null)?",
        "question_type": "multiple_choice",
        "options": [
          {
            "id": "hh0e8400-e29b-41d4-a716-446655440012",
            "option_text": "null",
            "is_correct": false
          },
          {
            "id": "ii0e8400-e29b-41d4-a716-446655440013",
            "option_text": "object",
            "is_correct": true
          },
          {
            "id": "jj0e8400-e29b-41d4-a716-446655440014",
            "option_text": "undefined",
            "is_correct": false
          },
          {
            "id": "kk0e8400-e29b-41d4-a716-446655440015",
            "option_text": "boolean",
            "is_correct": false
          }
        ]
      }
    ]
  }
}
```

### **1.5 Submit Test**
```http
POST /api/mock-tests/attempts/ff0e8400-e29b-41d4-a716-446655440010/submit
Authorization: Bearer <access_token>
```

**Request Payload:**
```json
{
  "responses": [
    {
      "question_id": "gg0e8400-e29b-41d4-a716-446655440011",
      "selected_options": ["ii0e8400-e29b-41d4-a716-446655440013"],
      "time_taken_seconds": 45
    }
  ]
}
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "message": "Test submitted successfully",
  "data": {
    "test_result": {
      "id": "ff0e8400-e29b-41d4-a716-446655440010",
      "score": 85,
      "percentage": 85.0,
      "total_questions": 20,
      "correct_answers": 17,
      "incorrect_answers": 3,
      "time_taken_minutes": 25,
      "status": "completed",
      "passed": true,
      "completed_at": "2024-01-15T14:25:00Z",
      "detailed_results": [
        {
          "question_id": "gg0e8400-e29b-41d4-a716-446655440011",
          "question_text": "What is the output of console.log(typeof null)?",
          "user_answer": "object",
          "correct_answer": "object",
          "is_correct": true,
          "time_taken_seconds": 45
        }
      ]
    }
  }
}
```

### **1.6 Get Test History**
```http
GET /api/mock-tests/history?page=1&limit=10&test_type_id=dd0e8400-e29b-41d4-a716-446655440008
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "test_history": [
      {
        "id": "ff0e8400-e29b-41d4-a716-446655440010",
        "test_title": "JavaScript Fundamentals - Practice Test 1",
        "score": 85,
        "percentage": 85.0,
        "status": "completed",
        "passed": true,
        "started_at": "2024-01-15T14:00:00Z",
        "completed_at": "2024-01-15T14:25:00Z",
        "time_taken_minutes": 25
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1,
      "totalPages": 1
    }
  }
}
```

---

## 📅 **2. Calendar & Events**

### **2.1 Get Calendar Events**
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
        "created_at": "2024-01-15T10:00:00Z"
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

### **2.2 Create Calendar Event**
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
  "reminder_minutes": 30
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

### **2.3 Get Today's Events**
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
        "reminder_minutes": 30
      }
    ],
    "total": 1
  }
}
```

---

## 🔔 **3. Notifications**

### **3.1 Get Notifications**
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
        "created_at": "2024-01-15T10:30:00Z"
      },
      {
        "id": "nn0e8400-e29b-41d4-a716-446655440018",
        "title": "New Job Posted",
        "message": "A new job matching your profile has been posted",
        "type": "job",
        "priority": "medium",
        "is_read": false,
        "action_url": "/jobs/770e8400-e29b-41d4-a716-446655440002",
        "created_at": "2024-01-15T09:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 2,
      "totalPages": 1
    },
    "unread_count": 2
  }
}
```

### **3.2 Mark Notification as Read**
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

### **3.3 Mark All Notifications as Read**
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
    "updated_count": 2
  }
}
```

---

## 🏆 **4. Streak & Achievements**

### **4.1 Get User Streaks**
```http
GET /api/streak/current
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "current_streak": {
      "id": "oo0e8400-e29b-41d4-a716-446655440019",
      "user_id": "550e8400-e29b-41d4-a716-446655440000",
      "streak_type": "daily_login",
      "current_count": 7,
      "longest_count": 15,
      "last_activity_date": "2024-01-15",
      "is_active": true
    },
    "streak_stats": {
      "total_streaks": 3,
      "total_achievements": 8,
      "current_level": "Bronze",
      "points": 1250,
      "next_level": "Silver",
      "points_needed": 500
    }
  }
}
```

### **4.2 Get Achievements**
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
        "category": "applications"
      },
      {
        "id": "qq0e8400-e29b-41d4-a716-446655440021",
        "title": "7-Day Login Streak",
        "description": "Logged in for 7 consecutive days",
        "icon": "streak",
        "points": 50,
        "is_unlocked": true,
        "unlocked_at": "2024-01-15T10:00:00Z",
        "category": "streaks"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 2,
      "totalPages": 1
    }
  }
}
```

### **4.3 Get Leaderboard**
```http
GET /api/streak/leaderboard?limit=10&period=monthly
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "leaderboard": [
      {
        "rank": 1,
        "user_id": "550e8400-e29b-41d4-a716-446655440000",
        "user_name": "John Doe",
        "points": 1250,
        "level": "Bronze",
        "department": "Computer Science"
      },
      {
        "rank": 2,
        "user_id": "rr0e8400-e29b-41d4-a716-446655440022",
        "user_name": "Jane Smith",
        "points": 1100,
        "level": "Bronze",
        "department": "Information Technology"
      }
    ],
    "user_rank": 1,
    "period": "monthly"
  }
}
```

---

## 📊 **5. Advanced Analytics**

### **5.1 Get Application Statistics (TPO Admin)**
```http
GET /api/applications/stats?period=monthly&department=Computer Science
Authorization: Bearer <tpo_admin_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalApplications": 150,
      "statusDistribution": {
        "applied": 45,
        "test": 30,
        "shortlisted": 25,
        "interview": 20,
        "offer": 15,
        "joined": 10,
        "rejected": 5
      },
      "totalPlaced": 10,
      "totalUnplaced": 140,
      "tierDistribution": {
        "Tier-1": 6,
        "Tier-2": 3,
        "Tier-3": 1
      },
      "successRate": 6.67,
      "averagePackage": 12.5,
      "departmentStats": {
        "Computer Science": {
          "totalApplications": 80,
          "placed": 6,
          "successRate": 7.5
        },
        "Information Technology": {
          "totalApplications": 70,
          "placed": 4,
          "successRate": 5.71
        }
      },
      "monthlyTrends": [
        {
          "month": "2024-01",
          "applications": 25,
          "placed": 2
        }
      ]
    }
  }
}
```

### **5.2 Get Job Statistics (TPO Admin)**
```http
GET /api/jobs/stats?period=monthly&industry=Technology
Authorization: Bearer <tpo_admin_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalJobs": 25,
      "statusDistribution": {
        "pending": 5,
        "approved": 15,
        "rejected": 3,
        "expired": 2
      },
      "tierDistribution": {
        "Tier-1": 10,
        "Tier-2": 8,
        "Tier-3": 7
      },
      "averagePackage": 14.2,
      "totalApplications": 150,
      "averageApplicationsPerJob": 6,
      "industryStats": {
        "Technology": {
          "totalJobs": 15,
          "averagePackage": 16.5,
          "totalApplications": 90
        },
        "Finance": {
          "totalJobs": 10,
          "averagePackage": 12.0,
          "totalApplications": 60
        }
      },
      "monthlyTrends": [
        {
          "month": "2024-01",
          "jobsPosted": 8,
          "applications": 45
        }
      ]
    }
  }
}
```

---

## 🔍 **6. Search & Filters**

### **6.1 Advanced Job Search**
```http
GET /api/jobs/search?q=software engineer&location=Bangalore&min_package=10&max_package=25&skills=JavaScript,React&job_type=full-time&experience_level=entry&tier=Tier-1&page=1&limit=10
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "jobs": [
      {
        "id": "770e8400-e29b-41d4-a716-446655440002",
        "title": "Software Engineer - Full Stack",
        "description": "We are looking for a talented Full Stack Developer...",
        "package": 18.50,
        "tier": "Tier-1",
        "location": "Bangalore, India",
        "job_type": "full-time",
        "experience_level": "entry",
        "skills_required": ["JavaScript", "React", "Node.js"],
        "companies": {
          "name": "TechCorp Solutions",
          "industry": "Technology",
          "logo_url": "https://example.com/logo.png"
        },
        "relevance_score": 0.95
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1,
      "totalPages": 1
    },
    "filters": {
      "applied_filters": {
        "location": "Bangalore",
        "min_package": 10,
        "max_package": 25,
        "skills": ["JavaScript", "React"],
        "job_type": "full-time",
        "experience_level": "entry",
        "tier": "Tier-1"
      }
    }
  }
}
```

---

## 📱 **7. Real-time Features**

### **7.1 Get Unread Notifications Count**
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
    }
  }
}
```

### **7.2 Get Dashboard Quick Stats**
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
    "profile_completion": 85
  }
}
```

---

## 🔧 **8. Integration Examples**

### **8.1 Complete User Flow Example**

**Step 1: User Registration**
```javascript
// Frontend code example
const registerUser = async (userData) => {
  const response = await fetch('/api/auth/signup', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(userData)
  });
  
  const result = await response.json();
  if (result.success) {
    // Store token and redirect
    localStorage.setItem('access_token', result.data.session.access_token);
    window.location.href = '/dashboard';
  } else {
    // Handle validation errors
    displayErrors(result.errors);
  }
};
```

**Step 2: Job Application**
```javascript
const applyToJob = async (jobId, resumeId) => {
  const response = await fetch('/api/applications', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('access_token')}`
    },
    body: JSON.stringify({ job_id: jobId, resume_id: resumeId })
  });
  
  const result = await response.json();
  if (result.success) {
    showSuccessMessage('Application submitted successfully!');
    // Refresh applications list
    loadApplications();
  } else {
    showErrorMessage(result.message);
  }
};
```

**Step 3: Real-time Updates**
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
  }
}, 30000); // Check every 30 seconds
```

---

This advanced features documentation provides comprehensive API details for all the sophisticated features of your placement tracker system. Your frontend developer can use this to implement rich, interactive features like mock tests, calendar management, notifications, and gamification elements. 