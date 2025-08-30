# Streak Tracker & Achievement System API Testing Guide

## 🎯 **Overview**

This guide covers the complete **Streak Tracker & Achievement System** backend APIs that provide advanced activity tracking, goal management, and achievement badges.

## 📋 **Setup Requirements**

### **1. Database Setup**
Run the streak achievement schema to create required tables:
```sql
-- Execute this in Supabase SQL Editor
-- File: database/streak_achievement_schema.sql
```

### **2. Sample Data Setup**
The schema includes default achievement badges. For testing, you'll need:
- User accounts (student, company, TPO admin)
- Sample activities
- Sample goals

## 🔗 **API Endpoints**

### **1. Log Activity**
```http
POST /api/streak/activity
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "activity_type": "login",
  "points": 10,
  "metadata": {
    "source": "web",
    "session_duration": 30
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Activity logged successfully",
  "data": {
    "activity_type": "login",
    "points_earned": 10,
    "new_badges": [
      {
        "badge_name": "First Steps",
        "badge_description": "Complete your first day of activity",
        "badge_icon": "🎯",
        "points_reward": 10
      }
    ]
  }
}
```

### **2. Get Advanced Streak Data**
```http
GET /api/streak/data
Authorization: Bearer <your_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "currentStreak": 7,
    "longestStreak": 12,
    "totalDays": 45,
    "weeklyGoal": 5,
    "weeklyProgress": 4,
    "monthlyProgress": 15,
    "totalPoints": 1250,
    "todayActivities": 3,
    "lastActivityDate": "2025-01-15"
  }
}
```

### **3. Get User Goals**
```http
GET /api/streak/goals?status=active
Authorization: Bearer <your_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "goals": [
      {
        "id": "uuid-here",
        "goal_type": "weekly_tests",
        "goal_name": "Complete 5 tests this week",
        "target_value": 5,
        "current_value": 3,
        "goal_period": "weekly",
        "is_active": true,
        "is_completed": false,
        "progress_percentage": 60
      }
    ],
    "total": 1,
    "active": 1,
    "completed": 0
  }
}
```

### **4. Create User Goal**
```http
POST /api/streak/goals
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "goal_type": "daily_login",
  "goal_name": "Login every day for a month",
  "target_value": 30,
  "goal_period": "monthly",
  "end_date": "2025-02-15"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Goal created successfully",
  "data": {
    "id": "uuid-here",
    "user_id": "user-uuid",
    "goal_type": "daily_login",
    "goal_name": "Login every day for a month",
    "target_value": 30,
    "current_value": 0,
    "goal_period": "monthly",
    "start_date": "2025-01-15",
    "end_date": "2025-02-15",
    "is_active": true,
    "is_completed": false,
    "created_at": "2025-01-15T10:00:00Z"
  }
}
```

### **5. Update Goal Progress**
```http
PUT /api/streak/goals/{goal-id}/progress
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "current_value": 15
}
```

**Response:**
```json
{
  "success": true,
  "message": "Goal progress updated successfully",
  "data": {
    "id": "uuid-here",
    "current_value": 15,
    "is_completed": false,
    "progress_percentage": 50
  }
}
```

### **6. Get User Badges**
```http
GET /api/streak/badges?category=streak
Authorization: Bearer <your_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "earned_badges": [
      {
        "id": "uuid-here",
        "badge_id": "badge-uuid",
        "earned_at": "2025-01-15T10:00:00Z",
        "achievement_badges": {
          "badge_name": "Week Warrior",
          "badge_description": "Maintain a 7-day streak",
          "badge_category": "streak",
          "badge_icon": "🔥",
          "badge_color": "#F59E0B",
          "points_reward": 25,
          "rarity": "common"
        }
      }
    ],
    "total_earned": 1,
    "badges_by_category": {
      "streak": [
        {
          "id": "badge-uuid",
          "badge_name": "First Steps",
          "badge_description": "Complete your first day of activity",
          "badge_category": "streak",
          "badge_icon": "🎯",
          "is_earned": true,
          "progress": 100,
          "current_progress": 1
        }
      ],
      "academic": [],
      "application": [],
      "profile": [],
      "special": []
    },
    "total_badges": 20
  }
}
```

### **7. Get Badge Progress**
```http
GET /api/streak/badges/{badge-id}/progress
Authorization: Bearer <your_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "badge": {
      "id": "badge-uuid",
      "badge_name": "Monthly Master",
      "badge_description": "Maintain a 30-day streak",
      "unlock_condition_type": "streak_days",
      "unlock_condition_value": 30,
      "points_reward": 100
    },
    "progress": {
      "current_progress": 7,
      "target_progress": 30,
      "progress_percentage": 23
    },
    "is_earned": false,
    "earned_at": null
  }
}
```

### **8. Get Activity History**
```http
GET /api/streak/activities?limit=10&activity_type=login
Authorization: Bearer <your_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "activities": [
      {
        "id": "uuid-here",
        "user_id": "user-uuid",
        "activity_type": "login",
        "activity_date": "2025-01-15",
        "activity_time": "2025-01-15T10:00:00Z",
        "points_earned": 10,
        "metadata": {
          "source": "web"
        }
      }
    ],
    "total": 1,
    "has_more": false
  }
}
```

## 🧪 **Testing Scenarios**

### **Scenario 1: Complete Streak Workflow**

**Setup:**
1. Login as a student
2. Log daily activities
3. Create goals
4. Track progress

