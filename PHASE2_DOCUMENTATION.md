# Phase 2: Resume Builder & Management - Implementation Guide

## Overview
Phase 2 implements a comprehensive resume builder and management system for the Placement Preparation Tracker. This phase allows students to create, manage, and organize multiple resume versions with academic entries, skills, and projects.

## Database Schema

### Tables Created

#### 1. `resumes` Table
```sql
CREATE TABLE public.resumes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    version VARCHAR(50) NOT NULL,
    template_type resume_template_type NOT NULL DEFAULT 'modern',
    title TEXT NOT NULL,
    content JSONB NOT NULL DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, version)
);
```

#### 2. `academic_entries` Table
```sql
CREATE TABLE public.academic_entries (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    resume_id UUID REFERENCES public.resumes(id) ON DELETE CASCADE NOT NULL,
    degree TEXT NOT NULL,
    institution TEXT NOT NULL,
    field_of_study TEXT,
    start_date DATE,
    end_date DATE,
    gpa DECIMAL(3,2),
    achievements TEXT[],
    description TEXT,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 3. `skills` Table
```sql
CREATE TABLE public.skills (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    resume_id UUID REFERENCES public.resumes(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    proficiency_level INTEGER CHECK (proficiency_level >= 1 AND proficiency_level <= 5),
    years_of_experience INTEGER,
    description TEXT,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 4. `projects` Table
```sql
CREATE TABLE public.projects (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    resume_id UUID REFERENCES public.resumes(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    technologies TEXT[],
    github_url TEXT,
    live_url TEXT,
    start_date DATE,
    end_date DATE,
    highlights TEXT[],
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Enums
```sql
CREATE TYPE resume_template_type AS ENUM ('modern', 'classic', 'minimal', 'professional');
```

## API Endpoints

### Resume Management

#### 1. Get All Resumes
- **Endpoint**: `GET /api/resumes`
- **Authentication**: Required (Bearer Token)
- **Description**: Get all resumes for the authenticated user
- **Response**: List of resumes with related data

#### 2. Get Resume Templates
- **Endpoint**: `GET /api/resumes/templates`
- **Authentication**: Required (Bearer Token)
- **Description**: Get available resume templates
- **Response**: List of template types and configurations

#### 3. Get Specific Resume
- **Endpoint**: `GET /api/resumes/:id`
- **Authentication**: Required (Bearer Token)
- **Description**: Get a specific resume by ID (owner only)
- **Response**: Resume details with related data

#### 4. Create Resume
- **Endpoint**: `POST /api/resumes`
- **Authentication**: Required (Bearer Token)
- **Description**: Create a new resume
- **Request Body**:
```json
{
  "version": "v1.0",
  "template_type": "modern",
  "title": "My Professional Resume",
  "content": {
    "sections": ["header", "summary", "experience", "education", "skills", "projects"],
    "header": {
      "name": "John Doe",
      "email": "john.doe@example.com",
      "phone": "+1234567890",
      "location": "New York, NY"
    }
  },
  "is_active": true
}
```

#### 5. Update Resume
- **Endpoint**: `PUT /api/resumes/:id`
- **Authentication**: Required (Bearer Token)
- **Description**: Update an existing resume (owner only)
- **Request Body**: Same as create, but all fields optional

#### 6. Delete Resume
- **Endpoint**: `DELETE /api/resumes/:id`
- **Authentication**: Required (Bearer Token)
- **Description**: Delete a resume (owner only, cannot delete last resume)

#### 7. Duplicate Resume
- **Endpoint**: `POST /api/resumes/:id/duplicate`
- **Authentication**: Required (Bearer Token)
- **Description**: Create a copy of an existing resume
- **Request Body**:
```json
{
  "newVersion": "v2.0",
  "newTitle": "Updated Resume"
}
```

## Features Implemented

### ✅ Core Resume Management
- Create, read, update, delete resumes
- Multiple resume versions per user
- Resume templates (modern, classic, minimal, professional)
- JSON-based content storage for flexibility

### ✅ Data Relationships
- Academic entries linked to resumes
- Skills linked to resumes with categories and proficiency levels
- Projects linked to resumes with technologies and URLs
- Proper foreign key relationships with cascade deletion

### ✅ Security & Access Control
- Row Level Security (RLS) enabled on all tables
- Users can only access their own resumes
- TPO admins can view all resumes
- Proper ownership validation

### ✅ Validation & Error Handling
- Input validation using Joi schemas
- Version conflict prevention
- Cannot delete last resume
- Proper error messages and status codes

### ✅ Business Logic
- Resume duplication with all related data
- Template management
- Order indexing for sections
- Active/inactive resume status

## Setup Instructions

### 1. Database Setup
Run the following SQL in your Supabase SQL Editor:

```sql
-- Create resume template types enum
CREATE TYPE resume_template_type AS ENUM ('modern', 'classic', 'minimal', 'professional');

-- Create resumes table
CREATE TABLE public.resumes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    version VARCHAR(50) NOT NULL,
    template_type resume_template_type NOT NULL DEFAULT 'modern',
    title TEXT NOT NULL,
    content JSONB NOT NULL DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, version)
);

