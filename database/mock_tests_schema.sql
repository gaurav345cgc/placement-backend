-- Mock Tests & Recommendations Database Schema
-- Phase 5: Advanced Test Management & AI Recommendations

-- =====================================================
-- MOCK TESTS
-- =====================================================

-- Test categories and types
CREATE TABLE IF NOT EXISTS test_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50),
    color VARCHAR(7) DEFAULT '#3B82F6',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Test types within categories
CREATE TABLE IF NOT EXISTS test_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES test_categories(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
    estimated_duration INTEGER, -- in minutes
    total_questions INTEGER DEFAULT 0,
    passing_score INTEGER DEFAULT 60,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(category_id, name)
);

-- Mock tests
CREATE TABLE IF NOT EXISTS mock_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    test_type_id UUID REFERENCES test_types(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    instructions TEXT,
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
    duration_minutes INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    passing_score INTEGER DEFAULT 60,
    max_attempts INTEGER DEFAULT 3,
    is_timed BOOLEAN DEFAULT true,
    is_randomized BOOLEAN DEFAULT true,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Test questions
CREATE TABLE IF NOT EXISTS test_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    test_id UUID REFERENCES mock_tests(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    question_type VARCHAR(20) CHECK (question_type IN ('multiple_choice', 'single_choice', 'true_false', 'coding', 'essay')),
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
    points INTEGER DEFAULT 1,
    time_limit_seconds INTEGER,
    explanation TEXT,
    tags TEXT[], -- Array of tags for categorization
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Question options (for multiple choice, single choice)
CREATE TABLE IF NOT EXISTS question_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID REFERENCES test_questions(id) ON DELETE CASCADE,
    option_text TEXT NOT NULL,
    is_correct BOOLEAN DEFAULT false,
    explanation TEXT,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TEST ATTEMPTS & RESULTS
-- =====================================================

-- User test attempts
CREATE TABLE IF NOT EXISTS test_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    test_id UUID REFERENCES mock_tests(id) ON DELETE CASCADE,
    attempt_number INTEGER NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    end_time TIMESTAMP WITH TIME ZONE,
    time_taken_minutes INTEGER,
    score INTEGER,
    percentage_score DECIMAL(5,2),
    passed BOOLEAN,
    status VARCHAR(20) CHECK (status IN ('in_progress', 'completed', 'abandoned', 'timed_out')) DEFAULT 'in_progress',
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, test_id, attempt_number)
);

-- Individual question responses
CREATE TABLE IF NOT EXISTS question_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attempt_id UUID REFERENCES test_attempts(id) ON DELETE CASCADE,
    question_id UUID REFERENCES test_questions(id) ON DELETE CASCADE,
    selected_options UUID[], -- Array of selected option IDs
    text_response TEXT, -- For essay/coding questions
    is_correct BOOLEAN,
    points_earned INTEGER DEFAULT 0,
    time_taken_seconds INTEGER,
    response_time TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- PERFORMANCE ANALYTICS
-- =====================================================

-- User performance summary
CREATE TABLE IF NOT EXISTS user_performance_summary (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    test_type_id UUID REFERENCES test_types(id) ON DELETE CASCADE,
    total_attempts INTEGER DEFAULT 0,
    total_tests_passed INTEGER DEFAULT 0,
    average_score DECIMAL(5,2) DEFAULT 0,
    best_score INTEGER DEFAULT 0,
    total_time_spent_minutes INTEGER DEFAULT 0,
    last_attempt_date TIMESTAMP WITH TIME ZONE,
    improvement_rate DECIMAL(5,2) DEFAULT 0, -- Percentage improvement over time
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, test_type_id)
);

-- Performance trends (daily/weekly/monthly)
CREATE TABLE IF NOT EXISTS performance_trends (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    test_type_id UUID REFERENCES test_types(id) ON DELETE CASCADE,
    period_type VARCHAR(10) CHECK (period_type IN ('daily', 'weekly', 'monthly')),
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    tests_taken INTEGER DEFAULT 0,
    tests_passed INTEGER DEFAULT 0,
    average_score DECIMAL(5,2) DEFAULT 0,
    total_time_spent_minutes INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, test_type_id, period_type, period_start)
);

-- =====================================================
-- AI RECOMMENDATIONS
-- =====================================================

