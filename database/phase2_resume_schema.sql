-- Phase 2: Resume Builder & Management Schema
-- This file contains all database tables and policies for resume management

-- Resume Templates Enum
CREATE TYPE resume_template_type AS ENUM ('modern', 'classic', 'minimal', 'professional');

-- Resumes table
CREATE TABLE IF NOT EXISTS public.resumes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    version VARCHAR(50) NOT NULL,
    template_type resume_template_type NOT NULL DEFAULT 'modern',
    title TEXT NOT NULL,
    content JSONB NOT NULL DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure unique version per user
    UNIQUE(user_id, version)
);

-- Academic Entries table
CREATE TABLE IF NOT EXISTS public.academic_entries (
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

-- Skills table
CREATE TABLE IF NOT EXISTS public.skills (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    resume_id UUID REFERENCES public.resumes(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL, -- e.g., 'programming', 'soft_skills', 'languages'
    proficiency_level INTEGER CHECK (proficiency_level >= 1 AND proficiency_level <= 5), -- 1-5 scale
    years_of_experience INTEGER,
    description TEXT,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Projects table
CREATE TABLE IF NOT EXISTS public.projects (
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

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_resumes_user_id ON public.resumes(user_id);
CREATE INDEX IF NOT EXISTS idx_resumes_version ON public.resumes(version);
CREATE INDEX IF NOT EXISTS idx_resumes_template_type ON public.resumes(template_type);
CREATE INDEX IF NOT EXISTS idx_academic_entries_resume_id ON public.academic_entries(resume_id);
CREATE INDEX IF NOT EXISTS idx_skills_resume_id ON public.skills(resume_id);
CREATE INDEX IF NOT EXISTS idx_skills_category ON public.skills(category);
CREATE INDEX IF NOT EXISTS idx_projects_resume_id ON public.projects(resume_id);

-- Create updated_at trigger function (if not exists)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_resumes_updated_at BEFORE UPDATE ON public.resumes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_academic_entries_updated_at BEFORE UPDATE ON public.academic_entries
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_skills_updated_at BEFORE UPDATE ON public.skills
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON public.projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) Policies

-- Enable RLS on all resume-related tables
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Resumes table policies
CREATE POLICY "Users can view their own resumes" ON public.resumes
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own resumes" ON public.resumes
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own resumes" ON public.resumes
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own resumes" ON public.resumes
    FOR DELETE USING (auth.uid() = user_id);

-- TPO Admins can view all resumes
CREATE POLICY "TPO Admins can view all resumes" ON public.resumes
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'tpo_admin'
        )
    );

-- Academic Entries table policies
CREATE POLICY "Users can view academic entries for their resumes" ON public.academic_entries
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.resumes 
            WHERE resumes.id = academic_entries.resume_id 
            AND resumes.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can create academic entries for their resumes" ON public.academic_entries
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.resumes 
            WHERE resumes.id = academic_entries.resume_id 
            AND resumes.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update academic entries for their resumes" ON public.academic_entries
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.resumes 
            WHERE resumes.id = academic_entries.resume_id 
            AND resumes.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete academic entries for their resumes" ON public.academic_entries
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.resumes 
            WHERE resumes.id = academic_entries.resume_id 
            AND resumes.user_id = auth.uid()
        )
    );

-- TPO Admins can view all academic entries
CREATE POLICY "TPO Admins can view all academic entries" ON public.academic_entries
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'tpo_admin'
        )
    );

-- Skills table policies
CREATE POLICY "Users can view skills for their resumes" ON public.skills
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.resumes 
            WHERE resumes.id = skills.resume_id 
            AND resumes.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can create skills for their resumes" ON public.skills
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.resumes 
            WHERE resumes.id = skills.resume_id 
            AND resumes.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update skills for their resumes" ON public.skills
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.resumes 
            WHERE resumes.id = skills.resume_id 
            AND resumes.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete skills for their resumes" ON public.skills
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.resumes 
            WHERE resumes.id = skills.resume_id 
            AND resumes.user_id = auth.uid()
        )
    );

-- TPO Admins can view all skills
CREATE POLICY "TPO Admins can view all skills" ON public.skills
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'tpo_admin'
        )
    );

-- Projects table policies
CREATE POLICY "Users can view projects for their resumes" ON public.projects
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.resumes 
            WHERE resumes.id = projects.resume_id 
            AND resumes.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can create projects for their resumes" ON public.projects
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.resumes 
            WHERE resumes.id = projects.resume_id 
            AND resumes.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update projects for their resumes" ON public.projects
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.resumes 
            WHERE resumes.id = projects.resume_id 
            AND resumes.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete projects for their resumes" ON public.projects
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.resumes 
            WHERE resumes.id = projects.resume_id 
            AND resumes.user_id = auth.uid()
        )
    );

-- TPO Admins can view all projects
CREATE POLICY "TPO Admins can view all projects" ON public.projects
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'tpo_admin'
        )
    );

-- Grant necessary permissions
GRANT ALL ON public.resumes TO anon, authenticated;
GRANT ALL ON public.academic_entries TO anon, authenticated;
GRANT ALL ON public.skills TO anon, authenticated;
GRANT ALL ON public.projects TO anon, authenticated;

-- Insert some default resume templates
INSERT INTO public.resumes (user_id, version, template_type, title, content) VALUES
-- This will be used as a template reference, not a real user resume
('00000000-0000-0000-0000-000000000000', 'template', 'modern', 'Modern Template', '{"sections": ["header", "summary", "experience", "education", "skills", "projects"]}'),
('00000000-0000-0000-0000-000000000000', 'template', 'classic', 'Classic Template', '{"sections": ["header", "objective", "experience", "education", "skills"]}'),
('00000000-0000-0000-0000-000000000000', 'template', 'minimal', 'Minimal Template', '{"sections": ["header", "summary", "experience", "skills"]}'),
('00000000-0000-0000-0000-000000000000', 'template', 'professional', 'Professional Template', '{"sections": ["header", "summary", "experience", "education", "skills", "certifications"]}')
ON CONFLICT DO NOTHING; 