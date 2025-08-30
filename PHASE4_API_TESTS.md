# Phase 4 API Testing Guide: Job Application Process & Status Tracking

## 🚀 Quick Setup

### 1. Run Database Schema
```sql
-- Copy and paste the content from database/phase4_schema.sql into Supabase SQL Editor
```

### 2. Restart Server
```bash
npm start
```

## 📋 Test Users Setup

### Create Test Users

**1. TPO Admin:**
```http
POST http://localhost:3000/api/auth/signup
Content-Type: application/json

{
  "email": "tpo.admin@example.com",
  "password": "password123",
  "role": "tpo_admin",
  "first_name": "John",
  "last_name": "Admin",
  "phone": "+91-9876543210"
}
```

**2. Company User:**
```http
POST http://localhost:3000/api/auth/signup
Content-Type: application/json

{
  "email": "company@example.com",
  "password": "password123",
  "role": "company",
  "first_name": "Company",
  "last_name": "User",
  "phone": "+91-8765432109"
}
```

**3. Student User:**
```http
POST http://localhost:3000/api/auth/signup
Content-Type: application/json

{
  "email": "student@example.com",
  "password": "password123",
  "role": "student",
  "first_name": "John",
  "last_name": "Student",
  "phone": "+91-7654321098",
  "department": "Computer Science",
  "cgpa": 8.5,
  "current_semester": 6,
  "graduation_year": 2025,
  "backlogs": 0
}
```

## 🔐 Authentication Flow

### Login and Get Tokens

**1. TPO Admin Login:**
```http
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "tpo.admin@example.com",
  "password": "password123"
}
```

**2. Company Login:**
```http
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "company@example.com",
  "password": "password123"
}
```

**3. Student Login:**
```http
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "student@example.com",
  "password": "password123"
}
```

## 🏢 Company Setup

### Create Company Profile
```http
POST http://localhost:3000/api/companies
Authorization: Bearer <company_token>
Content-Type: application/json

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

### Verify Company (TPO Admin)
```http
PUT http://localhost:3000/api/companies/{companyId}/verify
Authorization: Bearer <tpo_admin_token>
Content-Type: application/json

{
  "is_verified": true
}
```

## 💼 Job Creation

### Create Job Posting
```http
POST http://localhost:3000/api/jobs
Authorization: Bearer <company_token>
Content-Type: application/json

{
  "title": "Software Engineer - Full Stack",
  "description": "We are looking for a talented Full Stack Developer",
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
  "deadline": "2026-12-31",
  "location": "Bangalore, India",
  "job_type": "full-time",
  "experience_level": "entry",
  "skills_required": ["JavaScript", "React", "Node.js", "PostgreSQL"],
  "benefits": ["Health Insurance", "Flexible Working Hours", "Learning Budget", "Stock Options"]
}
```

### Approve Job (TPO Admin)
```http
PUT http://localhost:3000/api/jobs/{jobId}/status
Authorization: Bearer <tpo_admin_token>
Content-Type: application/json

{
  "status": "approved"
}
```

## 📄 Resume Creation

### Create Resume
```http
POST http://localhost:3000/api/resumes
Authorization: Bearer <student_token>
Content-Type: application/json

{
  "title": "Software Engineer Resume",
  "version": "1.0",
  "template_type": "modern",
  "personal_info": {
    "name": "John Student",
    "email": "student@example.com",
    "phone": "+91-7654321098",
    "location": "Bangalore, India"
  },
  "education": [
    {
      "degree": "B.Tech in Computer Science",
      "institution": "ABC University",
      "graduation_year": 2025,
      "cgpa": 8.5
    }
  ],
  "skills": {
    "programming_languages": ["JavaScript", "Python"],
    "frameworks": ["React", "Node.js"]
  },
  "projects": [
    {
      "title": "Portfolio Website",
      "description": "Personal portfolio website",
      "technologies": ["React", "CSS"]
    }
  ]
}
```

## 🎯 Job Application Process

### 1. Apply to Job
```http
POST http://localhost:3000/api/applications
Authorization: Bearer <student_token>
Content-Type: application/json

