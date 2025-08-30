# Phase 3: Job & Internship Posting & Management

## 📋 Overview

Phase 3 implements a comprehensive job and internship posting system with company profile management, job approval workflow, and advanced filtering capabilities.

## 🗄️ Database Schema

### Companies Table
```sql
CREATE TABLE public.companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    industry VARCHAR(100),
    website VARCHAR(255),
    location VARCHAR(255),
    company_size VARCHAR(50),
    founded_year INTEGER,
    logo_url TEXT,
    contact_email VARCHAR(255),
    contact_phone VARCHAR(50),
    is_verified BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);
```

### Jobs Table
```sql
CREATE TABLE public.jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    package DECIMAL(10,2) NOT NULL CHECK (package > 0),
    tier package_tier NOT NULL, -- Auto-calculated based on package
    eligibility_criteria JSONB NOT NULL DEFAULT '{}',
    deadline DATE NOT NULL CHECK (deadline > CURRENT_DATE),
    status job_status DEFAULT 'pending',
    location VARCHAR(255),
    job_type VARCHAR(50) DEFAULT 'full-time',
    experience_level VARCHAR(50),
    skills_required TEXT[],
    benefits TEXT[],
    application_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Package Tiers
- **Tier-1**: ₹15 LPA and above
- **Tier-2**: ₹8 LPA – ₹14.99 LPA  
- **Tier-3**: ₹3 LPA – ₹7.99 LPA

### Job Status
- **pending**: Awaiting TPO approval
- **approved**: Live and visible to students
- **rejected**: Rejected by TPO

## 🔐 Security & Authorization

### Row Level Security (RLS) Policies

#### Companies Table
- Users can view all active companies
- Users can view their own company profile
- Companies can create/update their own profile
- TPO Admins can view all companies

#### Jobs Table
- Users can view approved and active jobs
- Companies can view their own jobs (all statuses)
- Companies can create jobs for their company
- Companies can update their own jobs (except status)
- Companies can delete their own jobs
- TPO Admins can view all jobs and update status

## 🚀 API Endpoints

### Company Management

#### Get My Company Profile
```http
GET /api/companies/me
Authorization: Bearer <token>
```
**Access**: Company only

#### Create Company Profile
```http
POST /api/companies
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "TechCorp Solutions",
  "description": "Leading technology solutions provider...",
  "industry": "Technology",
  "website": "https://techcorp.com",
  "location": "Bangalore, India",
  "company_size": "500-1000 employees",
  "founded_year": 2010,
  "contact_email": "hr@techcorp.com",
  "contact_phone": "+91-80-12345678"
}
```
**Access**: Company only

#### Update Company Profile
```http
PUT /api/companies/me
Authorization: Bearer <token>
Content-Type: application/json

{
  "description": "Updated company description...",
  "location": "Mumbai, India"
}
```
**Access**: Company only

#### Get All Companies (TPO Admin)
```http
GET /api/companies?page=1&limit=10&search=tech&industry=Technology&is_verified=true
Authorization: Bearer <token>
```
**Access**: TPO Admin only

#### Update Company Verification
```http
PUT /api/companies/:id/verify
Authorization: Bearer <token>
Content-Type: application/json

