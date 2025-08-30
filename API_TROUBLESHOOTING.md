# API Troubleshooting Guide

## Issue: "Error fetching users" Response

### Problem Description
When making a request to `http://localhost:3000/api/users?page=1&limit=10&role=student&department=Computer%20Science&search=john`, you received:

```json
{
    "success": false,
    "message": "Error fetching users"
}
```

### Root Cause
The API endpoint `/api/users` requires:
1. **Authentication**: A valid Bearer token in the Authorization header
2. **Authorization**: The user must have `tpo_admin` role

The error occurred because the request was made without proper authentication.

### Solution

#### 1. Authentication Required
All API endpoints (except `/api/auth/*`) require authentication. Include the Authorization header:

```bash
curl -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
     "http://localhost:3000/api/users?page=1&limit=10&role=student&department=Computer%20Science&search=john"
```

#### 2. Get Access Token
First, login to get an access token:

```bash
curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "tpo.admin@example.com",
       "password": "AdminPassword123!"
     }'
```

Response:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "session": {
      "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refresh_token": "...",
      "expires_at": 1234567890
    }
  }
}
```

#### 3. Use the Token
Use the access token in your requests:

```bash
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
     "http://localhost:3000/api/users?page=1&limit=10&role=student&department=Computer%20Science&search=john"
```

### API Endpoint Details

#### GET /api/users
- **Purpose**: Get all users with pagination and filtering
- **Authentication**: Required (Bearer token)
- **Authorization**: TPO Admin role required
- **Query Parameters**:
  - `page` (optional): Page number (default: 1)
  - `limit` (optional): Items per page (default: 10)
  - `role` (optional): Filter by user role (student, tpo_admin, company)
  - `department` (optional): Filter by department
  - `search` (optional): Search in email, first_name, last_name

#### Example Response
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "user": {
          "id": "aa878f32-2e2b-4675-a6b3-9c6481971613",
          "email": "student@gmail.com",
          "role": "student",
          "created_at": "2025-08-30T09:20:00.000Z",
          "updated_at": "2025-08-30T09:20:00.000Z"
        },
        "profile": {
          "id": "profile-id",
          "user_id": "aa878f32-2e2b-4675-a6b3-9c6481971613",
          "first_name": "John",
          "last_name": "Smith",
          "department": "Computer Science",
          "cgpa": 8.5,
          "current_semester": 6,
          "graduation_year": 2025
        }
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

### Error Responses

#### 401 Unauthorized
```json
{
  "success": false,
  "message": "Access token required"
}
```
**Solution**: Include Authorization header with Bearer token

#### 401 Unauthorized (Invalid Token)
```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```
**Solution**: Get a new token by logging in again

#### 403 Forbidden
```json
{
  "success": false,
  "message": "Insufficient permissions"
}
```
**Solution**: User must have `tpo_admin` role

#### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Error fetching users"
}
```
**Solution**: Check server logs for detailed error information

### Testing Tools

#### 1. Create Admin User
Run the script to create a TPO admin user:
```bash
node create-admin-user.js
```

#### 2. Test Complete API
Run comprehensive tests:
```bash
node test-complete-api.js
```

#### 3. Manual Testing with curl
```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email": "tpo.admin@example.com", "password": "AdminPassword123!"}'

# Use the token
curl -H "Authorization: Bearer YOUR_TOKEN" \
     "http://localhost:3000/api/users?page=1&limit=10"
```

### Common Issues and Solutions

#### Issue: "Access token required"
- **Cause**: Missing Authorization header
- **Solution**: Include `Authorization: Bearer <token>` header

#### Issue: "Invalid or expired token"
- **Cause**: Token is invalid or has expired
- **Solution**: Login again to get a new token

#### Issue: "Insufficient permissions"
- **Cause**: User doesn't have tpo_admin role
- **Solution**: Use an account with tpo_admin role

#### Issue: "Error fetching users"
- **Cause**: Database connection issue or query error
- **Solution**: Check server logs and database connection

### Security Notes

1. **Token Expiration**: Access tokens expire after a certain time
2. **Role-based Access**: Only TPO admins can access user lists
3. **Input Validation**: All query parameters are validated
4. **Rate Limiting**: API has rate limiting to prevent abuse

### Development vs Production

- **Development**: Error messages include more details
- **Production**: Error messages are generic for security

### Next Steps

1. Ensure you have a TPO admin account
2. Login to get an access token
3. Include the token in all API requests
4. Handle token expiration by refreshing or re-logging in 