-- AI recommendation engine logs
CREATE TABLE IF NOT EXISTS ai_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    recommendation_type VARCHAR(50) NOT NULL,
    test_type_id UUID REFERENCES test_types(id) ON DELETE CASCADE,
    test_id UUID REFERENCES mock_tests(id) ON DELETE CASCADE,
    confidence_score DECIMAL(3,2) CHECK (confidence_score >= 0 AND confidence_score <= 1),
    reasoning TEXT,
    user_feedback VARCHAR(20) CHECK (user_feedback IN ('accepted', 'rejected', 'completed', 'ignored')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User learning paths
CREATE TABLE IF NOT EXISTS learning_paths (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    path_name VARCHAR(255) NOT NULL,
    description TEXT,
    target_role VARCHAR(100),
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
    estimated_duration_days INTEGER,
    current_progress INTEGER DEFAULT 0, -- Percentage
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Learning path steps
CREATE TABLE IF NOT EXISTS learning_path_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    path_id UUID REFERENCES learning_paths(id) ON DELETE CASCADE,
    step_order INTEGER NOT NULL,
    test_type_id UUID REFERENCES test_types(id) ON DELETE CASCADE,
    test_id UUID REFERENCES mock_tests(id) ON DELETE CASCADE,
    step_type VARCHAR(20) CHECK (step_type IN ('test', 'practice', 'review', 'assessment')),
    is_completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(path_id, step_order)
);

-- =====================================================
-- LEADERBOARDS
-- =====================================================

-- Leaderboard entries
CREATE TABLE IF NOT EXISTS leaderboard_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    test_type_id UUID REFERENCES test_types(id) ON DELETE CASCADE,
    period_type VARCHAR(10) CHECK (period_type IN ('daily', 'weekly', 'monthly', 'all_time')),
    period_start DATE,
    period_end DATE,
    score INTEGER NOT NULL,
    rank_position INTEGER,
    tests_taken INTEGER DEFAULT 1,
    average_score DECIMAL(5,2),
    total_time_minutes INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, test_type_id, period_type, period_start)
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Test attempts indexes
CREATE INDEX IF NOT EXISTS idx_test_attempts_user_id ON test_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_test_attempts_test_id ON test_attempts(test_id);
CREATE INDEX IF NOT EXISTS idx_test_attempts_status ON test_attempts(status);
CREATE INDEX IF NOT EXISTS idx_test_attempts_start_time ON test_attempts(start_time);

-- Question responses indexes
CREATE INDEX IF NOT EXISTS idx_question_responses_attempt_id ON question_responses(attempt_id);
CREATE INDEX IF NOT EXISTS idx_question_responses_question_id ON question_responses(question_id);

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_user_performance_user_id ON user_performance_summary(user_id);
CREATE INDEX IF NOT EXISTS idx_user_performance_test_type ON user_performance_summary(test_type_id);
CREATE INDEX IF NOT EXISTS idx_performance_trends_user_period ON performance_trends(user_id, period_type, period_start);

-- Leaderboard indexes
CREATE INDEX IF NOT EXISTS idx_leaderboard_period_type ON leaderboard_entries(period_type, period_start);
CREATE INDEX IF NOT EXISTS idx_leaderboard_score_rank ON leaderboard_entries(test_type_id, period_type, score DESC);

-- =====================================================
-- SAMPLE DATA
-- =====================================================

-- Insert sample test categories
INSERT INTO test_categories (name, description, icon, color) VALUES
('Programming', 'Programming and coding tests', 'code', '#3B82F6'),
('Data Structures', 'Data structures and algorithms', 'database', '#10B981'),
('System Design', 'System design and architecture', 'server', '#8B5CF6'),
('Database', 'Database design and SQL', 'database', '#F59E0B'),
('Frontend', 'Frontend development and UI/UX', 'monitor', '#EF4444'),
('Backend', 'Backend development and APIs', 'server', '#06B6D4'),
('DevOps', 'DevOps and infrastructure', 'cloud', '#84CC16'),
('Machine Learning', 'Machine learning and AI', 'brain', '#EC4899')
ON CONFLICT (name) DO NOTHING;

-- Insert sample test types
INSERT INTO test_types (category_id, name, description, difficulty_level, estimated_duration, total_questions, passing_score) 
SELECT 
    c.id,
    'JavaScript Fundamentals',
    'Test your knowledge of JavaScript basics, ES6+ features, and modern JavaScript concepts',
    'intermediate',
    45,
    30,
    70
FROM test_categories c WHERE c.name = 'Programming'
ON CONFLICT (category_id, name) DO NOTHING;

INSERT INTO test_types (category_id, name, description, difficulty_level, estimated_duration, total_questions, passing_score) 
SELECT 
    c.id,
    'Python Programming',
    'Comprehensive Python programming test covering syntax, data types, and common libraries',
    'intermediate',
    60,
    40,
    75