{
  "job_id": "{jobId}",
  "resume_id": "{resumeId}"
}
```

### 2. View Applications (Student)
```http
GET http://localhost:3000/api/applications
Authorization: Bearer <student_token>
```

### 3. View Applications (Company)
```http
GET http://localhost:3000/api/applications
Authorization: Bearer <company_token>
```

### 4. Get Application Details
```http
GET http://localhost:3000/api/applications/{applicationId}
Authorization: Bearer <student_token>
```

## 📊 Application Status Management

### Update Application Status (Company)
```http
PUT http://localhost:3000/api/applications/{applicationId}/status
Authorization: Bearer <company_token>
Content-Type: application/json

{
  "status": "shortlisted",
  "notes": "Strong technical background, good fit for the role",
  "scheduled_at": "2025-01-15T10:00:00Z"
}
```

### Status Progression Examples

**1. Schedule Test:**
```json
{
  "status": "test",
  "scheduled_at": "2025-01-10T14:00:00Z"
}
```

**2. Shortlist for Interview:**
```json
{
  "status": "shortlisted",
  "notes": "Excellent test performance"
}
```

**3. Schedule Interview:**
```json
{
  "status": "interview",
  "scheduled_at": "2025-01-20T15:00:00Z"
}
```

**4. Offer Job:**
```json
{
  "status": "offer",
  "notes": "Congratulations! We are pleased to offer you the position."
}
```

**5. Student Joins:**
```json
{
  "status": "joined",
  "notes": "Student has accepted the offer and joined the company."
}
```

### Withdraw Application (Student)
```http
DELETE http://localhost:3000/api/applications/{applicationId}
Authorization: Bearer <student_token>
```

## 📈 Statistics & Analytics

### Get Application Statistics (TPO Admin)
```http
GET http://localhost:3000/api/applications/stats
Authorization: Bearer <tpo_admin_token>
```

### Get Job Statistics (TPO Admin)
```http
GET http://localhost:3000/api/jobs/stats
Authorization: Bearer <tpo_admin_token>
```

## 🔍 Advanced Queries

### Filter Applications by Status
```http
GET http://localhost:3000/api/applications?status=shortlisted
Authorization: Bearer <student_token>
```

### Filter Applications by Job
```http
GET http://localhost:3000/api/applications?job_id={jobId}
Authorization: Bearer <student_token>
```

### Pagination
```http
GET http://localhost:3000/api/applications?page=1&limit=5
Authorization: Bearer <student_token>
```

## 🎯 Complete Workflow Example

### Step 1: Setup
1. Create TPO Admin, Company, and Student users
2. Create company profile and verify it
3. Create job posting and approve it
4. Create student resume

### Step 2: Application Process
1. Student applies to job
2. Company reviews application
3. Company updates status through workflow
4. Student tracks application status
5. TPO Admin monitors statistics

### Step 3: Placement
1. Company offers job
2. Student accepts (status: joined)
3. System automatically updates placement status
4. TPO Admin views final statistics

## 🚨 Error Testing

### Invalid Application
```http
POST http://localhost:3000/api/applications
Authorization: Bearer <student_token>
Content-Type: application/json

{
  "job_id": "invalid-uuid",
  "resume_id": "invalid-uuid"
}
```

### Duplicate Application
```http
POST http://localhost:3000/api/applications
Authorization: Bearer <student_token>
Content-Type: application/json

{
  "job_id": "{sameJobId}",
  "resume_id": "{resumeId}"
}
```

### Unauthorized Access
```http
GET http://localhost:3000/api/applications
Authorization: Bearer <invalid_token>
```

## ✅ Expected Responses

### Successful Application
```json
{
  "success": true,
  "message": "Application submitted successfully",
  "data": {
    "application": {
      "id": "...",
      "status": "applied",
      "applied_at": "2024-08-30T...",
      "job": {
        "title": "Software Engineer - Full Stack",
        "package": 18.50,
        "tier": "Tier-1"
      }
    }
  }
}
```

### Application Statistics
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalApplications": 10,
      "statusDistribution": {
        "applied": 3,
        "shortlisted": 2,
        "interview": 2,
        "offer": 2,
        "joined": 1
      },
      "totalPlaced": 1,
      "successRate": "10.00"
    }
  }
}
```

## 🎉 Phase 4 Features Implemented

✅ **Database Schema**: Applications and placement status tables  
✅ **API Endpoints**: Complete CRUD operations for applications  
✅ **Business Logic**: Eligibility validation and status tracking  
✅ **Security**: Role-based access control and RLS policies  
✅ **Validation**: Input validation and error handling  
✅ **Statistics**: Application and placement analytics  
✅ **Workflow**: Complete application lifecycle management  

Your Phase 4 API is now fully functional! 🚀 