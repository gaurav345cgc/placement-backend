-- =====================================================
-- PLACEMENT CALENDAR & NOTIFICATIONS SCHEMA
-- =====================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- CALENDAR EVENTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS calendar_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL CHECK (event_type IN (
        'application_deadline',
        'interview_scheduled', 
        'test_date',
        'exam_schedule',
        'reminder',
        'goal_deadline',
        'custom_event'
    )),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE,
    all_day BOOLEAN DEFAULT false,
    location VARCHAR(255),
    company_name VARCHAR(255),
    job_title VARCHAR(255),
    application_id UUID,
    interview_type VARCHAR(50) CHECK (interview_type IN (
        'phone',
        'video',
        'onsite',
        'technical',
        'hr',
        'final'
    )),
    test_name VARCHAR(255),
    exam_type VARCHAR(100),
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    color VARCHAR(7) DEFAULT '#3B82F6',
    is_recurring BOOLEAN DEFAULT false,
    recurrence_rule TEXT, -- RRULE format for recurring events
    reminder_minutes INTEGER DEFAULT 60, -- Minutes before event
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- NOTIFICATIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    notification_type VARCHAR(50) NOT NULL CHECK (notification_type IN (
        'calendar_reminder',
        'application_update',
        'interview_invitation',
        'test_reminder',
        'goal_reminder',
        'badge_earned',
        'system_alert',
        'custom_notification'
    )),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSONB DEFAULT '{}', -- Additional data for the notification
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    is_read BOOLEAN DEFAULT false,
    is_sent BOOLEAN DEFAULT false,
    scheduled_for TIMESTAMP WITH TIME ZONE,
    sent_at TIMESTAMP WITH TIME ZONE,
    read_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    action_url VARCHAR(500), -- URL to navigate when notification is clicked
    action_text VARCHAR(100), -- Text for action button
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- USER NOTIFICATION PREFERENCES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS user_notification_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    email_notifications BOOLEAN DEFAULT true,
    push_notifications BOOLEAN DEFAULT true,
    in_app_notifications BOOLEAN DEFAULT true,
    sms_notifications BOOLEAN DEFAULT false,
    
    -- Calendar reminders
    calendar_reminder_email BOOLEAN DEFAULT true,
    calendar_reminder_push BOOLEAN DEFAULT true,
    calendar_reminder_sms BOOLEAN DEFAULT false,
    default_reminder_minutes INTEGER DEFAULT 60,
    
    -- Application updates
    application_update_email BOOLEAN DEFAULT true,
    application_update_push BOOLEAN DEFAULT true,
    application_update_sms BOOLEAN DEFAULT false,
    
    -- Interview notifications
    interview_email BOOLEAN DEFAULT true,
    interview_push BOOLEAN DEFAULT true,
    interview_sms BOOLEAN DEFAULT true,
    
    -- Test reminders
    test_reminder_email BOOLEAN DEFAULT true,
    test_reminder_push BOOLEAN DEFAULT true,
    test_reminder_sms BOOLEAN DEFAULT false,
    
    -- Goal reminders
    goal_reminder_email BOOLEAN DEFAULT true,
    goal_reminder_push BOOLEAN DEFAULT true,
    goal_reminder_sms BOOLEAN DEFAULT false,
    
    -- Badge notifications
    badge_notification_email BOOLEAN DEFAULT true,
    badge_notification_push BOOLEAN DEFAULT true,
    badge_notification_sms BOOLEAN DEFAULT false,
    
    -- System alerts
    system_alert_email BOOLEAN DEFAULT true,
    system_alert_push BOOLEAN DEFAULT true,
    system_alert_sms BOOLEAN DEFAULT false,
    
    -- Quiet hours
    quiet_hours_enabled BOOLEAN DEFAULT false,
    quiet_hours_start TIME DEFAULT '22:00',
    quiet_hours_end TIME DEFAULT '08:00',
    quiet_hours_timezone VARCHAR(50) DEFAULT 'UTC',
    
    -- Frequency settings
    digest_frequency VARCHAR(20) DEFAULT 'daily' CHECK (digest_frequency IN ('immediate', 'hourly', 'daily', 'weekly')),
    max_notifications_per_day INTEGER DEFAULT 50,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- NOTIFICATION TEMPLATES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS notification_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_name VARCHAR(100) NOT NULL UNIQUE,
    notification_type VARCHAR(50) NOT NULL,
    title_template TEXT NOT NULL,
    message_template TEXT NOT NULL,
    variables JSONB DEFAULT '[]', -- Array of variable names used in template
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Calendar events indexes
CREATE INDEX IF NOT EXISTS idx_calendar_events_user_id ON calendar_events(user_id);
CREATE INDEX IF NOT EXISTS idx_calendar_events_start_date ON calendar_events(start_date);
CREATE INDEX IF NOT EXISTS idx_calendar_events_event_type ON calendar_events(event_type);
CREATE INDEX IF NOT EXISTS idx_calendar_events_user_date_range ON calendar_events(user_id, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_calendar_events_application_id ON calendar_events(application_id);

-- Notifications indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_scheduled_for ON notifications(scheduled_for);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(notification_type);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_priority ON notifications(priority);

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_templates ENABLE ROW LEVEL SECURITY;

-- Calendar events policies
CREATE POLICY "Users can view their own calendar events" ON calendar_events
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own calendar events" ON calendar_events
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own calendar events" ON calendar_events
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own calendar events" ON calendar_events
    FOR DELETE USING (auth.uid() = user_id);

-- Notifications policies
CREATE POLICY "Users can view their own notifications" ON notifications
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own notifications" ON notifications
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications" ON notifications
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own notifications" ON notifications
    FOR DELETE USING (auth.uid() = user_id);

-- Notification preferences policies
CREATE POLICY "Users can view their own notification preferences" ON user_notification_preferences
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own notification preferences" ON user_notification_preferences
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own notification preferences" ON user_notification_preferences
    FOR UPDATE USING (auth.uid() = user_id);

-- Notification templates policies (read-only for all authenticated users)
CREATE POLICY "Authenticated users can view notification templates" ON notification_templates
    FOR SELECT USING (auth.role() = 'authenticated');

-- =====================================================
-- TRIGGERS FOR UPDATED_AT
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers
CREATE TRIGGER update_calendar_events_updated_at 
    BEFORE UPDATE ON calendar_events 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notifications_updated_at 
    BEFORE UPDATE ON notifications 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_notification_preferences_updated_at 
    BEFORE UPDATE ON user_notification_preferences 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notification_templates_updated_at 
    BEFORE UPDATE ON notification_templates 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- DEFAULT NOTIFICATION TEMPLATES
-- =====================================================

INSERT INTO notification_templates (template_name, notification_type, title_template, message_template, variables) VALUES
-- Calendar reminders
('calendar_reminder', 'calendar_reminder', 'Reminder: {{event_title}}', 'Your event "{{event_title}}" is starting in {{reminder_minutes}} minutes.', '["event_title", "reminder_minutes"]'),

-- Application updates
('application_status_update', 'application_update', 'Application Update: {{company_name}}', 'Your application for {{job_title}} at {{company_name}} has been {{status}}.', '["company_name", "job_title", "status"]'),
('interview_invitation', 'interview_invitation', 'Interview Invitation: {{company_name}}', 'You have been invited for a {{interview_type}} interview at {{company_name}} for {{job_title}}.', '["company_name", "job_title", "interview_type"]'),

-- Test reminders
('test_reminder', 'test_reminder', 'Test Reminder: {{test_name}}', 'Your {{test_name}} is scheduled to start in {{reminder_minutes}} minutes.', '["test_name", "reminder_minutes"]'),

-- Goal reminders
('goal_reminder', 'goal_reminder', 'Goal Reminder: {{goal_name}}', 'Your goal "{{goal_name}}" deadline is approaching. Current progress: {{current_value}}/{{target_value}}', '["goal_name", "current_value", "target_value"]'),

-- Badge notifications
('badge_earned', 'badge_earned', '🎉 New Badge Earned: {{badge_name}}', 'Congratulations! You have earned the {{badge_name}} badge. {{badge_description}}', '["badge_name", "badge_description"]'),

-- System alerts
('system_alert', 'system_alert', 'System Alert: {{alert_title}}', '{{alert_message}}', '["alert_title", "alert_message"]')

ON CONFLICT (template_name) DO NOTHING;

-- =====================================================
-- FUNCTIONS FOR NOTIFICATION MANAGEMENT
-- =====================================================

-- Function to create notification from template
CREATE OR REPLACE FUNCTION create_notification_from_template(
    p_user_id UUID,
    p_template_name VARCHAR(100),
    p_variables JSONB,
    p_scheduled_for TIMESTAMP WITH TIME ZONE DEFAULT NULL,
    p_priority VARCHAR(20) DEFAULT 'normal'
)
RETURNS UUID AS $$
DECLARE
    v_template RECORD;
    v_title TEXT;
    v_message TEXT;
    v_notification_id UUID;
BEGIN
    -- Get template
    SELECT * INTO v_template 
    FROM notification_templates 
    WHERE template_name = p_template_name AND is_active = true;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Template % not found or inactive', p_template_name;
    END IF;
    
    -- Replace variables in title and message
    v_title := v_template.title_template;
    v_message := v_template.message_template;
    
    -- Simple variable replacement (you might want to use a more sophisticated templating system)
    FOR i IN 0..jsonb_array_length(v_template.variables) - 1 LOOP
        DECLARE
            v_var_name TEXT;
            v_var_value TEXT;
        BEGIN
            v_var_name := v_template.variables->i;
            v_var_value := p_variables->>v_var_name;
            
            IF v_var_value IS NOT NULL THEN
                v_title := replace(v_title, '{{' || v_var_name || '}}', v_var_value);
                v_message := replace(v_message, '{{' || v_var_name || '}}', v_var_value);
            END IF;
        END;
    END LOOP;
    
    -- Create notification
    INSERT INTO notifications (
        user_id, 
        notification_type, 
        title, 
        message, 
        data, 
        priority, 
        scheduled_for
    ) VALUES (
        p_user_id,
        v_template.notification_type,
        v_title,
        v_message,
        p_variables,
        p_priority,
        COALESCE(p_scheduled_for, NOW())
    ) RETURNING id INTO v_notification_id;
    
    RETURN v_notification_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to mark notifications as read
CREATE OR REPLACE FUNCTION mark_notifications_read(
    p_user_id UUID,
    p_notification_ids UUID[] DEFAULT NULL
)
RETURNS INTEGER AS $$
DECLARE
    v_updated_count INTEGER;
BEGIN
    IF p_notification_ids IS NULL THEN
        -- Mark all unread notifications as read
        UPDATE notifications 
        SET is_read = true, read_at = NOW()
        WHERE user_id = p_user_id AND is_read = false;
    ELSE
        -- Mark specific notifications as read
        UPDATE notifications 
        SET is_read = true, read_at = NOW()
        WHERE user_id = p_user_id AND id = ANY(p_notification_ids);
    END IF;
    
    GET DIAGNOSTICS v_updated_count = ROW_COUNT;
    RETURN v_updated_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get unread notification count
CREATE OR REPLACE FUNCTION get_unread_notification_count(p_user_id UUID)
RETURNS INTEGER AS $$
DECLARE
    v_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO v_count
    FROM notifications
    WHERE user_id = p_user_id AND is_read = false;
    
    RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get calendar event statistics
CREATE OR REPLACE FUNCTION get_calendar_event_stats(
    p_user_id UUID,
    p_date_filter TEXT DEFAULT ''
)
RETURNS JSONB AS $$
DECLARE
    v_stats JSONB;
    v_sql TEXT;
BEGIN
    v_sql := '
        SELECT jsonb_build_object(
            ''application_deadline'', COUNT(*) FILTER (WHERE event_type = ''application_deadline''),
            ''interview_scheduled'', COUNT(*) FILTER (WHERE event_type = ''interview_scheduled''),
            ''test_date'', COUNT(*) FILTER (WHERE event_type = ''test_date''),
            ''exam_schedule'', COUNT(*) FILTER (WHERE event_type = ''exam_schedule''),
            ''reminder'', COUNT(*) FILTER (WHERE event_type = ''reminder''),
            ''goal_deadline'', COUNT(*) FILTER (WHERE event_type = ''goal_deadline''),
            ''custom_event'', COUNT(*) FILTER (WHERE event_type = ''custom_event'')
        ) as event_counts
        FROM calendar_events 
        WHERE user_id = $1 AND is_active = true ' || p_date_filter;
    
    EXECUTE v_sql INTO v_stats USING p_user_id;
    
    RETURN COALESCE(v_stats, '{}'::jsonb);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- VIEWS FOR COMMON QUERIES
-- =====================================================

-- View for upcoming calendar events
CREATE OR REPLACE VIEW upcoming_events AS
SELECT 
    ce.*,
    EXTRACT(EPOCH FROM (ce.start_date - NOW())) / 3600 as hours_until_start
FROM calendar_events ce
WHERE ce.is_active = true 
    AND ce.start_date > NOW()
    AND ce.start_date <= NOW() + INTERVAL '30 days'
ORDER BY ce.start_date ASC;

-- View for today's events
CREATE OR REPLACE VIEW todays_events AS
SELECT 
    ce.*,
    CASE 
        WHEN ce.all_day THEN 'All Day'
        ELSE to_char(ce.start_date, 'HH24:MI')
    END as time_display
FROM calendar_events ce
WHERE ce.is_active = true 
    AND DATE(ce.start_date) = CURRENT_DATE
ORDER BY ce.start_date ASC;

-- View for unread notifications with priority
CREATE OR REPLACE VIEW unread_notifications AS
SELECT 
    n.*,
    CASE 
        WHEN n.priority = 'urgent' THEN 4
        WHEN n.priority = 'high' THEN 3
        WHEN n.priority = 'normal' THEN 2
        ELSE 1
    END as priority_order
FROM notifications n
WHERE n.is_read = false
ORDER BY priority_order DESC, n.created_at DESC;

-- =====================================================
-- GRANT PERMISSIONS
-- =====================================================

-- Grant permissions to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE ON calendar_events TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON notifications TO authenticated;
GRANT SELECT, INSERT, UPDATE ON user_notification_preferences TO authenticated;
GRANT SELECT ON notification_templates TO authenticated;

-- Grant permissions to functions
GRANT EXECUTE ON FUNCTION create_notification_from_template(UUID, VARCHAR, JSONB, TIMESTAMP WITH TIME ZONE, VARCHAR) TO authenticated;
GRANT EXECUTE ON FUNCTION mark_notifications_read(UUID, UUID[]) TO authenticated;
GRANT EXECUTE ON FUNCTION get_unread_notification_count(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_calendar_event_stats(UUID, TEXT) TO authenticated;

-- Grant permissions to views
GRANT SELECT ON upcoming_events TO authenticated;
GRANT SELECT ON todays_events TO authenticated;
GRANT SELECT ON unread_notifications TO authenticated;

-- =====================================================
-- COMMENTS
-- =====================================================

COMMENT ON TABLE calendar_events IS 'Stores calendar events for placement activities';
COMMENT ON TABLE notifications IS 'Stores user notifications and reminders';
COMMENT ON TABLE user_notification_preferences IS 'User preferences for notification delivery';
COMMENT ON TABLE notification_templates IS 'Templates for creating consistent notifications';

COMMENT ON FUNCTION create_notification_from_template IS 'Creates a notification using a template and variables';
COMMENT ON FUNCTION mark_notifications_read IS 'Marks notifications as read for a user';
COMMENT ON FUNCTION get_unread_notification_count IS 'Returns the count of unread notifications for a user';
COMMENT ON FUNCTION get_calendar_event_stats IS 'Returns calendar event statistics for a user'; 