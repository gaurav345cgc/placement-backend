-- Phase 4: Job Application Process & Status Tracking Database Schema (Fixed)
-- Run this in Supabase SQL Editor

-- Drop existing tables if they exist (in correct order due to dependencies)
DROP TABLE IF EXISTS public.applications CASCADE;
DROP TABLE IF EXISTS public.placement_status CASCADE;

-- Drop existing functions and triggers
DROP TRIGGER IF EXISTS trigger_update_placement_status ON public.applications;
DROP FUNCTION IF EXISTS update_placement_status_on_join() CASCADE;
DROP FUNCTION IF EXISTS validate_application_eligibility(UUID, UUID, UUID) CASCADE;

-- Create ENUM for application status (with proper error handling)
DO $$ BEGIN
    CREATE TYPE application_status AS ENUM ('applied', 'test', 'shortlisted', 'interview', 'offer', 'joined', 'rejected', 'withdrawn');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create ENUM for placement status (with proper error handling)
DO $$ BEGIN
    CREATE TYPE placement_status AS ENUM ('unplaced', 'placed', 'opted_out');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create applications table
CREATE TABLE IF NOT EXISTS public.applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    resume_id UUID NOT NULL REFERENCES public.resumes(id) ON DELETE CASCADE,
    status application_status DEFAULT 'applied',
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    test_scheduled_at TIMESTAMP WITH TIME ZONE,
    interview_scheduled_at TIMESTAMP WITH TIME ZONE,
    offer_received_at TIMESTAMP WITH TIME ZONE,
    joined_at TIMESTAMP WITH TIME ZONE,
    rejection_reason TEXT,
    notes TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(job_id, user_id) -- Prevent duplicate applications
);

-- Create placement_status table
CREATE TABLE IF NOT EXISTS public.placement_status (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    status placement_status DEFAULT 'unplaced',
    placed_at TIMESTAMP WITH TIME ZONE,
    company_id UUID REFERENCES public.companies(id),
    job_id UUID REFERENCES public.jobs(id),
    package_offered DECIMAL(10,2),
    tier_achieved package_tier,
    placement_date DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id) -- One placement status per user
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_applications_user_id ON public.applications(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_job_id ON public.applications(job_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON public.applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_applied_at ON public.applications(applied_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_is_active ON public.applications(is_active);
CREATE INDEX IF NOT EXISTS idx_placement_status_user_id ON public.placement_status(user_id);
CREATE INDEX IF NOT EXISTS idx_placement_status_status ON public.placement_status(status);

-- Enable RLS on applications table
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own applications" ON public.applications;
DROP POLICY IF EXISTS "Users can create their own applications" ON public.applications;
DROP POLICY IF EXISTS "Users can update their own applications (limited fields)" ON public.applications;
DROP POLICY IF EXISTS "Users can delete their own applications" ON public.applications;
DROP POLICY IF EXISTS "Companies can view applications for their jobs" ON public.applications;
DROP POLICY IF EXISTS "TPO Admins can view all applications" ON public.applications;
DROP POLICY IF EXISTS "TPO Admins can update application status" ON public.applications;

-- Applications policies
CREATE POLICY "Users can view their own applications" ON public.applications
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own applications" ON public.applications
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own applications (limited fields)" ON public.applications
    FOR UPDATE USING (auth.uid() = user_id)
    WITH CHECK (
        -- Users can only update certain fields
        OLD.job_id = NEW.job_id AND
        OLD.user_id = NEW.user_id AND
        OLD.resume_id = NEW.resume_id
    );

CREATE POLICY "Users can delete their own applications" ON public.applications
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Companies can view applications for their jobs" ON public.applications
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.jobs j
            JOIN public.companies c ON j.company_id = c.id
            WHERE j.id = applications.job_id AND c.user_id = auth.uid()
        )
    );

CREATE POLICY "TPO Admins can view all applications" ON public.applications
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'tpo_admin'
        )
    );

CREATE POLICY "TPO Admins can update application status" ON public.applications
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'tpo_admin'
        )
    );

-- Enable RLS on placement_status table
ALTER TABLE public.placement_status ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own placement status" ON public.placement_status;
DROP POLICY IF EXISTS "TPO Admins can view all placement status" ON public.placement_status;
DROP POLICY IF EXISTS "TPO Admins can update placement status" ON public.placement_status;

-- Placement status policies
CREATE POLICY "Users can view their own placement status" ON public.placement_status
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "TPO Admins can view all placement status" ON public.placement_status
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'tpo_admin'
        )
    );

