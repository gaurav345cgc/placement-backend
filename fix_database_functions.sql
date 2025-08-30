-- Fix Database Functions for Badge System
-- Run this script in Supabase SQL Editor

-- Drop existing functions if they exist
DROP FUNCTION IF EXISTS get_advanced_streak_data(UUID);
DROP FUNCTION IF EXISTS check_and_award_badges(UUID);
DROP FUNCTION IF EXISTS log_daily_activity(UUID, VARCHAR(100), INTEGER, JSONB);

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

-- Test the functions
SELECT 'Functions created successfully!' as status; 