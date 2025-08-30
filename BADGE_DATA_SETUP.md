# 🏆 Badge System Data Setup Guide

This guide will help you create sample data for the badge system so you can see badges in your JSON responses.

## 📋 Prerequisites

1. **Database Schema**: Make sure you've run the streak achievement schema:
   ```sql
   -- Execute this in Supabase SQL Editor
   -- File: database/streak_achievement_schema.sql
   ```

2. **Server Running**: Ensure your Node.js server is running:
   ```bash
   npm start
   # or
   node server.js
   ```

3. **Dependencies**: Make sure you have the required packages:
   ```bash
   npm install axios
   ```

## 🚀 Step-by-Step Setup

### Step 1: Get Real User IDs

First, you need to get actual user IDs from your database:

```bash
# Get all users
node get_user_ids.js all

# Get only student users
node get_user_ids.js role student

# Get recent users
node get_user_ids.js recent

# Generate user ID array for badge script
node get_user_ids.js generate
```

The `generate` command will output something like:
```javascript
const SAMPLE_USER_IDS = [
  '550e8400-e29b-41d4-a716-446655440001', // john.doe@example.com
  '550e8400-e29b-41d4-a716-446655440002', // jane.smith@example.com
  '550e8400-e29b-41d4-a716-446655440003'  // bob.wilson@example.com
];
```

### Step 2: Update User IDs in Badge Script

Edit `create_badge_data.js` and replace the `SAMPLE_USER_IDS` array with the real user IDs you got from Step 1:

```javascript
// Replace this with real user IDs from your database
const SAMPLE_USER_IDS = [
  'your-actual-user-id-1',
  'your-actual-user-id-2', 
  'your-actual-user-id-3'
];
```

### Step 3: Create Sample Badge Data

Run the badge data creation script:

```bash
node create_badge_data.js
```

This script will:
- ✅ Create 45 days of sample activities for each user
- ✅ Create sample test results (for academic badges)
- ✅ Create sample applications (for application badges)
- ✅ Create sample resume data (for profile badges)
- ✅ Create sample user goals
- ✅ Check and award badges based on the data
- ✅ Display all badge information

### Step 4: Test the API Endpoints

Now test the API endpoints to see badges in JSON:

```bash
# Test all endpoints
node test_badge_api.js

# Quick test without authentication
node test_badge_api.js quick
```

## 📊 Expected JSON Responses

### 1. Streak Data Endpoint
```http
GET /api/streak/data
```

**Expected Response:**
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

### 2. Badges Endpoint
```http
GET /api/streak/badges
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "earned_badges": [
      {
        "id": "badge-uuid",
        "badge_id": "achievement-badge-uuid",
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
    "total_earned": 3,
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

### 3. Goals Endpoint
```http
GET /api/streak/goals
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "goals": [
      {
        "id": "goal-uuid",
        "goal_type": "weekly_tests",
        "goal_name": "Complete 5 mock tests this week",
        "target_value": 5,
        "current_value": 3,
        "goal_period": "weekly",
        "is_active": true,
        "is_completed": false,
        "progress_percentage": 60
      }
    ],
    "total": 3,
    "active": 2,
    "completed": 1
  }
}
```

## 🎯 Available Badges

The system includes 20 badges across 5 categories:

### Streak Badges
- 🎯 **First Steps** - Complete your first day of activity
- 🔥 **Week Warrior** - Maintain a 7-day streak
- ⚡ **Fortnight Fighter** - Maintain a 14-day streak
- 👑 **Monthly Master** - Maintain a 30-day streak
- 💎 **Century Club** - Maintain a 100-day streak

### Academic Badges
- 📝 **Test Taker** - Complete your first mock test
- 🏆 **Quiz Champion** - Complete 10 mock tests
- 🎓 **Exam Expert** - Complete 25 mock tests
- ⭐ **Perfect Score** - Achieve 100% on any test

### Application Badges
- 📄 **First Application** - Submit your first job application
- 🎯 **Job Hunter** - Submit 10 job applications
- 🤝 **Interview Ready** - Get shortlisted for an interview
- 🎉 **Offer Received** - Receive your first job offer

### Profile Badges
- 👤 **Profile Builder** - Complete 50% of your profile
- ✨ **Profile Perfect** - Complete 100% of your profile
- 📋 **Resume Master** - Create 3 different resume versions

### Special Badges
- 🌅 **Early Bird** - Login for 5 consecutive days
- 🏃 **Weekend Warrior** - Be active on weekends for 4 weeks
- 👑 **Consistency King** - Maintain daily activity for 21 days

## 🔧 Manual Testing with cURL

You can also test the endpoints manually using cURL:

```bash
# Get streak data
curl -X GET "http://localhost:3000/api/streak/data" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get badges
curl -X GET "http://localhost:3000/api/streak/badges" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get badges by category
curl -X GET "http://localhost:3000/api/streak/badges?category=streak" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Log activity
curl -X POST "http://localhost:3000/api/streak/activity" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "activity_type": "login",
    "points": 10,
    "metadata": {
      "source": "web",
      "session_duration": 30
    }
  }'
```

## 🧹 Cleanup

If you want to remove the sample data:

```bash
node create_badge_data.js cleanup
```

## 🐛 Troubleshooting

### Common Issues

1. **"User not found" errors**
   - Make sure you're using real user IDs from your database
   - Run `node get_user_ids.js generate` to get valid IDs

2. **"Table doesn't exist" errors**
   - Make sure you've run the streak achievement schema
   - Check that all tables are created in your database

3. **"Permission denied" errors**
   - Check your Supabase configuration
   - Ensure RLS policies are set up correctly

4. **"Badge not awarding" issues**
   - Check the badge unlock conditions in the schema
   - Verify that the data meets the requirements

### Debug Commands

```bash
# Check user data
node get_user_ids.js check <user-id>

# Quick API test
node test_badge_api.js quick

# Check database tables
# Run this in Supabase SQL Editor:
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE '%badge%' OR table_name LIKE '%streak%';
```

## 📈 Next Steps

After setting up the badge data:

1. **Test the frontend** - Make sure your UI displays the badge data correctly
2. **Monitor badge progression** - Check that badges unlock as users progress
3. **Customize badges** - Add new badges or modify existing ones
4. **Add notifications** - Implement badge award notifications
5. **Analytics** - Track badge completion rates and user engagement

## 🎉 Success Indicators

You'll know the setup is working when you see:

- ✅ Badges appearing in JSON responses
- ✅ Progress percentages for each badge
- ✅ Earned badges marked as "EARNED"
- ✅ Locked badges showing progress
- ✅ Badges organized by category
- ✅ Points and rewards displayed correctly

Happy badge hunting! 🏆 