**Test Flow:**
```bash
# 1. Log activity
curl -X POST "http://localhost:3000/api/streak/activity" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"activity_type": "login", "points": 10}'

# 2. Get streak data
curl -X GET "http://localhost:3000/api/streak/data" \
  -H "Authorization: Bearer YOUR_TOKEN"

# 3. Create goal
curl -X POST "http://localhost:3000/api/streak/goals" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"goal_type": "daily_login", "goal_name": "Login streak", "target_value": 7, "goal_period": "weekly"}'

# 4. Update goal progress
curl -X PUT "http://localhost:3000/api/streak/goals/GOAL_ID/progress" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"current_value": 3}'

# 5. Check badges
curl -X GET "http://localhost:3000/api/streak/badges" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### **Scenario 2: Achievement Badge Unlocking**

**Setup:**
1. Complete various activities
2. Check badge progress
3. Verify badge unlocking

**Test Flow:**
```bash
# 1. Log multiple activities
curl -X POST "http://localhost:3000/api/streak/activity" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"activity_type": "test_completed", "points": 25}'

# 2. Check specific badge progress
curl -X GET "http://localhost:3000/api/streak/badges/BADGE_ID/progress" \
  -H "Authorization: Bearer YOUR_TOKEN"

# 3. Get all badges
curl -X GET "http://localhost:3000/api/streak/badges?category=academic" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 📊 **Sample Data Creation**

### **Create Sample Activities**
```sql
-- Insert sample activities for testing
INSERT INTO daily_activities (user_id, activity_type, activity_date, points_earned, metadata)
SELECT 
    'your-user-id-here',
    'login',
    CURRENT_DATE - INTERVAL '1 day' * generate_series(0, 14),
    10,
    '{"source": "web"}'::jsonb
ON CONFLICT DO NOTHING;
```

### **Create Sample Goals**
```sql
-- Insert sample goals
INSERT INTO user_goals (user_id, goal_type, goal_name, target_value, goal_period, start_date)
VALUES 
    ('your-user-id-here', 'daily_login', 'Login every day', 30, 'monthly', CURRENT_DATE),
    ('your-user-id-here', 'weekly_tests', 'Complete 5 tests', 5, 'weekly', CURRENT_DATE);
```

## 🔧 **Manual Testing with Postman**

### **Step 1: Setup Collection**
1. Create a new Postman collection: "Streak Achievement API Tests"
2. Add environment variables for tokens

### **Step 2: Authentication**
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "student@example.com",
  "password": "password123"
}
```

### **Step 3: Test Activity Logging**
```http
POST /api/streak/activity
Authorization: Bearer {{student_token}}
Content-Type: application/json

{
  "activity_type": "login",
  "points": 10,
  "metadata": {
    "source": "postman_test"
  }
}
```

### **Step 4: Test Streak Data**
```http
GET /api/streak/data
Authorization: Bearer {{student_token}}
```

### **Step 5: Test Goal Management**
```http
POST /api/streak/goals
Authorization: Bearer {{student_token}}
Content-Type: application/json

{
  "goal_type": "daily_login",
  "goal_name": "Test Goal",
  "target_value": 7,
  "goal_period": "weekly"
}
```

### **Step 6: Test Badge System**
```http
GET /api/streak/badges
Authorization: Bearer {{student_token}}
```

## 🚨 **Error Scenarios**

### **1. Invalid Activity Type**
```http
POST /api/streak/activity
Authorization: Bearer <token>
Content-Type: application/json

{
  "activity_type": "invalid_type",
  "points": 10
}
```
**Expected:** 400 Bad Request

### **2. Invalid Goal Period**
```http
POST /api/streak/goals
Authorization: Bearer <token>
Content-Type: application/json

{
  "goal_type": "test",
  "goal_name": "Test Goal",
  "target_value": 5,
  "goal_period": "invalid"
}
```
**Expected:** 400 Bad Request

### **3. Unauthorized Access**
```http
GET /api/streak/data
```
**Expected:** 401 Unauthorized

## 📈 **Performance Testing**

### **1. Response Time**
- Activity logging should complete within 1 second
- Streak data should load within 2 seconds
- Badge calculations should complete within 3 seconds

### **2. Data Accuracy**
- Streak calculations should be accurate
- Goal progress should update correctly
- Badge unlocking should work properly

## ✅ **Validation Checklist**

### **Activity Logging**
- [ ] Activities are logged correctly
- [ ] Points are awarded properly
- [ ] Badge checking works on activity log
- [ ] Duplicate activities are handled correctly

### **Streak Tracking**
- [ ] Current streak calculation is accurate
- [ ] Longest streak tracking works
- [ ] Weekly/monthly progress is correct
- [ ] Points accumulation is accurate

### **Goal Management**
- [ ] Goals can be created successfully
- [ ] Goal progress updates correctly
- [ ] Goal completion detection works
- [ ] Goal filtering by status works

### **Badge System**
- [ ] Badge progress calculation is accurate
- [ ] Badge unlocking works correctly
- [ ] Badge categorization works
- [ ] Badge metadata is complete

### **Activity History**
- [ ] Activity history is retrieved correctly
- [ ] Pagination works properly
- [ ] Activity filtering works
- [ ] Activity metadata is preserved

## 🎯 **Success Criteria**

1. **All endpoints return correct status codes** for valid requests
2. **Activity logging triggers badge checking** automatically
3. **Streak calculations are accurate** and real-time
4. **Goal management works** with proper progress tracking
5. **Badge system unlocks achievements** based on user actions
6. **Error handling works correctly** for invalid requests
7. **Performance meets requirements** for all operations

## 🔄 **Next Steps**

After successful testing:
1. Integrate with frontend components
2. Implement real-time notifications for badge unlocks
3. Add gamification features (leaderboards, competitions)
4. Create advanced analytics and reporting
5. Implement social features (sharing achievements) 