FROM test_categories c WHERE c.name = 'Programming'
ON CONFLICT (category_id, name) DO NOTHING;

INSERT INTO test_types (category_id, name, description, difficulty_level, estimated_duration, total_questions, passing_score) 
SELECT 
    c.id,
    'Arrays and Strings',
    'Test your understanding of array and string manipulation algorithms',
    'intermediate',
    30,
    20,
    80
FROM test_categories c WHERE c.name = 'Data Structures'
ON CONFLICT (category_id, name) DO NOTHING;

-- Insert sample mock tests
INSERT INTO mock_tests (test_type_id, title, description, instructions, difficulty_level, duration_minutes, total_questions, passing_score, max_attempts)
SELECT 
    tt.id,
    'JavaScript Fundamentals - Practice Test 1',
    'A comprehensive test covering JavaScript basics, ES6+ features, and modern JavaScript concepts',
    'This test contains 30 multiple-choice questions. You have 45 minutes to complete it. Read each question carefully and select the best answer.',
    'intermediate',
    45,
    30,
    70,
    3
FROM test_types tt WHERE tt.name = 'JavaScript Fundamentals'
ON CONFLICT DO NOTHING;

-- =====================================================
-- FUNCTIONS AND TRIGGERS
-- =====================================================

-- Function to update performance summary
CREATE OR REPLACE FUNCTION update_user_performance_summary()
RETURNS TRIGGER AS $$
BEGIN
    -- Update or insert performance summary
    INSERT INTO user_performance_summary (
        user_id, 
        test_type_id, 
        total_attempts, 
        total_tests_passed, 
        average_score, 
        best_score, 
        total_time_spent_minutes,
        last_attempt_date,
        improvement_rate
    )
    SELECT 
        ta.user_id,
        mt.test_type_id,
        COUNT(*) as total_attempts,
        COUNT(CASE WHEN ta.passed = true THEN 1 END) as total_tests_passed,
        AVG(ta.percentage_score) as average_score,
        MAX(ta.score) as best_score,
        SUM(COALESCE(ta.time_taken_minutes, 0)) as total_time_spent_minutes,
        MAX(ta.end_time) as last_attempt_date,
        0 as improvement_rate -- Will be calculated separately
    FROM test_attempts ta
    JOIN mock_tests mt ON ta.test_id = mt.id
    WHERE ta.user_id = NEW.user_id 
    AND mt.test_type_id = (SELECT test_type_id FROM mock_tests WHERE id = NEW.test_id)
    AND ta.status = 'completed'
    GROUP BY ta.user_id, mt.test_type_id
    ON CONFLICT (user_id, test_type_id) 
    DO UPDATE SET
        total_attempts = EXCLUDED.total_attempts,
        total_tests_passed = EXCLUDED.total_tests_passed,
        average_score = EXCLUDED.average_score,
        best_score = EXCLUDED.best_score,
        total_time_spent_minutes = EXCLUDED.total_time_spent_minutes,
        last_attempt_date = EXCLUDED.last_attempt_date,
        updated_at = NOW();
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update performance summary when test attempt is completed
CREATE TRIGGER trigger_update_performance_summary
    AFTER UPDATE OF status ON test_attempts
    FOR EACH ROW
    WHEN (NEW.status = 'completed' AND OLD.status != 'completed')
    EXECUTE FUNCTION update_user_performance_summary();

-- Function to calculate and update leaderboard
CREATE OR REPLACE FUNCTION update_leaderboard()
RETURNS TRIGGER AS $$
BEGIN
    -- Update monthly leaderboard
    INSERT INTO leaderboard_entries (
        user_id, 
        test_type_id, 
        period_type, 
        period_start, 
        period_end, 
        score, 
        rank_position, 
        tests_taken, 
        average_score, 
        total_time_minutes
    )
    SELECT 
        ta.user_id,
        mt.test_type_id,
        'monthly' as period_type,
        DATE_TRUNC('month', ta.end_time) as period_start,
        DATE_TRUNC('month', ta.end_time) + INTERVAL '1 month' - INTERVAL '1 day' as period_end,
        MAX(ta.score) as score,
        ROW_NUMBER() OVER (PARTITION BY mt.test_type_id, DATE_TRUNC('month', ta.end_time) ORDER BY MAX(ta.score) DESC) as rank_position,
        COUNT(*) as tests_taken,
        AVG(ta.percentage_score) as average_score,
        SUM(COALESCE(ta.time_taken_minutes, 0)) as total_time_minutes
    FROM test_attempts ta
    JOIN mock_tests mt ON ta.test_id = mt.id
    WHERE ta.status = 'completed'
    AND ta.end_time >= DATE_TRUNC('month', CURRENT_DATE)
    GROUP BY ta.user_id, mt.test_type_id, DATE_TRUNC('month', ta.end_time)
    ON CONFLICT (user_id, test_type_id, period_type, period_start) 
    DO UPDATE SET
        score = EXCLUDED.score,
        rank_position = EXCLUDED.rank_position,
        tests_taken = EXCLUDED.tests_taken,
        average_score = EXCLUDED.average_score,
        total_time_minutes = EXCLUDED.total_time_minutes,
        updated_at = NOW();
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update leaderboard when test attempt is completed
CREATE TRIGGER trigger_update_leaderboard
    AFTER UPDATE OF status ON test_attempts
    FOR EACH ROW
    WHEN (NEW.status = 'completed' AND OLD.status != 'completed')
    EXECUTE FUNCTION update_leaderboard();

