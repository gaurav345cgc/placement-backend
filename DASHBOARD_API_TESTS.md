# Dashboard Stats & Metrics API Testing Guide

## 🎯 **Overview**

This guide covers the new Dashboard Stats & Metrics backend APIs that provide dynamic, personalized data for the student dashboard.

## 📋 **Setup Requirements**

### **1. Database Setup**
Run the dashboard schema to create required tables:
```sql
-- Execute this in Supabase SQL Editor
-- File: database/dashboard_schema.sql
```

### **2. Sample Data Setup**
The schema includes sample mock tests. For testing, you'll need:
- User accounts (student, company, TPO admin)
- Sample test results
- Sample user activities

## 🔗 **API Endpoints**

### **1. Get Dashboard Statistics**
```http
GET /api/dashboard/stats
Authorization: Bearer <your_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "applicationMetrics": {
      "totalApplications": 5,
      "applicationTrend": 2,
      "currentMonthApplications": 3,
      "previousMonthApplications": 1,
      "interviewCount": 2,
      "interviewTrend": 1,
      "statusDistribution": {
        "applied": 2,
        "test": 1,
        "shortlisted": 1,
        "interview": 1,
        "offer": 0,
        "joined": 0,
        "rejected": 0,
        "withdrawn": 0
      }
    },
    "academicMetrics": {
      "testsCompleted": 8,
      "totalTests": 8,
      "testProgress": 100,
      "averageScore": 75,
      "recentScores": [
        {
          "testId": "uuid-here",
          "score": 80,
          "completedAt": "2025-01-15T10:00:00Z"
        }
      ]
    },
    "profileMetrics": {
      "profileScore": 85,
      "profileProgress": 85,
      "missingSections": ["certifications"],
      "completedSections": ["personal_info", "education", "experience", "skills", "projects", "achievements"],
      "resumeVersion": 1,
      "lastUpdated": "2025-01-15T10:00:00Z"
    }
  }
}
```

### **2. Get Streak Data**
```http
GET /api/dashboard/streak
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
    "lastActivityDate": "2025-01-15"
  }
}
```

## 🧪 **Testing Scenarios**

### **Scenario 1: Student Dashboard Stats**

**Setup:**
1. Login as a student
2. Create some job applications
3. Complete some mock tests
4. Update resume

**Test:**
```http
GET /api/dashboard/stats
Authorization: Bearer <student_token>
```

**Expected:**
- Application metrics based on student's applications
- Academic metrics from completed tests
- Profile metrics from resume completeness

### **Scenario 2: Company Dashboard Stats**

**Setup:**
1. Login as a company
2. Create jobs
3. Have students apply to those jobs

**Test:**
```http
GET /api/dashboard/stats
Authorization: Bearer <company_token>
```

**Expected:**
- Application metrics for jobs created by the company
- No academic metrics (not applicable for companies)
- No profile metrics (not applicable for companies)

### **Scenario 3: TPO Admin Dashboard Stats**

**Setup:**
1. Login as TPO admin

**Test:**
```http
GET /api/dashboard/stats
Authorization: Bearer <tpo_admin_token>
```

**Expected:**
- Application metrics for all applications in the system
- Academic metrics (if TPO admin has test results)
- Profile metrics (if TPO admin has resume)

### **Scenario 4: Streak Tracking**

**Setup:**
1. Login as a student
2. Perform various activities (login, complete tests, submit applications)

**Test:**
```http
GET /api/dashboard/streak
Authorization: Bearer <student_token>
```

**Expected:**
- Current streak calculation
- Longest streak from historical data
- Weekly progress tracking

## 📊 **Sample Data Creation**

### **Create Sample Test Results**
```sql
-- Insert sample test results for a student
INSERT INTO test_results (user_id, test_id, score, total_questions, correct_answers, time_taken_minutes)
SELECT 
    'student-user-id-here',
    id,
    FLOOR(RANDOM() * 30) + 70, -- Random score between 70-100
    20,
    FLOOR(RANDOM() * 15) + 10, -- Random correct answers
    FLOOR(RANDOM() * 30) + 30  -- Random time taken
FROM mock_tests
LIMIT 5;
```

### **Create Sample User Activities**
```sql
-- Insert sample activities for streak tracking
INSERT INTO user_activities (user_id, activity_type, activity_date)
SELECT 
    'student-user-id-here',
    'login',
    CURRENT_DATE - INTERVAL '1 day' * generate_series(0, 14)
ON CONFLICT DO NOTHING;
```

## 🔧 **Manual Testing with Postman**

### **Step 1: Setup Collection**
1. Create a new Postman collection: "Dashboard API Tests"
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

### **Step 3: Test Dashboard Stats**
```http
GET /api/dashboard/stats
Authorization: Bearer {{student_token}}
```

### **Step 4: Test Streak Data**
```http
GET /api/dashboard/streak
Authorization: Bearer {{student_token}}
```

## 🚨 **Error Scenarios**

### **1. Unauthorized Access**
```http
GET /api/dashboard/stats
```
**Expected:** 401 Unauthorized

### **2. Invalid Token**
```http
GET /api/dashboard/stats
Authorization: Bearer invalid-token
```
**Expected:** 401 Unauthorized

### **3. Database Connection Issues**
- Simulate by temporarily disabling database
- **Expected:** 500 Internal Server Error

## 📈 **Performance Testing**

### **1. Response Time**
- Dashboard stats should load within 2 seconds
- Streak data should load within 1 second

### **2. Data Accuracy**
- Application counts should match actual applications
- Test progress should be calculated correctly
- Profile score should reflect resume completeness

## ✅ **Validation Checklist**

### **Application Metrics**
- [ ] Total applications count is accurate
- [ ] Month-over-month trend calculation is correct
- [ ] Interview count includes test, interview, and offer statuses
- [ ] Status distribution shows all application statuses

### **Academic Metrics**
- [ ] Tests completed count matches user's test results
- [ ] Test progress percentage is calculated correctly
- [ ] Average score is accurate
- [ ] Recent scores show latest 5 test results

### **Profile Metrics**
- [ ] Profile score reflects resume completeness and quality
- [ ] Profile progress percentage is accurate
- [ ] Missing sections are correctly identified
- [ ] Completed sections are correctly identified

### **Streak Data**
- [ ] Current streak calculation is accurate
- [ ] Longest streak reflects historical data
- [ ] Weekly progress tracks current week activities
- [ ] Total days count is correct

## 🎯 **Success Criteria**

1. **All endpoints return 200 status codes** for valid requests
2. **Data is accurate and up-to-date** based on user's actual data
3. **Response times are under 2 seconds** for dashboard stats
4. **Error handling works correctly** for invalid requests
5. **Role-based access control** functions properly

## 🔄 **Next Steps**

After successful testing:
1. Integrate with frontend dashboard components
2. Implement real-time updates using WebSocket
3. Add caching for improved performance
4. Create additional metrics and analytics 