# Frontend API Integration Documentation
## Placement Preparation Tracker - Backend API

**Base URL:** `http://localhost:3000`  
**Content-Type:** `application/json`  
**Authentication:** Bearer Token (JWT)

---

## 🔐 **1. Authentication Endpoints**

### **1.1 User Registration**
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
  "message": "User registered successfully",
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
      "created_at": "2024-01-15T10:30:00Z",
      "updated_at": "2024-01-15T10:30:00Z"
    }
  }
}
```

**Error Response (400):**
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

### **1.2 User Login**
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

**Error Response (401):**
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

## 👤 **2. User Profile Management**

### **2.1 Get My Profile**
```http
GET /api/users/me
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
      "role": "student",
      "created_at": "2024-01-15T10:30:00Z",
      "updated_at": "2024-01-15T10:30:00Z"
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
      "profile_picture_url": null,
      "is_active": true,
      "created_at": "2024-01-15T10:30:00Z",
      "updated_at": "2024-01-15T10:30:00Z"
    }
  }
}
```

### **2.2 Update My Profile**
```http
PUT /api/users/me
Authorization: Bearer <access_token>
```

**Request Payload:**
```json
{
  "first_name": "John",
  "last_name": "Smith",
  "phone": "+91-9876543211",
  "cgpa": 8.7,
  "current_semester": 7,
  "profile_picture_url": "https://example.com/profile.jpg"
}
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "first_name": "John",
    "last_name": "Smith",
    "phone": "+91-9876543211",
    "cgpa": 8.7,
    "current_semester": 7,
    "profile_picture_url": "https://example.com/profile.jpg",
    "updated_at": "2024-01-15T11:00:00Z"
  }
}
```

---

## 💼 **3. Job Management**

### **3.1 Get All Jobs (Students)**
```http
GET /api/jobs?page=1&limit=10&search=developer&min_package=8&max_package=20&location=Bangalore&job_type=full-time&tier=Tier-1
Authorization: Bearer <student_token>
```

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10)
- `search` (string): Search in title and description
- `min_package` (number): Minimum package in LPA
- `max_package` (number): Maximum package in LPA
- `location` (string): Job location
- `job_type` (string): full-time, part-time, internship
- `experience_level` (string): entry, mid, senior
- `tier` (string): Tier-1, Tier-2, Tier-3
- `skills` (array): Required skills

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
        "deadline": "2025-12-31",
        "status": "approved",
        "is_active": true,
        "created_at": "2024-01-15T09:00:00Z",
        "companies": {
          "id": "880e8400-e29b-41d4-a716-446655440003",
          "name": "TechCorp Solutions",
          "industry": "Technology",
          "location": "Bangalore, India",
          "logo_url": "https://example.com/logo.png",
          "is_verified": true
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "totalPages": 3
    }
  }
}
```

### **3.2 Get Job by ID**
```http
GET /api/jobs/770e8400-e29b-41d4-a716-446655440002
Authorization: Bearer <access_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "job": {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "title": "Software Engineer - Full Stack",
      "description": "We are looking for a talented Full Stack Developer...",
      "package": 18.50,
      "tier": "Tier-1",
      "location": "Bangalore, India",
      "job_type": "full-time",
      "experience_level": "entry",
      "skills_required": ["JavaScript", "React", "Node.js"],
      "benefits": ["Health Insurance", "Flexible Working Hours"],
      "eligibility_criteria": {
        "min_cgpa": 7.5,
        "max_backlogs": 2,
        "required_skills": ["JavaScript", "React", "Node.js"],
        "education": "B.Tech in Computer Science",
        "graduation_year": [2023, 2024, 2025]
      },
      "deadline": "2025-12-31",
      "status": "approved",
      "is_active": true,
      "created_at": "2024-01-15T09:00:00Z",
      "companies": {
        "id": "880e8400-e29b-41d4-a716-446655440003",
        "name": "TechCorp Solutions",
        "industry": "Technology",
        "description": "Leading technology solutions provider",
        "website": "https://techcorp.com",
        "location": "Bangalore, India",
        "logo_url": "https://example.com/logo.png",
        "is_verified": true
      }
    }
  }
}
```

### **3.3 Create Job (Company)**
```http
POST /api/jobs
Authorization: Bearer <company_token>
```

