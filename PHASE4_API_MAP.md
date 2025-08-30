# Phase 4 API Map: Job Application Process & Status Tracking

## 🗺️ **Complete API Endpoints Map**

### **Base URL:** `http://localhost:3000`

---

## 📋 **1. Authentication Endpoints**

### **1.1 Create TPO Admin**
```http
POST /api/auth/signup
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

### **1.2 Create Company User**
```http
POST /api/auth/signup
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

### **1.3 Create Student User**
```http
POST /api/auth/signup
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

### **1.4 Login (All Users)**
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "student@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "user-uuid",
      "email": "student@example.com",
      "role": "student"
    }
  }
}
```

---

## 🏢 **2. Company Setup**

### **2.1 Create Company Profile**
```http
POST /api/companies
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

### **2.2 Verify Company (TPO Admin)**
```http
PUT /api/companies/{companyId}/verify
Authorization: Bearer <tpo_admin_token>
Content-Type: application/json

{
  "is_verified": true
}
```

---

## 💼 **3. Job Management**

### **3.1 Create Job Posting**
```http
POST /api/jobs
Authorization: Bearer <company_token>
Content-Type: application/json

{
  "title": "Software Engineer - Full Stack",
  "description": "We are looking for a talented Full Stack Developer to join our dynamic team. You will be responsible for developing and maintaining web applications using modern technologies.",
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

### **3.2 Approve Job (TPO Admin)**
```http
PUT /api/jobs/{jobId}/status
Authorization: Bearer <tpo_admin_token>
Content-Type: application/json

{
  "status": "approved"
}
```

### **3.3 Get All Jobs (Students)**
```http
GET /api/jobs?page=1&limit=10&search=developer&min_package=8&max_package=20&location=Bangalore&job_type=full-time&tier=Tier-1
Authorization: Bearer <student_token>
```

---

## 📄 **4. Resume Management**

### **4.1 Create Resume**
```http
POST /api/resumes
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
    "location": "Bangalore, India",
    "linkedin": "https://linkedin.com/in/johnstudent"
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
      "description": "Full-stack e-commerce application with React frontend and Node.js backend",
      "technologies": ["React", "Node.js", "PostgreSQL"],
      "github_url": "https://github.com/johnstudent/ecommerce",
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

### **4.2 Get User Resumes**
```http
GET /api/resumes
Authorization: Bearer <student_token>
```

---

## 🎯 **5. Job Application Process**

### **5.1 Apply to Job**
```http
POST /api/applications
Authorization: Bearer <student_token>
Content-Type: application/json

{
  "job_id": "job-uuid-here",
  "resume_id": "resume-uuid-here"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Application submitted successfully",
  "data": {
    "application": {
      "id": "application-uuid",
      "status": "applied",
      "applied_at": "2024-08-30T12:00:00Z",
      "job": {
        "title": "Software Engineer - Full Stack",
        "package": 18.50,
        "tier": "Tier-1"
      },
      "resume": {
        "title": "Software Engineer Resume",
        "version": "1.0"
      }
    }
  }
}
```

### **5.2 Get User Applications (Student)**
```http
GET /api/applications?page=1&limit=10&status=applied
Authorization: Bearer <student_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "applications": [
      {
        "id": "application-uuid",
        "status": "applied",
        "applied_at": "2024-08-30T12:00:00Z",
        "job": {
          "id": "job-uuid",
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
          "id": "resume-uuid",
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
GET /api/applications/{applicationId}
Authorization: Bearer <student_token>
```

### **5.4 Get Company Applications (Company)**
```http
GET /api/applications?page=1&limit=10
Authorization: Bearer <company_token>
```

---

## 📊 **6. Application Status Management**

### **6.1 Update Application Status (Company/TPO)**
```http
PUT /api/applications/{applicationId}/status
Authorization: Bearer <company_token>
Content-Type: application/json

{
  "status": "shortlisted",
  "notes": "Strong technical background, excellent problem-solving skills",
  "scheduled_at": "2025-01-15T10:00:00Z"
}
```

### **6.2 Status Progression Examples**

**Schedule Test:**
```json
{
  "status": "test",
  "scheduled_at": "2025-01-10T14:00:00Z",
  "notes": "Online coding test scheduled"
}
```

**Shortlist for Interview:**
```json
{
  "status": "shortlisted",
  "notes": "Excellent test performance, strong technical skills"
}
```

**Schedule Interview:**
```json
{
  "status": "interview",
  "scheduled_at": "2025-01-20T15:00:00Z",
  "notes": "Technical interview with senior developer"
}
```

**Offer Job:**
```json
{
  "status": "offer",
  "notes": "Congratulations! We are pleased to offer you the position of Software Engineer with a package of 18.50 LPA."
}
```

**Student Joins:**
```json
{
  "status": "joined",
  "notes": "Student has accepted the offer and joined the company on 2025-02-01"
}
```

### **6.3 Withdraw Application (Student)**
```http
DELETE /api/applications/{applicationId}
Authorization: Bearer <student_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Application withdrawn successfully"
}
```

---

## 📈 **7. Statistics & Analytics**

### **7.1 Get Application Statistics (TPO Admin)**
```http
GET /api/applications/stats
Authorization: Bearer <tpo_admin_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalApplications": 25,
      "statusDistribution": {
        "applied": 8,
        "test": 5,
        "shortlisted": 4,
        "interview": 3,
        "offer": 3,
        "joined": 2
      },
      "totalPlaced": 2,
      "totalUnplaced": 23,
      "tierDistribution": {
        "Tier-1": 1,
        "Tier-2": 1
      },
      "successRate": "8.00"
    }
  }
}
```

### **7.2 Get Job Statistics (TPO Admin)**
```http
GET /api/jobs/stats
Authorization: Bearer <tpo_admin_token>
```

---

## 🔍 **8. Advanced Queries**

### **8.1 Filter Applications by Status**
```http
GET /api/applications?status=shortlisted&page=1&limit=5
Authorization: Bearer <student_token>
```

### **8.2 Filter Applications by Job**
```http
GET /api/applications?job_id=job-uuid-here
Authorization: Bearer <student_token>
```

### **8.3 Get Applications with Pagination**
```http
GET /api/applications?page=2&limit=5
Authorization: Bearer <student_token>
```

---

## 🚨 **9. Error Testing Examples**

### **9.1 Invalid Application (Missing Fields)**
```http
POST /api/applications
Authorization: Bearer <student_token>
Content-Type: application/json