{
  "is_verified": true
}
```
**Access**: TPO Admin only

### Job Management

#### Get All Jobs
```http
GET /api/jobs?page=1&limit=10&search=developer&min_package=8&max_package=20&location=Bangalore&job_type=full-time&tier=Tier-1&skills[]=JavaScript&skills[]=React
Authorization: Bearer <token>
```
**Access**: All authenticated users

#### Get Job by ID
```http
GET /api/jobs/:id
Authorization: Bearer <token>
```
**Access**: All authenticated users

#### Create Job Posting
```http
POST /api/jobs
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Software Engineer - Full Stack",
  "description": "We are looking for a talented Full Stack Developer...",
  "package": 18.50,
  "eligibility_criteria": {
    "min_cgpa": 7.5,
    "max_backlogs": 2,
    "required_skills": ["JavaScript", "React", "Node.js"],
    "preferred_skills": ["TypeScript", "Docker"],
    "education": "B.Tech in Computer Science or related field",
    "graduation_year": [2023, 2024, 2025],
    "branches": ["Computer Science", "Information Technology"]
  },
  "deadline": "2024-12-31",
  "location": "Bangalore, India",
  "job_type": "full-time",
  "experience_level": "entry",
  "skills_required": ["JavaScript", "React", "Node.js", "PostgreSQL"],
  "benefits": ["Health Insurance", "Flexible Working Hours", "Learning Budget"]
}
```
**Access**: Company only

#### Update Job Posting
```http
PUT /api/jobs/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated Job Title",
  "package": 20.00,
  "deadline": "2024-12-31"
}
```
**Access**: Company owner only

#### Update Job Status (TPO Admin)
```http
PUT /api/jobs/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "approved"
}
```
**Access**: TPO Admin only

#### Delete Job Posting
```http
DELETE /api/jobs/:id
Authorization: Bearer <token>
```
**Access**: Company owner or TPO Admin

#### Get Job Statistics
```http
GET /api/jobs/stats
Authorization: Bearer <token>
```
**Access**: TPO Admin only

## 📊 Eligibility Criteria Schema

```json
{
  "min_cgpa": 7.5,
  "max_backlogs": 2,
  "required_skills": ["JavaScript", "React", "Node.js"],
  "preferred_skills": ["TypeScript", "Docker", "AWS"],
  "education": "B.Tech in Computer Science or related field",
  "graduation_year": [2023, 2024, 2025],
  "branches": ["Computer Science", "Information Technology", "Software Engineering"],
  "additional_requirements": "Optional additional requirements"
}
```

## 🔧 Features

### ✅ Implemented Features

1. **Company Profile Management**
   - Create and update company profiles
   - Company verification system
   - Profile validation and sanitization

2. **Job Posting System**
   - Create, update, and delete job postings
   - Automatic package tier calculation
   - Comprehensive eligibility criteria
   - Job status management (pending/approved/rejected)

3. **Advanced Filtering**
   - Search by job title and description
   - Filter by package range, location, job type
   - Filter by skills, experience level, tier
   - Domain/industry filtering

4. **Role-based Access Control**
   - Students: View approved jobs only
   - Companies: Manage own jobs and profile
   - TPO Admins: Full access to all operations

5. **Job Approval Workflow**
   - All new jobs start as pending
   - TPO admins can approve/reject jobs
   - Rejection reasons for transparency

6. **Statistics & Analytics**
   - Job statistics by status and tier
   - Company count and average package
   - Comprehensive dashboard for TPO admins

7. **Security Features**
   - Row Level Security (RLS) policies
   - Input validation and sanitization
   - Role-based authorization
   - Comprehensive error handling

## 🧪 Testing

### Manual Testing Endpoints

#### 1. Company Profile Operations
```bash
# Login as company
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "company1@gmail.com", "password": "password123"}'

# Create company profile
curl -X POST http://localhost:3000/api/companies \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Company",
    "description": "A test company for development",
    "industry": "Technology",
    "location": "Mumbai, India",
    "contact_email": "hr@testcompany.com"
  }'
```

#### 2. Job Posting Operations
```bash
# Create job posting
curl -X POST http://localhost:3000/api/jobs \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Developer",
    "description": "Test job description",
    "package": 12.50,
    "eligibility_criteria": {
      "min_cgpa": 7.0,
      "max_backlogs": 2,
      "required_skills": ["JavaScript"],
      "education": "B.Tech",
      "graduation_year": [2024, 2025],
      "branches": ["Computer Science"]
    },
    "deadline": "2024-12-31",
    "location": "Mumbai, India",
    "skills_required": ["JavaScript", "React"]
  }'
```

#### 3. TPO Admin Operations
```bash
# Login as TPO admin
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "tpo.admin@example.com", "password": "password123"}'

# Approve job
curl -X PUT http://localhost:3000/api/jobs/:jobId/status \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"status": "approved"}'

# Get job statistics
curl -X GET http://localhost:3000/api/jobs/stats \
  -H "Authorization: Bearer <token>"
```

## 📁 File Structure

```
├── database/
│   └── phase3_schema.sql          # Database schema for Phase 3
├── controllers/
│   ├── companyController.js       # Company CRUD operations
│   └── jobController.js           # Job CRUD operations
├── routes/
│   ├── companies.js               # Company routes
│   └── jobs.js                    # Job routes
├── middleware/
│   └── authorization.js           # Role-based authorization
├── validation/
│   └── jobSchemas.js              # Validation schemas
└── PHASE3_DOCUMENTATION.md        # This documentation
```

## 🚀 Setup Instructions

### 1. Database Setup
Run the SQL commands in `database/phase3_schema.sql` in your Supabase SQL Editor.

### 2. Environment Variables
Ensure your `.env` file has the required Supabase configuration:
```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### 3. Start the Server
```bash
npm start
```

### 4. Verify Installation
- Check health endpoint: `GET http://localhost:3000/health`
- Check API documentation: `GET http://localhost:3000/api`

## 🔍 Troubleshooting

### Common Issues

1. **"Company profile not found"**
   - Ensure user has company role
   - Create company profile first

2. **"Job not found"**
   - Check if job ID is valid
   - Verify user has access to the job

3. **"Access denied"**
   - Check user role and permissions
   - Verify authentication token

4. **"Package tier calculation error"**
   - Ensure package is a positive number
   - Check database trigger function

## 📈 Next Steps

Phase 3 is now complete and ready for Phase 4: Job Application Process & Status Tracking.

### Phase 4 Preview
- Job application system
- Application status tracking
- Placement rules enforcement
- Interview scheduling
- Offer management

---

**Phase 3 Status**: ✅ **COMPLETE** 