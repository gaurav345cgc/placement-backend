-- Dashboard Schema for Placement Tracker
-- This schema adds tables for test results, mock tests, and user activities

-- Drop existing tables if they exist
DROP TABLE IF EXISTS test_results CASCADE;
DROP TABLE IF EXISTS mock_tests CASCADE;
DROP TABLE IF EXISTS user_activities CASCADE;

-- Create mock_tests table
CREATE TABLE mock_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL, -- 'aptitude', 'technical', 'coding', 'interview'
    duration_minutes INTEGER NOT NULL DEFAULT 60,
    total_questions INTEGER NOT NULL DEFAULT 0,
    passing_score INTEGER NOT NULL DEFAULT 50,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create test_results table
CREATE TABLE test_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    test_id UUID NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
    score INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    correct_answers INTEGER NOT NULL,
    time_taken_minutes INTEGER,
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, test_id)
);

-- Create user_activities table for streak tracking
CREATE TABLE user_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    activity_type VARCHAR(100) NOT NULL, -- 'login', 'test_completed', 'application_submitted', 'resume_updated'
    activity_date DATE NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, activity_date, activity_type)
);

-- Create indexes for better performance
CREATE INDEX idx_test_results_user_id ON test_results(user_id);
CREATE INDEX idx_test_results_test_id ON test_results(test_id);
CREATE INDEX idx_test_results_completed_at ON test_results(completed_at);
CREATE INDEX idx_user_activities_user_id ON user_activities(user_id);
CREATE INDEX idx_user_activities_date ON user_activities(activity_date);
CREATE INDEX idx_user_activities_type ON user_activities(activity_type);
CREATE INDEX idx_mock_tests_category ON mock_tests(category);
CREATE INDEX idx_mock_tests_active ON mock_tests(is_active);

-- Add RLS policies for test_results
ALTER TABLE test_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own test results" ON test_results
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own test results" ON test_results
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own test results" ON test_results
    FOR UPDATE USING (auth.uid() = user_id);

-- Add RLS policies for user_activities
ALTER TABLE user_activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own activities" ON user_activities
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own activities" ON user_activities
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Add RLS policies for mock_tests (read-only for all authenticated users)
ALTER TABLE mock_tests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "All authenticated users can view active tests" ON mock_tests
    FOR SELECT USING (is_active = true);

CREATE POLICY "TPO admins can manage tests" ON mock_tests
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND users.role = 'tpo_admin'
        )
    );

-- Insert sample mock tests
INSERT INTO mock_tests (title, description, category, duration_minutes, total_questions, passing_score) VALUES
('Aptitude Test - Basic', 'Basic aptitude test covering logical reasoning and quantitative ability', 'aptitude', 45, 30, 60),
('Technical Test - Programming', 'Programming fundamentals and problem solving', 'technical', 60, 20, 70),
('Coding Test - Algorithms', 'Algorithm and data structure problems', 'coding', 90, 5, 60),
('Interview Practice - Behavioral', 'Common behavioral interview questions', 'interview', 30, 15, 70),
('Aptitude Test - Advanced', 'Advanced aptitude test with complex reasoning', 'aptitude', 60, 40, 65),
('Technical Test - Web Development', 'HTML, CSS, JavaScript fundamentals', 'technical', 75, 25, 65),
('Coding Test - System Design', 'System design and architecture questions', 'coding', 120, 3, 70),
('Interview Practice - Technical', 'Technical interview questions and scenarios', 'interview', 45, 20, 65);

-- Create function to log user activity
CREATE OR REPLACE FUNCTION log_user_activity(
    p_user_id UUID,
    p_activity_type VARCHAR(100),
    p_metadata JSONB DEFAULT '{}'
)
RETURNS VOID AS $$
BEGIN
    INSERT INTO user_activities (user_id, activity_type, activity_date, metadata)
    VALUES (p_user_id, p_activity_type, CURRENT_DATE, p_metadata)
    ON CONFLICT (user_id, activity_date, activity_type) 
    DO NOTHING;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get user streak data
CREATE OR REPLACE FUNCTION get_user_streak_data(p_user_id UUID)
RETURNS JSON AS $$
DECLARE
    result JSON;
    current_streak INTEGER := 0;
    longest_streak INTEGER := 0;
    total_days INTEGER := 0;
    weekly_progress INTEGER := 0;
BEGIN
    -- Get total days of activity
    SELECT COUNT(DISTINCT activity_date) INTO total_days
    FROM user_activities
    WHERE user_id = p_user_id;
    
    -- Get weekly progress (current week)
    SELECT COUNT(DISTINCT activity_date) INTO weekly_progress
    FROM user_activities
    WHERE user_id = p_user_id
    AND activity_date >= DATE_TRUNC('week', CURRENT_DATE);
    
    -- Calculate current streak
    WITH streak_calc AS (
        SELECT activity_date,
               ROW_NUMBER() OVER (ORDER BY activity_date DESC) as rn,
               activity_date - ROW_NUMBER() OVER (ORDER BY activity_date DESC) as grp
        FROM user_activities
        WHERE user_id = p_user_id
    )
    SELECT COALESCE(MAX(streak_length), 0) INTO current_streak
    FROM (
        SELECT COUNT(*) as streak_length
        FROM streak_calc
        WHERE grp = (SELECT grp FROM streak_calc WHERE rn = 1)
        GROUP BY grp
    ) s;
    
    -- Calculate longest streak (simplified version)
    SELECT COALESCE(MAX(streak_length), 0) INTO longest_streak
    FROM (
        SELECT COUNT(*) as streak_length
        FROM (
            SELECT activity_date,
                   activity_date - ROW_NUMBER() OVER (ORDER BY activity_date) as grp
            FROM user_activities
            WHERE user_id = p_user_id
        ) t
        GROUP BY grp
    ) s;
    
    result := json_build_object(
        'currentStreak', current_streak,
        'longestStreak', longest_streak,
        'totalDays', total_days,
        'weeklyGoal', 5,
        'weeklyProgress', weekly_progress,
        'lastActivityDate', (
            SELECT MAX(activity_date)::TEXT
            FROM user_activities
            WHERE user_id = p_user_id
        )
    );
    
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON mock_tests TO authenticated;
GRANT ALL ON test_results TO authenticated;
GRANT ALL ON user_activities TO authenticated;
GRANT EXECUTE ON FUNCTION log_user_activity(UUID, VARCHAR(100), JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_streak_data(UUID) TO authenticated; 