CREATE POLICY "TPO Admins can update placement status" ON public.placement_status
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'tpo_admin'
        )
    );

-- Function to automatically update placement status when application reaches 'joined'
CREATE OR REPLACE FUNCTION update_placement_status_on_join()
RETURNS TRIGGER AS $$
BEGIN
    -- If application status is changed to 'joined', update placement status
    IF NEW.status = 'joined' AND OLD.status != 'joined' THEN
        INSERT INTO public.placement_status (
            user_id,
            status,
            placed_at,
            company_id,
            job_id,
            package_offered,
            tier_achieved,
            placement_date
        )
        SELECT 
            NEW.user_id,
            'placed',
            NOW(),
            j.company_id,
            NEW.job_id,
            j.package,
            j.tier,
            CURRENT_DATE
        FROM public.jobs j
        WHERE j.id = NEW.job_id
        ON CONFLICT (user_id) DO UPDATE SET
            status = 'placed',
            placed_at = NOW(),
            company_id = EXCLUDED.company_id,
            job_id = EXCLUDED.job_id,
            package_offered = EXCLUDED.package_offered,
            tier_achieved = EXCLUDED.tier_achieved,
            placement_date = EXCLUDED.placement_date,
            updated_at = NOW();
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for placement status update
CREATE TRIGGER trigger_update_placement_status
    AFTER UPDATE OF status ON public.applications
    FOR EACH ROW
    EXECUTE FUNCTION update_placement_status_on_join();

-- Function to validate application eligibility
CREATE OR REPLACE FUNCTION validate_application_eligibility(
    p_user_id UUID,
    p_job_id UUID,
    p_resume_id UUID
)
RETURNS TABLE(is_eligible BOOLEAN, error_message TEXT) AS $$
DECLARE
    job_record RECORD;
    user_record RECORD;
    resume_record RECORD;
    placement_record RECORD;
    current_tier package_tier;
    job_tier package_tier;
    tier_difference INTEGER;
    application_count INTEGER;
BEGIN
    -- Get job details
    SELECT * INTO job_record FROM public.jobs WHERE id = p_job_id;
    IF NOT FOUND THEN
        RETURN QUERY SELECT FALSE, 'Job not found';
        RETURN;
    END IF;
    
    -- Get user details
    SELECT * INTO user_record FROM public.users WHERE id = p_user_id;
    IF NOT FOUND THEN
        RETURN QUERY SELECT FALSE, 'User not found';
        RETURN;
    END IF;
    
    -- Get resume details
    SELECT * INTO resume_record FROM public.resumes WHERE id = p_resume_id AND user_id = p_user_id;
    IF NOT FOUND THEN
        RETURN QUERY SELECT FALSE, 'Resume not found or does not belong to user';
        RETURN;
    END IF;
    
    -- Check if user is already placed
    SELECT * INTO placement_record FROM public.placement_status WHERE user_id = p_user_id;
    IF FOUND AND placement_record.status = 'placed' THEN
        RETURN QUERY SELECT FALSE, 'Cannot apply: User is already placed';
        RETURN;
    END IF;
    
    -- Check if job is active and approved
    IF job_record.status != 'approved' OR NOT job_record.is_active THEN
        RETURN QUERY SELECT FALSE, 'Job is not available for applications';
        RETURN;
    END IF;
    
    -- Check if deadline has passed
    IF job_record.deadline < CURRENT_DATE THEN
        RETURN QUERY SELECT FALSE, 'Application deadline has passed';
        RETURN;
    END IF;
    
    -- Check for duplicate application
    SELECT COUNT(*) INTO application_count 
    FROM public.applications 
    WHERE user_id = p_user_id AND job_id = p_job_id AND is_active = true;
    
    IF application_count > 0 THEN
        RETURN QUERY SELECT FALSE, 'Already applied to this job';
        RETURN;
    END IF;
    
    -- All validations passed
    RETURN QUERY SELECT TRUE, 'Eligible to apply';
END;
$$ LANGUAGE plpgsql;

-- Insert sample data for testing (optional)
-- You can uncomment these lines if you want to add sample data

/*
-- Sample application statuses for testing
INSERT INTO public.applications (job_id, user_id, resume_id, status) VALUES
('your-job-id-here', 'your-user-id-here', 'your-resume-id-here', 'applied')
ON CONFLICT DO NOTHING;
*/ 