-- Phase 4: Job Application Process & Status Tracking - Clean Setup
-- Run this in Supabase SQL Editor

-- Step 1: Check and create ENUM types with different names to avoid conflicts
DO $$ BEGIN
    CREATE TYPE app_status AS ENUM ('applied', 'test', 'shortlisted', 'interview', 'offer', 'joined', 'rejected', 'withdrawn');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE student_placement_status AS ENUM ('unplaced', 'placed', 'opted_out');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Step 2: Drop existing tables if they exist (in correct order)
DROP TABLE IF EXISTS public.applications CASCADE;
DROP TABLE IF EXISTS public.placement_status CASCADE;

-- Step 3: Create applications table
CREATE TABLE public.applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL,
    user_id UUID NOT NULL,
    resume_id UUID NOT NULL,
    status app_status DEFAULT 'applied',
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    test_scheduled_at TIMESTAMP WITH TIME ZONE,
    interview_scheduled_at TIMESTAMP WITH TIME ZONE,
    offer_received_at TIMESTAMP WITH TIME ZONE,
    joined_at TIMESTAMP WITH TIME ZONE,
    rejection_reason TEXT,
    notes TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 4: Create placement_status table
CREATE TABLE public.placement_status (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    status student_placement_status DEFAULT 'unplaced',
    placed_at TIMESTAMP WITH TIME ZONE,
    company_id UUID,
    job_id UUID,
    package_offered DECIMAL(10,2),
    tier_achieved TEXT,
    placement_date DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 5: Add foreign key constraints
ALTER TABLE public.applications 
ADD CONSTRAINT fk_applications_job_id 
FOREIGN KEY (job_id) REFERENCES public.jobs(id) ON DELETE CASCADE;

ALTER TABLE public.applications 
ADD CONSTRAINT fk_applications_user_id 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.applications 
ADD CONSTRAINT fk_applications_resume_id 
FOREIGN KEY (resume_id) REFERENCES public.resumes(id) ON DELETE CASCADE;

ALTER TABLE public.placement_status 
ADD CONSTRAINT fk_placement_status_user_id 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.placement_status 
ADD CONSTRAINT fk_placement_status_company_id 
FOREIGN KEY (company_id) REFERENCES public.companies(id);

ALTER TABLE public.placement_status 
ADD CONSTRAINT fk_placement_status_job_id 
FOREIGN KEY (job_id) REFERENCES public.jobs(id);

-- Step 6: Add unique constraints
ALTER TABLE public.applications 
ADD CONSTRAINT unique_job_user_application 
UNIQUE(job_id, user_id);

ALTER TABLE public.placement_status 
ADD CONSTRAINT unique_user_placement 
UNIQUE(user_id);

-- Step 7: Create indexes
CREATE INDEX idx_applications_user_id ON public.applications(user_id);
CREATE INDEX idx_applications_job_id ON public.applications(job_id);
CREATE INDEX idx_applications_status ON public.applications(status);
CREATE INDEX idx_applications_applied_at ON public.applications(applied_at DESC);
CREATE INDEX idx_applications_is_active ON public.applications(is_active);
CREATE INDEX idx_placement_status_user_id ON public.placement_status(user_id);
CREATE INDEX idx_placement_status_status ON public.placement_status(status);

-- Step 8: Enable RLS
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.placement_status ENABLE ROW LEVEL SECURITY;

-- Step 9: Create RLS policies for applications
CREATE POLICY "Users can view their own applications" ON public.applications
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own applications" ON public.applications
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own applications" ON public.applications
    FOR UPDATE USING (auth.uid() = user_id);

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

-- Step 10: Create RLS policies for placement_status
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

-- Step 11: Create functions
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

-- Step 12: Create trigger
CREATE TRIGGER trigger_update_placement_status
    AFTER UPDATE OF status ON public.applications
    FOR EACH ROW
    EXECUTE FUNCTION update_placement_status_on_join();

-- Step 13: Create validation function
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

-- Success message
SELECT 'Phase 4 database setup completed successfully!' as status; 