-- Streak Tracker & Achievement System Schema
-- This schema extends the existing dashboard schema with advanced streak tracking and achievements

-- Drop existing tables if they exist
DROP TABLE IF EXISTS user_goals CASCADE;
DROP TABLE IF EXISTS achievement_badges CASCADE;
DROP TABLE IF EXISTS user_badges CASCADE;
DROP TABLE IF EXISTS badge_progress CASCADE;
DROP TABLE IF EXISTS daily_activities CASCADE;

-- Create daily_activities table for detailed activity tracking
CREATE TABLE daily_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    activity_type VARCHAR(100) NOT NULL, -- 'login', 'test_completed', 'application_submitted', 'resume_updated', 'goal_achieved'
    activity_date DATE NOT NULL,
    activity_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}',
    points_earned INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, activity_date, activity_type)
);

-- Create user_goals table for customizable goals
CREATE TABLE user_goals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    goal_type VARCHAR(100) NOT NULL, -- 'daily_login', 'weekly_tests', 'monthly_applications', 'streak_target'
    goal_name VARCHAR(255) NOT NULL,
    target_value INTEGER NOT NULL,
    current_value INTEGER DEFAULT 0,
    goal_period VARCHAR(50) NOT NULL, -- 'daily', 'weekly', 'monthly', 'continuous'
    start_date DATE NOT NULL,
    end_date DATE,
    is_active BOOLEAN DEFAULT true,
    is_completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create achievement_badges table for badge definitions
CREATE TABLE achievement_badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    badge_name VARCHAR(255) NOT NULL UNIQUE,
    badge_description TEXT NOT NULL,
    badge_category VARCHAR(100) NOT NULL, -- 'streak', 'academic', 'application', 'profile', 'special'
    badge_icon VARCHAR(255),
    badge_color VARCHAR(50) DEFAULT '#3B82F6',
    unlock_condition_type VARCHAR(100) NOT NULL, -- 'streak_days', 'test_count', 'application_count', 'profile_score', 'custom'
    unlock_condition_value INTEGER NOT NULL,
    unlock_condition_metadata JSONB DEFAULT '{}',
    points_reward INTEGER DEFAULT 0,
    rarity VARCHAR(50) DEFAULT 'common', -- 'common', 'rare', 'epic', 'legendary'
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user_badges table for earned badges
CREATE TABLE user_badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    badge_id UUID NOT NULL REFERENCES achievement_badges(id) ON DELETE CASCADE,
    earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    earned_metadata JSONB DEFAULT '{}',
    UNIQUE(user_id, badge_id)
);

-- Create badge_progress table for tracking progress towards badges
CREATE TABLE badge_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    badge_id UUID NOT NULL REFERENCES achievement_badges(id) ON DELETE CASCADE,
    current_progress INTEGER DEFAULT 0,
    target_progress INTEGER NOT NULL,
    progress_percentage DECIMAL(5,2) DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, badge_id)
);

-- Create indexes for better performance
CREATE INDEX idx_daily_activities_user_date ON daily_activities(user_id, activity_date);
CREATE INDEX idx_daily_activities_type ON daily_activities(activity_type);
CREATE INDEX idx_user_goals_user_active ON user_goals(user_id, is_active);
CREATE INDEX idx_user_goals_type ON user_goals(goal_type);
CREATE INDEX idx_achievement_badges_category ON achievement_badges(badge_category);
CREATE INDEX idx_achievement_badges_active ON achievement_badges(is_active);
CREATE INDEX idx_user_badges_user ON user_badges(user_id);
CREATE INDEX idx_badge_progress_user ON badge_progress(user_id);

-- Add RLS policies for daily_activities
ALTER TABLE daily_activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own activities" ON daily_activities
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own activities" ON daily_activities
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Add RLS policies for user_goals
ALTER TABLE user_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own goals" ON user_goals
    FOR ALL USING (auth.uid() = user_id);