**Request Payload:**
```json
{
  "title": "Software Engineer - Full Stack",
  "description": "We are looking for a talented Full Stack Developer to join our dynamic team.",
  "package": 18.50,
  "eligibility_criteria": {
    "min_cgpa": 7.5,
    "max_backlogs": 2,
    "required_skills": ["JavaScript", "React", "Node.js"],
    "preferred_skills": ["TypeScript", "Docker", "AWS"],
    "education": "B.Tech in Computer Science or related field",
    "graduation_year": [2023, 2024, 2025],
    "branches": ["Computer Science", "Information Technology"]
  },
  "deadline": "2025-12-31",
  "location": "Bangalore, India",
  "job_type": "full-time",
  "experience_level": "entry",
  "skills_required": ["JavaScript", "React", "Node.js", "PostgreSQL"],
  "benefits": ["Health Insurance", "Flexible Working Hours", "Learning Budget"]
}
```

**Expected Response (Success - 201):**
```json
{
  "success": true,
  "message": "Job created successfully",
  "data": {
    "job": {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "title": "Software Engineer - Full Stack",
      "description": "We are looking for a talented Full Stack Developer...",
      "package": 18.50,
      "tier": "Tier-1",
      "status": "pending",
      "is_active": true,
      "created_at": "2024-01-15T09:00:00Z"
    }
  }
}
```

---

## 📄 **4. Resume Management**

### **4.1 Get All Resumes**
```http
GET /api/resumes
Authorization: Bearer <student_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "resumes": [
      {
        "id": "990e8400-e29b-41d4-a716-446655440004",
        "title": "Software Engineer Resume",
        "version": "1.0",
        "template_type": "modern",
        "is_active": true,
        "created_at": "2024-01-15T10:00:00Z",
        "updated_at": "2024-01-15T10:00:00Z"
      }
    ]
  }
}
```

### **4.2 Create Resume**
```http
POST /api/resumes
Authorization: Bearer <student_token>
```

**Request Payload:**
```json
{
  "title": "Software Engineer Resume",
  "version": "1.0",
  "template_type": "modern",
  "personal_info": {
    "name": "John Doe",
    "email": "john.doe@example.com",
    "phone": "+91-9876543210",
    "location": "Bangalore, India",
    "linkedin": "https://linkedin.com/in/johndoe"
  },
  "education": [
    {
      "degree": "B.Tech in Computer Science",
      "institution": "ABC University",
      "graduation_year": 2025,
      "cgpa": 8.5,
      "relevant_courses": ["Data Structures", "Algorithms", "Database Systems"]
    }
  ],
  "skills": {
    "programming_languages": ["JavaScript", "Python", "Java"],
    "frameworks": ["React", "Node.js", "Express"],
    "databases": ["PostgreSQL", "MongoDB"],
    "tools": ["Git", "Docker", "AWS"]
  },
  "projects": [
    {
      "title": "E-Commerce Platform",
      "description": "Full-stack e-commerce application",
      "technologies": ["React", "Node.js", "PostgreSQL"],
      "github_url": "https://github.com/johndoe/ecommerce",
      "live_url": "https://ecommerce-demo.com"
    }
  ],
  "experience": [
    {
      "title": "Software Developer Intern",
      "company": "TechStart Inc",
      "duration": "3 months",
      "description": "Developed REST APIs and frontend components"
    }
  ]
}
```

**Expected Response (Success - 201):**
```json
{
  "success": true,
  "message": "Resume created successfully",
  "data": {
    "resume": {
      "id": "990e8400-e29b-41d4-a716-446655440004",
      "title": "Software Engineer Resume",
      "version": "1.0",
      "template_type": "modern",
      "is_active": true,
      "created_at": "2024-01-15T10:00:00Z"
    }
  }
}
```

---

## 🎯 **5. Job Application Process**

### **5.1 Apply to Job**
```http
POST /api/applications
Authorization: Bearer <student_token>
```

**Request Payload:**
```json
{
  "job_id": "770e8400-e29b-41d4-a716-446655440002",
  "resume_id": "990e8400-e29b-41d4-a716-446655440004"
}
```

