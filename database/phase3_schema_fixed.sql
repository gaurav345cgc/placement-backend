-- Phase 3: Job & Internship Posting & Management Database Schema
-- Run this in Supabase SQL Editor

-- Create ENUM for job status (without IF NOT EXISTS)
DO $$ BEGIN
    CREATE TYPE job_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create ENUM for package tiers (without IF NOT EXISTS)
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
    job_type VARCHAR(50) DEFAULT 'full-time', -- full-time, part-time, internship
    experience_level VARCHAR(50), -- entry, mid, senior
    skills_required TEXT[],
    benefits TEXT[],
    application_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_companies_user_id ON public.companies(user_id);
CREATE INDEX IF NOT EXISTS idx_companies_is_active ON public.companies(is_active);
CREATE INDEX IF NOT EXISTS idx_jobs_company_id ON public.jobs(company_id);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON public.jobs(status);
CREATE INDEX IF NOT EXISTS idx_jobs_tier ON public.jobs(tier);
CREATE INDEX IF NOT EXISTS idx_jobs_package ON public.jobs(package);
CREATE INDEX IF NOT EXISTS idx_jobs_deadline ON public.jobs(deadline);
CREATE INDEX IF NOT EXISTS idx_jobs_is_active ON public.jobs(is_active);
CREATE INDEX IF NOT EXISTS idx_jobs_created_at ON public.jobs(created_at DESC);

-- Create function to automatically calculate tier based on package
CREATE OR REPLACE FUNCTION calculate_package_tier(package_amount DECIMAL)
RETURNS package_tier AS $$
BEGIN
    IF package_amount >= 15.0 THEN
        RETURN 'Tier-1';
    ELSIF package_amount >= 8.0 THEN
        RETURN 'Tier-2';
    ELSE
        RETURN 'Tier-3';
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically set tier when package is inserted/updated
CREATE OR REPLACE FUNCTION set_job_tier()
RETURNS TRIGGER AS $$
BEGIN
    NEW.tier = calculate_package_tier(NEW.package);
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_job_tier
    BEFORE INSERT OR UPDATE OF package ON public.jobs
    FOR EACH ROW
    EXECUTE FUNCTION set_job_tier();

-- Row Level Security (RLS) Policies

-- Enable RLS on companies table
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;

-- Companies policies
CREATE POLICY "Users can view all active companies" ON public.companies
    FOR SELECT USING (is_active = true);

CREATE POLICY "Users can view their own company profile" ON public.companies
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Companies can create their own profile" ON public.companies
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Companies can update their own profile" ON public.companies
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "TPO Admins can view all companies" ON public.companies
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'tpo_admin'
        )
    );

-- Enable RLS on jobs table
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- Jobs policies
CREATE POLICY "Users can view approved and active jobs" ON public.jobs
    FOR SELECT USING (status = 'approved' AND is_active = true AND deadline >= CURRENT_DATE);

CREATE POLICY "Companies can view their own jobs" ON public.jobs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.companies 
            WHERE id = company_id AND user_id = auth.uid()
        )
    );

CREATE POLICY "Companies can create jobs for their company" ON public.jobs
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.companies 
            WHERE id = company_id AND user_id = auth.uid()
        )
    );

CREATE POLICY "Companies can update their own jobs (except status)" ON public.jobs
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.companies 
            WHERE id = company_id AND user_id = auth.uid()
        )
    ) WITH CHECK (
        -- Prevent companies from changing status
        OLD.status = NEW.status
    );

CREATE POLICY "Companies can delete their own jobs" ON public.jobs
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.companies 
            WHERE id = company_id AND user_id = auth.uid()
        )
    );

CREATE POLICY "TPO Admins can view all jobs" ON public.jobs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'tpo_admin'
        )
    );

CREATE POLICY "TPO Admins can update job status" ON public.jobs
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'tpo_admin'
        )
    );

CREATE POLICY "TPO Admins can delete any job" ON public.jobs
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'tpo_admin'
        )
    );

-- Insert sample company data for testing (only if not exists)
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

-- Insert sample job postings (only if company exists)
INSERT INTO public.jobs (
    company_id,
    title,
    description,
    package,
    eligibility_criteria,
    deadline,
    location,
    job_type,
    experience_level,
    skills_required,
    benefits,
    status
) 
SELECT 
    c.id,
    'Software Engineer - Full Stack',
    'We are looking for a talented Full Stack Developer to join our dynamic team. You will be responsible for developing and maintaining web applications using modern technologies.',
    18.50,
    '{
        "min_cgpa": 7.5,
        "max_backlogs": 2,
        "required_skills": ["JavaScript", "React", "Node.js", "PostgreSQL"],
        "preferred_skills": ["TypeScript", "Docker", "AWS"],
        "education": "B.Tech in Computer Science or related field",
        "graduation_year": [2023, 2024, 2025],
        "branches": ["Computer Science", "Information Technology", "Software Engineering"]
    }',
    '2024-12-31',
    'Bangalore, India',
    'full-time',
    'entry',
    ARRAY['JavaScript', 'React', 'Node.js', 'PostgreSQL'],
    ARRAY['Health Insurance', 'Flexible Working Hours', 'Learning Budget', 'Stock Options'],
    'approved'
FROM public.companies c 
WHERE c.name = 'TechCorp Solutions'
AND NOT EXISTS (
    SELECT 1 FROM public.jobs j 
    WHERE j.company_id = c.id 
    AND j.title = 'Software Engineer - Full Stack'
);

-- Update the user role for company if needed
UPDATE public.users 
SET role = 'company' 
WHERE id = 'ffc69af7-7734-4476-ac0c-c9486aba1a11'
AND role != 'company'; 