-- Add RLS policies for achievement_badges (read-only for all authenticated users)
ALTER TABLE achievement_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "All authenticated users can view active badges" ON achievement_badges
    FOR SELECT USING (is_active = true);

CREATE POLICY "TPO admins can manage badges" ON achievement_badges
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND users.role = 'tpo_admin'
        )
    );

-- Add RLS policies for user_badges
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own badges" ON user_badges
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can insert user badges" ON user_badges
    FOR INSERT WITH CHECK (true);

-- Add RLS policies for badge_progress
ALTER TABLE badge_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own badge progress" ON badge_progress
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can manage badge progress" ON badge_progress
    FOR ALL USING (true);

-- Insert default achievement badges
INSERT INTO achievement_badges (badge_name, badge_description, badge_category, badge_icon, badge_color, unlock_condition_type, unlock_condition_value, points_reward, rarity) VALUES
-- Streak Badges
('First Steps', 'Complete your first day of activity', 'streak', '🎯', '#10B981', 'streak_days', 1, 10, 'common'),
('Week Warrior', 'Maintain a 7-day streak', 'streak', '🔥', '#F59E0B', 'streak_days', 7, 25, 'common'),
('Fortnight Fighter', 'Maintain a 14-day streak', 'streak', '⚡', '#8B5CF6', 'streak_days', 14, 50, 'rare'),
('Monthly Master', 'Maintain a 30-day streak', 'streak', '👑', '#EF4444', 'streak_days', 30, 100, 'epic'),
('Century Club', 'Maintain a 100-day streak', 'streak', '💎', '#06B6D4', 'streak_days', 100, 500, 'legendary'),

-- Academic Badges
('Test Taker', 'Complete your first mock test', 'academic', '📝', '#3B82F6', 'test_count', 1, 15, 'common'),
('Quiz Champion', 'Complete 10 mock tests', 'academic', '🏆', '#10B981', 'test_count', 10, 75, 'common'),
('Exam Expert', 'Complete 25 mock tests', 'academic', '🎓', '#F59E0B', 'test_count', 25, 150, 'rare'),
('Perfect Score', 'Achieve 100% on any test', 'academic', '⭐', '#EF4444', 'custom', 100, 200, 'epic'),

-- Application Badges
('First Application', 'Submit your first job application', 'application', '📄', '#3B82F6', 'application_count', 1, 20, 'common'),
('Job Hunter', 'Submit 10 job applications', 'application', '🎯', '#10B981', 'application_count', 10, 100, 'common'),
('Interview Ready', 'Get shortlisted for an interview', 'application', '🤝', '#F59E0B', 'custom', 1, 150, 'rare'),
('Offer Received', 'Receive your first job offer', 'application', '🎉', '#EF4444', 'custom', 1, 300, 'epic'),

-- Profile Badges
('Profile Builder', 'Complete 50% of your profile', 'profile', '👤', '#3B82F6', 'profile_score', 50, 30, 'common'),
('Profile Perfect', 'Complete 100% of your profile', 'profile', '✨', '#10B981', 'profile_score', 100, 100, 'rare'),
('Resume Master', 'Create 3 different resume versions', 'profile', '📋', '#F59E0B', 'custom', 3, 75, 'rare'),

-- Special Badges
('Early Bird', 'Login for 5 consecutive days', 'special', '🌅', '#8B5CF6', 'streak_days', 5, 50, 'common'),
('Weekend Warrior', 'Be active on weekends for 4 weeks', 'special', '🏃', '#EF4444', 'custom', 4, 100, 'rare'),
('Consistency King', 'Maintain daily activity for 21 days', 'special', '👑', '#06B6D4', 'streak_days', 21, 200, 'epic');