-- Function to get AI recommendations
CREATE OR REPLACE FUNCTION get_ai_recommendations(p_user_id UUID, p_limit INTEGER DEFAULT 5)
RETURNS TABLE (
    test_type_id UUID,
    test_type_name VARCHAR(100),
    category_name VARCHAR(100),
    difficulty_level VARCHAR(20),
    confidence_score DECIMAL(3,2),
    reasoning TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        tt.id as test_type_id,
        tt.name as test_type_name,
        tc.name as category_name,
        tt.difficulty_level,
        0.8 as confidence_score, -- Placeholder for AI calculation
        'Based on your performance patterns and learning goals' as reasoning
    FROM test_types tt
    JOIN test_categories tc ON tt.category_id = tc.id
    WHERE tt.is_active = true
    AND tt.id NOT IN (
        SELECT DISTINCT mt.test_type_id 
        FROM mock_tests mt 
        JOIN test_attempts ta ON mt.id = ta.test_id 
        WHERE ta.user_id = p_user_id 
        AND ta.status = 'completed'
    )
    ORDER BY tt.difficulty_level, tt.name
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_performance_summary ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_trends ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_paths ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_path_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaderboard_entries ENABLE ROW LEVEL SECURITY;

-- RLS Policies for test_attempts
CREATE POLICY "Users can view their own test attempts" ON test_attempts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own test attempts" ON test_attempts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own test attempts" ON test_attempts
    FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for question_responses
CREATE POLICY "Users can view their own question responses" ON question_responses
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM test_attempts ta 
            WHERE ta.id = question_responses.attempt_id 
            AND ta.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can create their own question responses" ON question_responses
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM test_attempts ta 
            WHERE ta.id = question_responses.attempt_id 
            AND ta.user_id = auth.uid()
        )
    );

-- RLS Policies for user_performance_summary
CREATE POLICY "Users can view their own performance summary" ON user_performance_summary
    FOR SELECT USING (auth.uid() = user_id);

-- RLS Policies for leaderboard_entries (public read, user-specific write)
CREATE POLICY "Anyone can view leaderboard entries" ON leaderboard_entries
    FOR SELECT USING (true);

CREATE POLICY "Users can update their own leaderboard entries" ON leaderboard_entries
    FOR UPDATE USING (auth.uid() = user_id);

-- =====================================================
-- COMMENTS
-- =====================================================

COMMENT ON TABLE test_categories IS 'Categories of mock tests (Programming, Data Structures, etc.)';
COMMENT ON TABLE test_types IS 'Types of tests within each category';
COMMENT ON TABLE mock_tests IS 'Individual mock tests that users can take';
COMMENT ON TABLE test_questions IS 'Questions within each mock test';
COMMENT ON TABLE question_options IS 'Multiple choice options for questions';
COMMENT ON TABLE test_attempts IS 'User attempts at taking mock tests';
COMMENT ON TABLE question_responses IS 'User responses to individual questions';
COMMENT ON TABLE user_performance_summary IS 'Summary of user performance across test types';
COMMENT ON TABLE performance_trends IS 'Performance trends over time periods';
COMMENT ON TABLE ai_recommendations IS 'AI-generated test recommendations for users';
COMMENT ON TABLE learning_paths IS 'Personalized learning paths for users';
COMMENT ON TABLE learning_path_steps IS 'Steps within learning paths';
COMMENT ON TABLE leaderboard_entries IS 'Leaderboard rankings for different periods';

COMMENT ON FUNCTION get_ai_recommendations IS 'Get AI-powered test recommendations for a user';
COMMENT ON FUNCTION update_user_performance_summary IS 'Update user performance summary when test is completed';
COMMENT ON FUNCTION update_leaderboard IS 'Update leaderboard when test is completed'; 