-- Create academic_entries table
CREATE TABLE public.academic_entries (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    resume_id UUID REFERENCES public.resumes(id) ON DELETE CASCADE NOT NULL,
    degree TEXT NOT NULL,
    institution TEXT NOT NULL,
    field_of_study TEXT,
    start_date DATE,
    end_date DATE,
    gpa DECIMAL(3,2),
    achievements TEXT[],
    description TEXT,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create skills table
CREATE TABLE public.skills (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    resume_id UUID REFERENCES public.resumes(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    proficiency_level INTEGER CHECK (proficiency_level >= 1 AND proficiency_level <= 5),
    years_of_experience INTEGER,
    description TEXT,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create projects table
CREATE TABLE public.projects (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    resume_id UUID REFERENCES public.resumes(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    technologies TEXT[],
    github_url TEXT,
    live_url TEXT,
    start_date DATE,
    end_date DATE,
    highlights TEXT[],
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_resumes_user_id ON public.resumes(user_id);
CREATE INDEX idx_resumes_version ON public.resumes(version);
CREATE INDEX idx_resumes_template_type ON public.resumes(template_type);
CREATE INDEX idx_academic_entries_resume_id ON public.academic_entries(resume_id);
CREATE INDEX idx_skills_resume_id ON public.skills(resume_id);
CREATE INDEX idx_skills_category ON public.skills(category);
CREATE INDEX idx_projects_resume_id ON public.projects(resume_id);

-- Enable RLS
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Insert default templates
INSERT INTO public.resumes (user_id, version, template_type, title, content) VALUES
('00000000-0000-0000-0000-000000000000', 'template', 'modern', 'Modern Template', '{"sections": ["header", "summary", "experience", "education", "skills", "projects"]}'),
('00000000-0000-0000-0000-000000000000', 'template', 'classic', 'Classic Template', '{"sections": ["header", "objective", "experience", "education", "skills"]}'),
('00000000-0000-0000-0000-000000000000', 'template', 'minimal', 'Minimal Template', '{"sections": ["header", "summary", "experience", "skills"]}'),
('00000000-0000-0000-0000-000000000000', 'template', 'professional', 'Professional Template', '{"sections": ["header", "summary", "experience", "education", "skills", "certifications"]}');
```

### 2. RLS Policies
The following RLS policies need to be created (these are included in the schema file):

- Users can view/create/update/delete their own resumes
- TPO admins can view all resumes
- Academic entries, skills, and projects follow the same pattern

### 3. Testing
Run the test script to verify functionality:
```bash
node test-phase2-resumes.js
```

## File Structure

```
├── controllers/
│   └── resumeController.js          # Resume CRUD operations
├── routes/
│   └── resumes.js                   # Resume API routes
├── validation/
│   └── resumeSchemas.js             # Joi validation schemas
├── database/
│   └── phase2_resume_schema.sql     # Database schema
├── test-phase2-resumes.js           # Comprehensive test script
└── PHASE2_DOCUMENTATION.md          # This documentation
```

## Next Steps

### Phase 3: Job & Internship Posting & Management
- Company profile management
- Job posting creation and approval workflow
- Job search and filtering
- Application tracking system

### Phase 4: Job Application Process & Status Tracking
- Student job applications
- Application status tracking
- Placement rules enforcement
- Interview scheduling

## Testing Checklist

- [ ] Database tables created successfully
- [ ] RLS policies working correctly
- [ ] Resume CRUD operations functional
- [ ] Template system working
- [ ] Duplication feature working
- [ ] Version conflict prevention working
- [ ] Unauthorized access blocked
- [ ] Validation working correctly
- [ ] Error handling working properly

## API Response Examples

### Successful Resume Creation
```json
{
  "success": true,
  "message": "Resume created successfully",
  "data": {
    "resume": {
      "id": "uuid-here",
      "user_id": "user-uuid",
      "version": "v1.0",
      "template_type": "modern",
      "title": "My Professional Resume",
      "content": {...},
      "is_active": true,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "A resume with this version already exists"
}
```

## Security Considerations

1. **Row Level Security**: All tables have RLS enabled
2. **Ownership Validation**: Users can only access their own data
3. **Input Validation**: All inputs validated using Joi schemas
4. **Authentication Required**: All endpoints require valid Bearer token
5. **Version Conflict Prevention**: Prevents duplicate versions per user
6. **Last Resume Protection**: Cannot delete the last resume

## Performance Optimizations

1. **Database Indexes**: Created on frequently queried columns
2. **Efficient Queries**: Uses proper joins and selects
3. **Pagination Ready**: Structure supports future pagination
4. **JSON Storage**: Flexible content storage for different templates

---

**Phase 2 Status**: ✅ **COMPLETED**
**Next Phase**: Phase 3 - Job & Internship Management 