{
  "job_id": "invalid-uuid"
}
```

**Response:**
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "field": "resume_id",
      "message": "\"resume_id\" is required"
    }
  ]
}
```

### **9.2 Duplicate Application**
```http
POST /api/applications
Authorization: Bearer <student_token>
Content-Type: application/json

{
  "job_id": "same-job-id",
  "resume_id": "resume-id"
}
```

**Response:**
```json
{
  "success": false,
  "message": "Already applied to this job"
}
```

### **9.3 Unauthorized Access**
```http
GET /api/applications
Authorization: Bearer invalid-token
```

**Response:**
```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```

---

## 🎯 **10. Complete Workflow Example**

### **Step 1: Setup Users**
1. Create TPO Admin, Company, and Student users
2. Login and get tokens for each

### **Step 2: Company Setup**
1. Create company profile
2. Verify company (TPO Admin)

### **Step 3: Job Creation**
1. Create job posting
2. Approve job (TPO Admin)

### **Step 4: Resume Creation**
1. Create student resume

### **Step 5: Application Process**
1. Student applies to job
2. Company reviews application
3. Company updates status through workflow
4. Student tracks application status
5. TPO Admin monitors statistics

### **Step 6: Placement**
1. Company offers job
2. Student accepts (status: joined)
3. System automatically updates placement status
4. TPO Admin views final statistics

---

## 📋 **11. Testing Checklist**

### **✅ Authentication**
- [ ] Create TPO Admin user
- [ ] Create Company user
- [ ] Create Student user
- [ ] Login and get tokens

### **✅ Company Setup**
- [ ] Create company profile
- [ ] Verify company (TPO Admin)

### **✅ Job Management**
- [ ] Create job posting
- [ ] Approve job (TPO Admin)
- [ ] Get jobs with filters

### **✅ Resume Management**
- [ ] Create resume
- [ ] Get user resumes

### **✅ Application Process**
- [ ] Apply to job
- [ ] Get user applications
- [ ] Get application details
- [ ] Get company applications

### **✅ Status Management**
- [ ] Update application status
- [ ] Test status progression
- [ ] Withdraw application

### **✅ Statistics**
- [ ] Get application statistics
- [ ] Get job statistics

### **✅ Error Handling**
- [ ] Test invalid inputs
- [ ] Test unauthorized access
- [ ] Test duplicate applications

---

## 🎉 **Phase 4 Features Summary**

✅ **Complete Application Lifecycle**  
✅ **Status Tracking & Management**  
✅ **Role-based Access Control**  
✅ **Statistics & Analytics**  
✅ **Validation & Error Handling**  
✅ **Pagination & Filtering**  
✅ **Automatic Placement Updates**  
✅ **Comprehensive Testing Guide**  

Your Phase 4 API is now fully mapped and ready for testing! 🚀 