-- Create function to log daily activity
CREATE OR REPLACE FUNCTION log_daily_activity(
    p_user_id UUID,
    p_activity_type VARCHAR(100),
    p_points INTEGER DEFAULT 0,
    p_metadata JSONB DEFAULT '{}'
)
RETURNS VOID AS $$
BEGIN
    INSERT INTO daily_activities (user_id, activity_type, activity_date, points_earned, metadata)
    VALUES (p_user_id, p_activity_type, CURRENT_DATE, p_points, p_metadata)
    ON CONFLICT (user_id, activity_date, activity_type) 
    DO UPDATE SET 
        activity_time = NOW(),
        points_earned = EXCLUDED.points_earned,
        metadata = EXCLUDED.metadata;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to calculate advanced streak data
CREATE OR REPLACE FUNCTION get_advanced_streak_data(p_user_id UUID)
RETURNS JSON AS $$
DECLARE
    result JSON;
    current_streak INTEGER := 0;
    longest_streak INTEGER := 0;
    total_days INTEGER := 0;
    weekly_progress INTEGER := 0;
    monthly_progress INTEGER := 0;
    total_points INTEGER := 0;
    today_activities INTEGER := 0;
BEGIN
    -- Get total days of activity
    SELECT COUNT(DISTINCT activity_date) INTO total_days
    FROM daily_activities
    WHERE user_id = p_user_id;
    
    -- Get weekly progress (current week)
    SELECT COUNT(DISTINCT activity_date) INTO weekly_progress
    FROM daily_activities
    WHERE user_id = p_user_id
    AND activity_date >= DATE_TRUNC('week', CURRENT_DATE);
    
    -- Get monthly progress (current month)
    SELECT COUNT(DISTINCT activity_date) INTO monthly_progress
    FROM daily_activities
    WHERE user_id = p_user_id
    AND activity_date >= DATE_TRUNC('month', CURRENT_DATE);
    
    -- Get total points earned
    SELECT COALESCE(SUM(points_earned), 0) INTO total_points
    FROM daily_activities
    WHERE user_id = p_user_id;
    
    -- Get today's activities count
    SELECT COUNT(*) INTO today_activities
    FROM daily_activities
    WHERE user_id = p_user_id
    AND activity_date = CURRENT_DATE;
    
    -- Calculate current streak
    WITH streak_calc AS (
        SELECT activity_date,
               ROW_NUMBER() OVER (ORDER BY activity_date DESC) as rn,
               activity_date - (ROW_NUMBER() OVER (ORDER BY activity_date DESC) || ' days')::INTERVAL as grp
        FROM daily_activities
        WHERE user_id = p_user_id
    )
    SELECT COALESCE(MAX(streak_length), 0) INTO current_streak
    FROM (
        SELECT COUNT(*) as streak_length
        FROM streak_calc
        WHERE grp = (SELECT grp FROM streak_calc WHERE rn = 1)
        GROUP BY grp
    ) s;
    
    -- Calculate longest streak
    SELECT COALESCE(MAX(streak_length), 0) INTO longest_streak
    FROM (
        SELECT COUNT(*) as streak_length
        FROM (
            SELECT activity_date,
                   activity_date - (ROW_NUMBER() OVER (ORDER BY activity_date) || ' days')::INTERVAL as grp
            FROM daily_activities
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
        'monthlyProgress', monthly_progress,
        'totalPoints', total_points,
        'todayActivities', today_activities,
        'lastActivityDate', (
            SELECT MAX(activity_date)::TEXT
            FROM daily_activities
            WHERE user_id = p_user_id
        )
    );
    
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check and award badges
CREATE OR REPLACE FUNCTION check_and_award_badges(p_user_id UUID)
RETURNS JSON AS $$
DECLARE
    result JSON;
    badge_record RECORD;
    earned_badges JSON[] := '{}';
    total_earned INTEGER := 0;
BEGIN
    -- Loop through all active badges
    FOR badge_record IN 
        SELECT * FROM achievement_badges WHERE is_active = true
    LOOP
        -- Check if user already has this badge
        IF NOT EXISTS (
            SELECT 1 FROM user_badges 
            WHERE user_id = p_user_id AND badge_id = badge_record.id
        ) THEN
            -- Check unlock conditions based on badge type
            CASE badge_record.unlock_condition_type
                WHEN 'streak_days' THEN
                    -- Check current streak
                    IF EXISTS (
                        SELECT 1 FROM daily_activities da
                        WHERE da.user_id = p_user_id
                        AND (
                            SELECT COUNT(DISTINCT activity_date) 
                            FROM daily_activities 
                            WHERE user_id = p_user_id
                                                    AND activity_date >= (
                            SELECT MAX(activity_date) - ((badge_record.unlock_condition_value - 1) || ' days')::INTERVAL
                            FROM daily_activities 
                            WHERE user_id = p_user_id
                        )
                        ) >= badge_record.unlock_condition_value
                    ) THEN
                        -- Award badge
                        INSERT INTO user_badges (user_id, badge_id, earned_metadata)
                        VALUES (p_user_id, badge_record.id, json_build_object('unlocked_at', NOW()));
                        
                        earned_badges := array_append(earned_badges, json_build_object(
                            'badge_name', badge_record.badge_name,
                            'badge_description', badge_record.badge_description,
                            'badge_icon', badge_record.badge_icon,
                            'points_reward', badge_record.points_reward
                        ));
                        total_earned := total_earned + 1;
                    END IF;
                    
                WHEN 'test_count' THEN
                    -- Check test completion count
                    IF EXISTS (
                        SELECT 1 FROM test_results tr
                        WHERE tr.user_id = p_user_id
                        AND (
                            SELECT COUNT(*) FROM test_results 
                            WHERE user_id = p_user_id
                        ) >= badge_record.unlock_condition_value
                    ) THEN
                        -- Award badge
                        INSERT INTO user_badges (user_id, badge_id, earned_metadata)
                        VALUES (p_user_id, badge_record.id, json_build_object('unlocked_at', NOW()));
                        
                        earned_badges := array_append(earned_badges, json_build_object(
                            'badge_name', badge_record.badge_name,
                            'badge_description', badge_record.badge_description,
                            'badge_icon', badge_record.badge_icon,
                            'points_reward', badge_record.points_reward
                        ));
                        total_earned := total_earned + 1;
                    END IF;
                    
                WHEN 'application_count' THEN
                    -- Check application count
                    IF EXISTS (
                        SELECT 1 FROM applications a
                        WHERE a.user_id = p_user_id
                        AND (
                            SELECT COUNT(*) FROM applications 
                            WHERE user_id = p_user_id
                        ) >= badge_record.unlock_condition_value
                    ) THEN
                        -- Award badge
                        INSERT INTO user_badges (user_id, badge_id, earned_metadata)
                        VALUES (p_user_id, badge_record.id, json_build_object('unlocked_at', NOW()));
                        
                        earned_badges := array_append(earned_badges, json_build_object(
                            'badge_name', badge_record.badge_name,
                            'badge_description', badge_record.badge_description,
                            'badge_icon', badge_record.badge_icon,
                            'points_reward', badge_record.points_reward
                        ));
                        total_earned := total_earned + 1;
                    END IF;
                    
                WHEN 'profile_score' THEN
                    -- Check profile completion score
                    -- This would need to be calculated based on resume completeness
                    -- For now, we'll skip this type
                    NULL;
                    
                WHEN 'custom' THEN
                    -- Custom conditions would need specific logic
                    -- For now, we'll skip this type
                    NULL;
            END CASE;
        END IF;
    END LOOP;
    
    result := json_build_object(
        'totalEarned', total_earned,
        'earnedBadges', earned_badges
    );
    
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON daily_activities TO authenticated;
GRANT ALL ON user_goals TO authenticated;
GRANT ALL ON achievement_badges TO authenticated;
GRANT ALL ON user_badges TO authenticated;
GRANT ALL ON badge_progress TO authenticated;
GRANT EXECUTE ON FUNCTION log_daily_activity(UUID, VARCHAR(100), INTEGER, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION get_advanced_streak_data(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION check_and_award_badges(UUID) TO authenticated; 