**Expected Response (Success - 201):**
```json
{
  "success": true,
  "message": "Application submitted successfully",
  "data": {
    "application": {
      "id": "aa0e8400-e29b-41d4-a716-446655440005",
      "status": "applied",
      "applied_at": "2024-01-15T12:00:00Z",
      "job": {
        "id": "770e8400-e29b-41d4-a716-446655440002",
        "title": "Software Engineer - Full Stack",
        "package": 18.50,
        "tier": "Tier-1",
        "location": "Bangalore, India",
        "companies": {
          "name": "TechCorp Solutions",
          "industry": "Technology"
        }
      },
      "resume": {
        "id": "990e8400-e29b-41d4-a716-446655440004",
        "title": "Software Engineer Resume",
        "version": "1.0"
      }
    }
  }
}
```

### **5.2 Get My Applications (Student)**
```http
GET /api/applications?page=1&limit=10&status=applied
Authorization: Bearer <student_token>
```

**Query Parameters:**
- `page` (number): Page number
- `limit` (number): Items per page
- `status` (string): Filter by status (applied, test, shortlisted, interview, offer, joined, rejected, withdrawn)
- `job_id` (string): Filter by specific job

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "applications": [
      {
        "id": "aa0e8400-e29b-41d4-a716-446655440005",
        "status": "applied",
        "applied_at": "2024-01-15T12:00:00Z",
        "updated_at": "2024-01-15T12:00:00Z",
        "test_scheduled_at": null,
        "interview_scheduled_at": null,
        "offer_received_at": null,
        "joined_at": null,
        "rejection_reason": null,
        "notes": null,
        "is_active": true,
        "job": {
          "id": "770e8400-e29b-41d4-a716-446655440002",
          "title": "Software Engineer - Full Stack",
          "package": 18.50,
          "tier": "Tier-1",
          "location": "Bangalore, India",
          "companies": {
            "name": "TechCorp Solutions",
            "industry": "Technology"
          }
        },
        "resume": {
          "id": "990e8400-e29b-41d4-a716-446655440004",
          "title": "Software Engineer Resume",
          "version": "1.0"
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

### **5.3 Get Application Details**
```http
GET /api/applications/aa0e8400-e29b-41d4-a716-446655440005
Authorization: Bearer <student_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "application": {
      "id": "aa0e8400-e29b-41d4-a716-446655440005",
      "status": "shortlisted",
      "applied_at": "2024-01-15T12:00:00Z",
      "updated_at": "2024-01-16T10:00:00Z",
      "test_scheduled_at": "2024-01-20T14:00:00Z",
      "interview_scheduled_at": null,
      "offer_received_at": null,
      "joined_at": null,
      "rejection_reason": null,
      "notes": "Strong technical background, excellent problem-solving skills",
      "is_active": true,
      "job": {
        "id": "770e8400-e29b-41d4-a716-446655440002",
        "title": "Software Engineer - Full Stack",
        "description": "We are looking for a talented Full Stack Developer...",
        "package": 18.50,
        "tier": "Tier-1",
        "location": "Bangalore, India",
        "job_type": "full-time",
        "experience_level": "entry",
        "skills_required": ["JavaScript", "React", "Node.js"],
        "deadline": "2025-12-31",
        "companies": {
          "id": "880e8400-e29b-41d4-a716-446655440003",
          "name": "TechCorp Solutions",
          "industry": "Technology",
          "website": "https://techcorp.com",
          "location": "Bangalore, India",
          "logo_url": "https://example.com/logo.png",
          "is_verified": true
        }
      },
      "resume": {
        "id": "990e8400-e29b-41d4-a716-446655440004",
        "title": "Software Engineer Resume",
        "version": "1.0",
        "template_type": "modern"
      }
    }
  }
}
```

### **5.4 Withdraw Application**
```http
DELETE /api/applications/aa0e8400-e29b-41d4-a716-446655440005
Authorization: Bearer <student_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "message": "Application withdrawn successfully"
}
```

---

## 📊 **6. Dashboard & Analytics**

### **6.1 Get Dashboard Stats**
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
      "interviewGrowth": 100
    },
    "academicMetrics": {
      "cgpa": 8.5,
      "currentSemester": 6,
      "graduationYear": 2025,
      "backlogs": 0,
      "department": "Computer Science"
    },
    "profileMetrics": {
      "profileStrength": 85,
      "resumeCount": 2,
      "skillsCount": 12,
      "projectCount": 3,
      "experienceCount": 1
    }
  }
}
```

---

## 🏢 **7. Company Management (Company Users)**

### **7.1 Create Company Profile**
```http
POST /api/companies
Authorization: Bearer <company_token>
```

**Request Payload:**
```json
{
  "name": "TechCorp Solutions",
  "description": "Leading technology solutions provider",
  "industry": "Technology",
  "website": "https://techcorp.com",
  "location": "Bangalore, India",
  "company_size": "500-1000 employees",
  "founded_year": 2010,
  "contact_email": "hr@techcorp.com",
  "contact_phone": "+91-80-12345678"
}
```

**Expected Response (Success - 201):**
```json
{
  "success": true,
  "message": "Company profile created successfully",
  "data": {
    "company": {
      "id": "880e8400-e29b-41d4-a716-446655440003",
      "name": "TechCorp Solutions",
      "description": "Leading technology solutions provider",
      "industry": "Technology",
      "website": "https://techcorp.com",
      "location": "Bangalore, India",
      "company_size": "500-1000 employees",
      "founded_year": 2010,
      "contact_email": "hr@techcorp.com",
      "contact_phone": "+91-80-12345678",
      "is_verified": false,
      "created_at": "2024-01-15T08:00:00Z"
    }
  }
}
```

### **7.2 Get Company Applications**
```http
GET /api/applications?page=1&limit=10&status=shortlisted
Authorization: Bearer <company_token>
```

**Expected Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "applications": [
      {
        "id": "aa0e8400-e29b-41d4-a716-446655440005",
        "status": "shortlisted",
        "applied_at": "2024-01-15T12:00:00Z",
        "updated_at": "2024-01-16T10:00:00Z",
        "test_scheduled_at": "2024-01-20T14:00:00Z",
        "notes": "Strong technical background",
        "job": {
          "id": "770e8400-e29b-41d4-a716-446655440002",
          "title": "Software Engineer - Full Stack",
          "package": 18.50,
          "tier": "Tier-1"
        },
        "user": {
          "id": "550e8400-e29b-41d4-a716-446655440000",
          "email": "student@example.com",
          "profiles": {
            "first_name": "John",
            "last_name": "Doe",
            "department": "Computer Science",
            "cgpa": 8.5,
            "current_semester": 6
          }
        },
        "resume": {
          "id": "990e8400-e29b-41d4-a716-446655440004",
          "title": "Software Engineer Resume",
          "version": "1.0"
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

---

## 📝 **8. Error Handling**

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

## 🔧 **9. Frontend Integration Tips**

### **9.1 Authentication Flow:**
1. Store `access_token` in localStorage or secure storage
2. Include token in all API requests: `Authorization: Bearer <token>`
3. Handle token expiration with refresh logic
4. Redirect to login on 401 errors

### **9.2 Error Handling:**
1. Always check `success` field in responses
2. Display user-friendly error messages
3. Handle network errors gracefully
4. Implement retry logic for failed requests

### **9.3 Loading States:**
1. Show loading spinners during API calls
2. Disable buttons during form submissions
3. Implement skeleton loading for lists

### **9.4 Data Management:**
1. Cache frequently accessed data
2. Implement optimistic updates where appropriate
3. Refresh data after successful operations

### **9.5 Form Validation:**
1. Validate on frontend before API calls
2. Display validation errors from API responses
3. Implement real-time validation feedback

---

## 📋 **10. Testing Checklist**

### **Authentication:**
- [ ] User registration with different roles
- [ ] Login/logout functionality
- [ ] Token refresh handling
- [ ] Protected route access

### **Job Management:**
- [ ] Job listing with filters
- [ ] Job details view
- [ ] Job application process
- [ ] Application status tracking

### **Profile Management:**
- [ ] Profile creation and updates
- [ ] Resume management
- [ ] Company profile (for company users)

### **Error Scenarios:**
- [ ] Invalid credentials
- [ ] Network errors
- [ ] Validation errors
- [ ] Permission denied

---

This documentation provides all the necessary information for frontend integration. Each endpoint includes the exact request format, expected responses, and error handling patterns. 