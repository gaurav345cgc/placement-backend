# Placement Preparation Tracker - Backend

## Phase 1: User Authentication & Basic Profile Management

A comprehensive backend system for managing placement preparation with role-based authentication, profile management, and administrative controls.

## 🚀 Features

### Authentication & Authorization
- **Supabase Integration**: Secure authentication with JWT tokens
- **Role-Based Access Control**: Student, TPO Admin, and Company roles
- **Row Level Security**: Database-level access control policies
- **Token Management**: Access and refresh token handling

### User Management
- **User Registration**: Role-specific registration with validation
- **Profile Management**: Extended user profiles with role-specific fields
- **Admin Operations**: TPO Admin can manage all users
- **User Status**: Activate/deactivate user accounts

### Security & Validation
- **Input Validation**: Joi schema validation for all endpoints
- **Rate Limiting**: API rate limiting for abuse prevention
- **Security Headers**: Helmet.js for security headers
- **Error Handling**: Comprehensive error handling and logging

## 🛠️ Technology Stack

- **Runtime**: Node.js with Express.js
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Validation**: Joi
- **Security**: Helmet, CORS, Rate Limiting
- **Environment**: dotenv

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Supabase account and project

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd placement-tracker-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp env.example .env
   ```
   
   Update `.env` with your Supabase credentials:
   ```env
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   PORT=3000
   NODE_ENV=development
   ```

4. **Database Setup**
   - Run the SQL schema in your Supabase SQL editor:
   ```sql
   -- Copy and execute the contents of database/schema.sql
   ```

5. **Start the server**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## 📊 Database Schema

### Users Table
```sql
users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT UNIQUE NOT NULL,
  role user_role NOT NULL DEFAULT 'student',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
)
```

### Profiles Table
```sql
profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  
  -- Basic Information
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  date_of_birth DATE,
  
  -- Academic Information (Students)
  department TEXT,
  cgpa DECIMAL(3,2) CHECK (cgpa >= 0.00 AND cgpa <= 10.00),
  current_semester INTEGER CHECK (current_semester >= 1 AND current_semester <= 8),
  graduation_year INTEGER,
  backlogs INTEGER DEFAULT 0 CHECK (backlogs >= 0),
  
  -- Company Information (Companies)
  company_name TEXT,
  company_website TEXT,
  designation TEXT,
  
  -- TPO Information (Admins)
  tpo_department TEXT,
  tpo_designation TEXT,
  
  -- Common fields
  profile_picture_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
)
```

## 🔌 API Endpoints

### Authentication Endpoints

#### POST `/api/auth/signup`
Register a new user with role-specific profile data.

**Request Body:**
```json
{
  "email": "student@example.com",
  "password": "securepassword123",
  "role": "student",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+1234567890",
  "department": "Computer Science",
  "cgpa": 8.5,
  "current_semester": 7,
  "graduation_year": 2024,
  "backlogs": 0
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "email": "student@example.com",
      "role": "student"
    },
    "profile": { ... }
  }
}
```

#### POST `/api/auth/login`
Authenticate user and return access token.

**Request Body:**
```json
{
  "email": "student@example.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "profile": { ... },
    "session": {
      "access_token": "jwt_token",
      "refresh_token": "refresh_token",
      "expires_at": "timestamp"
    }
  }
}
```

#### POST `/api/auth/logout`
Logout user and invalidate session.

#### POST `/api/auth/refresh`
Refresh access token using refresh token.

#### GET `/api/auth/me`
Get current authenticated user information.

### User Management Endpoints

#### GET `/api/users/me`
Get current user's profile (requires authentication).

#### PUT `/api/users/me`
Update current user's profile (requires authentication).

**Request Body:**
```json
{
  "first_name": "John",
  "last_name": "Smith",
  "phone": "+1234567890",
  "cgpa": 8.7
}
```

#### GET `/api/users`
Get all users with pagination and filters (TPO Admin only).

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `role`: Filter by role
- `department`: Filter by department
- `search`: Search by email, first name, or last name

#### GET `/api/users/:id`
Get user by ID (TPO Admin or own data).

#### PUT `/api/users/:id/role`
Update user role (TPO Admin only).

#### PUT `/api/users/:id/deactivate`
Deactivate user account (TPO Admin only).

#### PUT `/api/users/:id/reactivate`
Reactivate user account (TPO Admin only).

## 🔐 Authentication

All protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <access_token>
```

### Role Permissions

| Role | Permissions |
|------|-------------|
| **Student** | View/update own profile, access student-specific features |
| **TPO Admin** | All permissions, manage users, view all data |
| **Company** | View/update own profile, access company-specific features |

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `SUPABASE_URL` | Supabase project URL | Required |
| `SUPABASE_ANON_KEY` | Supabase anonymous key | Required |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | Required |
| `PORT` | Server port | 3000 |
| `NODE_ENV` | Environment | development |
| `CORS_ORIGIN` | CORS allowed origin | http://localhost:3000 |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | 900000 (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | 100 |

## 🔒 Security Features

- **Row Level Security (RLS)**: Database-level access control
- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: Comprehensive request validation
- **Rate Limiting**: API abuse prevention
- **Security Headers**: Helmet.js security headers
- **CORS Protection**: Cross-origin request protection

## 📁 Project Structure

```
├── config/
│   └── supabase.js          # Supabase configuration
├── controllers/
│   ├── authController.js    # Authentication logic
│   └── userController.js    # User management logic
├── database/
│   └── schema.sql           # Database schema
├── middleware/
│   ├── auth.js              # Authentication middleware
│   ├── validation.js        # Request validation
│   └── errorHandler.js      # Error handling
├── routes/
│   ├── auth.js              # Authentication routes
│   └── users.js             # User management routes
├── validation/
│   └── schemas.js           # Joi validation schemas
├── server.js                # Main application file
├── package.json             # Dependencies and scripts
└── README.md               # Documentation
```

## 🚀 Deployment

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

### Docker (Optional)
```bash
docker build -t placement-tracker-backend .
docker run -p 3000:3000 placement-tracker-backend
```

## 📈 Monitoring

- **Health Check**: `GET /health`
- **API Documentation**: `GET /api`
- **Error Logging**: Console and structured error responses

## 🔄 Next Phases

This is Phase 1 of the Placement Preparation Tracker. Future phases will include:

- **Phase 2**: Resume Builder & Management
- **Phase 3**: Job & Internship Posting
- **Phase 4**: Application Process & Status Tracking
- **Phase 5**: Practice Tests & Analytics
- **Phase 6**: Notifications & Reminders
- **Phase 7**: Placement Rules Enforcement
- **Phase 8**: Offer Management
- **Phase 9**: AI-Driven Analytics

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the API documentation at `/api`
- Review the health check at `/health` 