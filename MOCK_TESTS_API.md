# Mock Tests & Recommendations API Documentation

## Overview
The Mock Tests & Recommendations API provides a comprehensive test management system with AI-powered recommendations, performance analytics, learning paths, and leaderboards for placement preparation.

## Base URL
```
http://localhost:3000/api/mock-tests
```

## Authentication
Most endpoints require authentication using Bearer token:
```
Authorization: Bearer <your_access_token>
```

## Features

### 🎯 **Core Features**
- **Test Categories & Types**: Organized test structure
- **Mock Tests**: Create and manage practice tests
- **Test Attempts**: Start, take, and submit tests
- **Performance Analytics**: Detailed performance tracking
- **AI Recommendations**: Smart test suggestions
- **Learning Paths**: Personalized learning journeys
- **Leaderboards**: Competitive rankings

### 🤖 **AI-Powered Features**
- Personalized test recommendations
- Performance pattern analysis
- Learning path optimization
- Difficulty progression suggestions

## API Endpoints

### 📚 **Test Categories & Types**

#### Get All Test Categories
**GET** `/api/mock-tests/categories`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Programming",
      "description": "Programming and coding tests",
      "icon": "code",
      "color": "#3B82F6",
      "is_active": true
    }
  ]
}
```

#### Get Test Types by Category
**GET** `/api/mock-tests/categories/:categoryId/types`

**Query Parameters:**
- `difficulty_level` (optional): Filter by difficulty
- `limit` (optional, default: 50): Number of results
- `offset` (optional, default: 0): Pagination offset

**Response:**
```json
{
  "success": true,
  "data": {
    "test_types": [
      {
        "id": "uuid",
        "name": "JavaScript Fundamentals",
        "description": "Test your knowledge of JavaScript basics",
        "difficulty_level": "intermediate",
        "estimated_duration": 45,
        "total_questions": 30,
        "passing_score": 70,
        "test_categories": {
          "id": "uuid",
          "name": "Programming",
          "description": "Programming and coding tests",
          "icon": "code",
          "color": "#3B82F6"
        }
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

### 📝 **Mock Tests**

#### Get All Mock Tests
**GET** `/api/mock-tests`

**Query Parameters:**
- `test_type_id` (optional): Filter by test type
- `difficulty_level` (optional): Filter by difficulty
- `is_active` (optional, default: true): Filter by active status
- `limit` (optional, default: 50): Number of results
- `offset` (optional, default: 0): Pagination offset

**Response:**
```json
{
  "success": true,
  "data": {
    "tests": [
      {
        "id": "uuid",
        "title": "JavaScript Fundamentals - Practice Test 1",
        "description": "A comprehensive test covering JavaScript basics",
        "instructions": "This test contains 30 multiple-choice questions...",
        "difficulty_level": "intermediate",
        "duration_minutes": 45,
        "total_questions": 30,
        "passing_score": 70,
        "max_attempts": 3,
        "is_timed": true,
        "is_randomized": true,
        "test_types": {
          "id": "uuid",
          "name": "JavaScript Fundamentals",
          "difficulty_level": "intermediate",
          "test_categories": {
            "id": "uuid",
            "name": "Programming",
            "icon": "code",
            "color": "#3B82F6"
          }
        }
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

#### Get Mock Test by ID
**GET** `/api/mock-tests/:id`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "JavaScript Fundamentals - Practice Test 1",
    "description": "A comprehensive test covering JavaScript basics",
    "instructions": "This test contains 30 multiple-choice questions...",
    "difficulty_level": "intermediate",
    "duration_minutes": 45,
    "total_questions": 30,
    "passing_score": 70,
    "max_attempts": 3,
    "is_timed": true,
    "is_randomized": true,
    "test_types": {
      "id": "uuid",
      "name": "JavaScript Fundamentals",
      "difficulty_level": "intermediate",
      "test_categories": {
        "id": "uuid",
        "name": "Programming",
        "icon": "code",
        "color": "#3B82F6"
      }
    }
  }
}
```

#### Create Mock Test
**POST** `/api/mock-tests` *(TPO Admin only)*

**Request Body:**
```json
{
  "test_type_id": "uuid",
  "title": "Advanced JavaScript Test",
  "description": "Test for advanced JavaScript concepts",
  "instructions": "Complete all questions within the time limit",
  "difficulty_level": "advanced",
  "duration_minutes": 60,
  "total_questions": 40,
  "passing_score": 75,
  "max_attempts": 3,
  "is_timed": true,
  "is_randomized": true
}
```

### 🎯 **Test Attempts**

#### Start Test Attempt
**POST** `/api/mock-tests/attempts/start`

**Request Body:**
```json
{
  "test_id": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Test attempt started successfully",
  "data": {
    "attempt": {
      "id": "uuid",
      "user_id": "uuid",
      "test_id": "uuid",
      "attempt_number": 1,
      "start_time": "2024-02-10T10:00:00Z",
      "status": "in_progress"
    },
    "test": {
      "id": "uuid",
      "title": "JavaScript Fundamentals - Practice Test 1",
      "duration_minutes": 45,
      "total_questions": 30,
      "instructions": "This test contains 30 multiple-choice questions...",
      "is_timed": true
    }
  }
}
```

#### Submit Test Attempt
**POST** `/api/mock-tests/attempts/submit`

**Request Body:**
```json
{
  "attempt_id": "uuid",
  "responses": [
    {
      "question_id": "uuid",
      "selected_options": ["option-uuid-1", "option-uuid-2"],
      "text_response": "Optional text for essay questions",
      "time_taken_seconds": 30
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Test submitted successfully",
  "data": {
    "attempt": {
      "id": "uuid",
      "end_time": "2024-02-10T10:45:00Z",
      "time_taken_minutes": 45,
      "score": 25,
      "percentage_score": 83.33,
      "passed": true,
      "status": "completed"
    },
    "results": {
      "total_score": 25,
      "percentage_score": 83.33,
      "correct_answers": 25,
      "total_questions": 30,
      "passed": true,
      "time_taken_minutes": 45
    }
  }
}
```

#### Get User Test Attempts
**GET** `/api/mock-tests/attempts`

**Query Parameters:**
- `test_id` (optional): Filter by specific test
- `status` (optional): Filter by attempt status
- `limit` (optional, default: 50): Number of results
- `offset` (optional, default: 0): Pagination offset

**Response:**
```json
{
  "success": true,
  "data": {
    "attempts": [
      {
        "id": "uuid",
        "attempt_number": 1,
        "start_time": "2024-02-10T10:00:00Z",
        "end_time": "2024-02-10T10:45:00Z",
        "time_taken_minutes": 45,
        "score": 25,
        "percentage_score": 83.33,
        "passed": true,
        "status": "completed",
        "mock_tests": {
          "id": "uuid",
          "title": "JavaScript Fundamentals - Practice Test 1",
          "difficulty_level": "intermediate",
          "test_types": {
            "id": "uuid",
            "name": "JavaScript Fundamentals",
            "test_categories": {
              "id": "uuid",
              "name": "Programming"
            }
          }
        }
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

### 📊 **Performance Analytics**

#### Get User Performance Summary
**GET** `/api/mock-tests/performance/summary`

**Query Parameters:**
- `test_type_id` (optional): Filter by test type

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "test_type_id": "uuid",
      "total_attempts": 5,
      "total_tests_passed": 4,
      "average_score": 78.5,
      "best_score": 95,
      "total_time_spent_minutes": 225,
      "last_attempt_date": "2024-02-10T10:45:00Z",
      "improvement_rate": 12.5,
      "test_types": {
        "id": "uuid",
        "name": "JavaScript Fundamentals",
        "difficulty_level": "intermediate",
        "test_categories": {
          "id": "uuid",
          "name": "Programming",
          "icon": "code",
          "color": "#3B82F6"
        }
      }
    }
  ]
}
```

#### Get Performance Trends
**GET** `/api/mock-tests/performance/trends`

**Query Parameters:**
- `test_type_id` (optional): Filter by test type
- `period_type` (optional, default: monthly): daily, weekly, monthly
- `limit` (optional, default: 12): Number of periods

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "test_type_id": "uuid",
      "period_type": "monthly",
      "period_start": "2024-01-01",
      "period_end": "2024-01-31",
      "tests_taken": 8,
      "tests_passed": 7,
      "average_score": 82.5,
      "total_time_spent_minutes": 360
    }
  ]
}
```

### 🤖 **AI Recommendations**

#### Get AI Recommendations
**GET** `/api/mock-tests/recommendations`

**Query Parameters:**
- `limit` (optional, default: 5): Number of recommendations
- `test_type_id` (optional): Filter by test type

**Response:**
```json
{
  "success": true,
  "data": {
    "recommendations": [
      {
        "test_type_id": "uuid",
        "test_type_name": "Python Programming",
        "category_name": "Programming",
        "difficulty_level": "intermediate",
        "confidence_score": 0.85,
        "reasoning": "Based on your strong JavaScript performance, you're ready for Python",
        "estimated_duration": 60,
        "total_questions": 40,
        "passing_score": 75
      }
    ],
    "user_performance_summary": {
      "total_tests_taken": 15,
      "average_score": 78.5,
      "strong_areas": [
        {
          "category": "Programming",
          "test_type": "JavaScript Fundamentals",
          "average_score": 85.0
        }
      ],
      "weak_areas": [
        {
          "category": "Data Structures",
          "test_type": "Arrays and Strings",
          "average_score": 45.0
        }
      ]
    }
  }
}
```

#### Save Recommendation Feedback
**POST** `/api/mock-tests/recommendations/feedback`

**Request Body:**
```json
{
  "feedback": "accepted",
  "test_type_id": "uuid",
  "test_id": "uuid"
}
```

**Feedback Types:**
- `accepted`: User accepted the recommendation
- `rejected`: User rejected the recommendation
- `completed`: User completed the recommended test
- `ignored`: User ignored the recommendation

### 🛤️ **Learning Paths**

#### Create Learning Path
**POST** `/api/mock-tests/learning-paths`

**Request Body:**
```json
{
  "path_name": "Full Stack Developer Path",
  "description": "Comprehensive path to become a full stack developer",
  "target_role": "Full Stack Developer",
  "difficulty_level": "intermediate",
  "estimated_duration_days": 90,
  "steps": [
    {
      "test_type_id": "uuid",
      "test_id": "uuid",
      "step_type": "test"
    },
    {
      "test_type_id": "uuid",
      "step_type": "practice"
    }
  ]
}
```

**Step Types:**
- `test`: Formal assessment
- `practice`: Practice exercises
- `review`: Review sessions
- `assessment`: Progress assessment

#### Get User Learning Paths
**GET** `/api/mock-tests/learning-paths`

**Query Parameters:**
- `is_active` (optional, default: true): Filter by active status

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "path_name": "Full Stack Developer Path",
      "description": "Comprehensive path to become a full stack developer",
      "target_role": "Full Stack Developer",
      "difficulty_level": "intermediate",
      "estimated_duration_days": 90,
      "current_progress": 0,
      "calculated_progress": 33,
      "total_steps": 3,
      "completed_steps": 1,
      "learning_path_steps": [
        {
          "id": "uuid",
          "step_order": 1,
          "step_type": "test",
          "is_completed": true,
          "completed_at": "2024-02-10T10:45:00Z",
          "test_types": {
            "id": "uuid",
            "name": "JavaScript Fundamentals",
            "difficulty_level": "intermediate"
          }
        }
      ]
    }
  ]
}
```

#### Update Learning Path Step
**PUT** `/api/mock-tests/learning-paths/steps/:step_id`

**Request Body:**
```json
{
  "is_completed": true
}
```

### 🏆 **Leaderboards**

#### Get Leaderboard
**GET** `/api/mock-tests/leaderboard`

**Query Parameters:**
- `test_type_id` (required): Test type for leaderboard
- `period_type` (optional, default: monthly): daily, weekly, monthly, all_time
- `limit` (optional, default: 50): Number of results
- `offset` (optional, default: 0): Pagination offset

**Response:**
```json
{
  "success": true,
  "data": {
    "leaderboard": [
      {
        "rank_position": 1,
        "score": 95,
        "tests_taken": 5,
        "average_score": 92.5,
        "total_time_minutes": 225,
        "period_start": "2024-02-01",
        "period_end": "2024-02-29",
        "user": {
          "id": "uuid",
          "name": "John Doe",
          "email": "jo***@example.com"
        },
        "test_type": {
          "id": "uuid",
          "name": "JavaScript Fundamentals",
          "difficulty_level": "intermediate",
          "test_categories": {
            "id": "uuid",
            "name": "Programming",
            "icon": "code",
            "color": "#3B82F6"
          }
        }
      }
    ],
    "total": 1,
    "pagination": {
      "limit": 50,
      "offset": 0,
      "has_more": false
    },
    "period_type": "monthly",
    "test_type": {
      "id": "uuid",
      "name": "JavaScript Fundamentals"
    }
  }
}
```

#### Get User Leaderboard Position
**GET** `/api/mock-tests/leaderboard/position`

**Query Parameters:**
- `test_type_id` (required): Test type for leaderboard
- `period_type` (optional, default: monthly): daily, weekly, monthly, all_time

**Response:**
```json
{
  "success": true,
  "data": {
    "rank_position": 5,
    "score": 85,
    "tests_taken": 3,
    "average_score": 78.5,
    "total_time_minutes": 135
  }
}
```

## Data Models

### Test Categories
```json
{
  "id": "uuid",
  "name": "string (max 100 chars)",
  "description": "text",
  "icon": "string (max 50 chars)",
  "color": "string (hex color)",
  "is_active": "boolean",
  "created_at": "timestamp",
  "updated_at": "timestamp"
}
```

### Test Types
```json
{
  "id": "uuid",
  "category_id": "uuid",
  "name": "string (max 100 chars)",
  "description": "text",
  "difficulty_level": "beginner | intermediate | advanced | expert",
  "estimated_duration": "integer (minutes)",
  "total_questions": "integer",
  "passing_score": "integer (0-100)",
  "is_active": "boolean",
  "created_at": "timestamp",
  "updated_at": "timestamp"
}
```

### Mock Tests
```json
{
  "id": "uuid",
  "test_type_id": "uuid",
  "title": "string (max 255 chars)",
  "description": "text",
  "instructions": "text",
  "difficulty_level": "beginner | intermediate | advanced | expert",
  "duration_minutes": "integer (1-480)",
  "total_questions": "integer (1-200)",
  "passing_score": "integer (0-100)",
  "max_attempts": "integer (1-10)",
  "is_timed": "boolean",
  "is_randomized": "boolean",
  "is_active": "boolean",
  "created_by": "uuid",
  "created_at": "timestamp",
  "updated_at": "timestamp"
}
```

### Test Attempts
```json
{
  "id": "uuid",
  "user_id": "uuid",
  "test_id": "uuid",
  "attempt_number": "integer",
  "start_time": "timestamp",
  "end_time": "timestamp",
  "time_taken_minutes": "integer",
  "score": "integer",
  "percentage_score": "decimal (5,2)",
  "passed": "boolean",
  "status": "in_progress | completed | abandoned | timed_out",
  "ip_address": "inet",
  "user_agent": "text",
  "created_at": "timestamp",
  "updated_at": "timestamp"
}
```

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "field": "test_id",
      "message": "test_id is required"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Authentication required"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Mock test not found"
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

### Complete Test Flow
```bash
# 1. Get available test categories
curl -X GET "http://localhost:3000/api/mock-tests/categories"

# 2. Get test types for a category
curl -X GET "http://localhost:3000/api/mock-tests/categories/{categoryId}/types"

# 3. Get available mock tests
curl -X GET "http://localhost:3000/api/mock-tests?test_type_id={testTypeId}"

# 4. Start a test attempt
curl -X POST "http://localhost:3000/api/mock-tests/attempts/start" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"test_id": "test-uuid"}'

# 5. Submit test responses
curl -X POST "http://localhost:3000/api/mock-tests/attempts/submit" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "attempt_id": "attempt-uuid",
    "responses": [
      {
        "question_id": "question-uuid",
        "selected_options": ["option-uuid"],
        "time_taken_seconds": 30
      }
    ]
  }'

# 6. Get performance summary
curl -X GET "http://localhost:3000/api/mock-tests/performance/summary" \
  -H "Authorization: Bearer YOUR_TOKEN"

# 7. Get AI recommendations
curl -X GET "http://localhost:3000/api/mock-tests/recommendations" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Learning Path Management
```bash
# Create a learning path
curl -X POST "http://localhost:3000/api/mock-tests/learning-paths" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "path_name": "Web Development Path",
    "description": "Learn web development from basics to advanced",
    "target_role": "Web Developer",
    "difficulty_level": "intermediate",
    "estimated_duration_days": 60,
    "steps": [
      {
        "test_type_id": "test-type-uuid",
        "step_type": "test"
      }
    ]
  }'

# Get user's learning paths
curl -X GET "http://localhost:3000/api/mock-tests/learning-paths" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Leaderboard Access
```bash
# Get leaderboard for a test type
curl -X GET "http://localhost:3000/api/mock-tests/leaderboard?test_type_id={testTypeId}&period_type=monthly"

# Get user's position
curl -X GET "http://localhost:3000/api/mock-tests/leaderboard/position?test_type_id={testTypeId}" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Testing

Use the provided `test_mock_tests.js` file to test all API endpoints:

```bash
# Install axios if not already installed
npm install axios

# Update the AUTH_TOKEN in the file with your actual token
# Then run the test file
node test_mock_tests.js
```

## Notes

- All timestamps are in ISO 8601 format
- Test attempts are automatically tracked and scored
- Performance analytics are updated in real-time
- AI recommendations improve with user feedback
- Learning paths can be customized per user
- Leaderboards are updated automatically when tests are completed
- Maximum test duration is 8 hours (480 minutes)
- Maximum questions per test is 200
- Maximum attempts per test is 10 