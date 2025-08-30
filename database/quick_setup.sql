-- Quick Setup for Jobs Testing
-- Run this in Supabase SQL Editor

-- Create ENUM for job status
DO $$ BEGIN
    CREATE TYPE job_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create ENUM for package tiers
DO $$ BEGIN
    CREATE TYPE package_tier AS ENUM ('Tier-1', 'Tier-2', 'Tier-3');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create companies table
CREATE TABLE IF NOT EXISTS public.companies (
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

-- Create jobs table
CREATE TABLE IF NOT EXISTS public.jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    package DECIMAL(10,2) NOT NULL CHECK (package > 0),
    tier package_tier NOT NULL,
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

-- Create basic indexes
CREATE INDEX IF NOT EXISTS idx_companies_user_id ON public.companies(user_id);
CREATE INDEX IF NOT EXISTS idx_jobs_company_id ON public.jobs(company_id);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON public.jobs(status);
CREATE INDEX IF NOT EXISTS idx_jobs_tier ON public.jobs(tier);
CREATE INDEX IF NOT EXISTS idx_jobs_package ON public.jobs(package);
CREATE INDEX IF NOT EXISTS idx_jobs_deadline ON public.jobs(deadline);
CREATE INDEX IF NOT EXISTS idx_jobs_is_active ON public.jobs(is_active);

-- Insert sample company
INSERT INTO public.companies (
    user_id, 
    name, 
    description, 
    industry, 
    website, 
    location, 
    company_size, 
    founded_year, 
    contact_email, 
    contact_phone,
    is_verified
) VALUES 
(
    'ffc69af7-7734-4476-ac0c-c9486aba1a11', -- company1@gmail.com
    'TechCorp Solutions',
    'Leading technology solutions provider specializing in software development and digital transformation.',
    'Technology',
    'https://techcorp.com',
    'Bangalore, India',
    '500-1000 employees',
    2010,
    'hr@techcorp.com',
    '+91-80-12345678',
    true
)
ON CONFLICT (user_id) DO NOTHING;

-- Insert sample jobs that match your search criteria
INSERT INTO public.jobs (
    company_id,
    title,
    description,
    package,
    tier,
    eligibility_criteria,
    deadline,
    status,
    location,
    job_type,
    experience_level,
    skills_required,
    benefits,
    is_active
) 
SELECT 
    c.id,
    'Software Developer - Full Stack',
    'We are looking for a talented Full Stack Developer to join our dynamic team. You will be responsible for developing and maintaining web applications using modern technologies.',
    18.50,
    'Tier-1',
    '{
        "min_cgpa": 7.5,
        "max_backlogs": 2,
        "required_skills": ["JavaScript", "React", "Node.js", "PostgreSQL"],
        "preferred_skills": ["TypeScript", "Docker", "AWS"],
        "education": "B.Tech in Computer Science or related field",
        "graduation_year": [2023, 2024, 2025],
        "branches": ["Computer Science", "Information Technology", "Software Engineering"]
    }',
    '2025-12-31',
    'approved',
    'Bangalore, India',
    'full-time',
    'entry',
    ARRAY['JavaScript', 'React', 'Node.js', 'PostgreSQL'],
    ARRAY['Health Insurance', 'Flexible Working Hours', 'Learning Budget', 'Stock Options'],
    true
FROM public.companies c 
WHERE c.name = 'TechCorp Solutions'
AND NOT EXISTS (
    SELECT 1 FROM public.jobs j 
    WHERE j.company_id = c.id 
    AND j.title = 'Software Developer - Full Stack'
);

-- Insert another job with different criteria
INSERT INTO public.jobs (
    company_id,
    title,
    description,
    package,
    tier,
    eligibility_criteria,
    deadline,
    status,
    location,
    job_type,
    experience_level,
    skills_required,
    benefits,
    is_active
) 
SELECT 
    c.id,
    'Frontend Developer',
    'We are seeking a skilled Frontend Developer to create beautiful and responsive user interfaces.',
    12.00,
    'Tier-2',
    '{
        "min_cgpa": 7.0,
        "max_backlogs": 2,
        "required_skills": ["HTML", "CSS", "JavaScript", "React"],
        "preferred_skills": ["Vue.js", "SASS", "Webpack"],
        "education": "B.Tech in Computer Science or related field",
        "graduation_year": [2023, 2024, 2025],
        "branches": ["Computer Science", "Information Technology", "Software Engineering"]
    }',
    '2025-11-30',
    'approved',
    'Bangalore, India',
    'full-time',
    'entry',
    ARRAY['HTML', 'CSS', 'JavaScript', 'React'],
    ARRAY['Remote Work Options', 'Performance Bonuses', 'Professional Development'],
    true
FROM public.companies c 
WHERE c.name = 'TechCorp Solutions'
AND NOT EXISTS (
    SELECT 1 FROM public.jobs j 
    WHERE j.company_id = c.id 
    AND j.title = 'Frontend Developer'
);

-- Update user role to company if needed
UPDATE public.users 
SET role = 'company' 
WHERE id = 'ffc69af7-7734-4476-ac0c-c9486aba1a11'
AND role != 'company'; 