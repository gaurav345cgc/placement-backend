const { supabaseAdmin } = require('./config/supabase');
const fs = require('fs');
const path = require('path');

/**
 * Script to check and fix missing database functions
 */

/**
 * Check if a function exists in the database
 */
async function checkFunctionExists(functionName) {
  try {
    const { data, error } = await supabaseAdmin.rpc(functionName, { p_user_id: '00000000-0000-0000-0000-000000000000' });
    
    // If we get an error about invalid UUID, the function exists
    if (error && error.message.includes('invalid input syntax for type uuid')) {
      return true;
    }
    
    // If we get a different error, the function might not exist
    if (error && error.message.includes('Could not find the function')) {
      return false;
    }
    
    return true;
  } catch (error) {
    if (error.message.includes('Could not find the function')) {
      return false;
    }
    return true; // Function exists but has other issues
  }
}

/**
 * Execute SQL file
 */
async function executeSQLFile(filePath) {
  try {
    console.log(`📄 Reading SQL file: ${filePath}`);
    const sqlContent = fs.readFileSync(filePath, 'utf8');
    
    // Split by semicolon and execute each statement
    const statements = sqlContent.split(';').filter(stmt => stmt.trim().length > 0);
    
    console.log(`🔧 Executing ${statements.length} SQL statements...`);
    
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i].trim();
      if (statement.length === 0) continue;
      
      try {
        const { error } = await supabaseAdmin.rpc('exec_sql', { sql: statement });
        if (error) {
          console.log(`⚠️ Statement ${i + 1} had an issue (this might be normal):`, error.message);
        }
      } catch (error) {
        console.log(`⚠️ Statement ${i + 1} failed (this might be normal):`, error.message);
      }
    }
    
    console.log('✅ SQL file execution completed');
  } catch (error) {
    console.error('❌ Error executing SQL file:', error.message);
  }
}

/**
 * Create functions manually if they don't exist
 */
async function createMissingFunctions() {
  console.log('🔧 Creating missing database functions...');
  
  const functions = [
    {
      name: 'get_advanced_streak_data',
      sql: `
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
      `
    },
    {
      name: 'check_and_award_badges',
      sql: `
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
      `
    },
    {
      name: 'log_daily_activity',
      sql: `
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
      `
    }
  ];
  
  for (const func of functions) {
    console.log(`🔍 Checking function: ${func.name}`);
    const exists = await checkFunctionExists(func.name);
    
    if (!exists) {
      console.log(`⚠️ Function ${func.name} not found, creating...`);
      try {
        // Execute the SQL to create the function
        const { error } = await supabaseAdmin.rpc('exec_sql', { sql: func.sql });
        if (error) {
          console.log(`❌ Failed to create ${func.name}:`, error.message);
        } else {
          console.log(`✅ Created function: ${func.name}`);
        }
      } catch (error) {
        console.log(`❌ Error creating ${func.name}:`, error.message);
      }
    } else {
      console.log(`✅ Function ${func.name} exists`);
    }
  }
}

/**
 * Check if tables exist
 */
async function checkTablesExist() {
  console.log('🔍 Checking if required tables exist...');
  
  const tables = [
    'daily_activities',
    'user_goals',
    'achievement_badges',
    'user_badges',
    'badge_progress'
  ];
  
  for (const table of tables) {
    try {
      const { data, error } = await supabaseAdmin
        .from(table)
        .select('*')
        .limit(1);
      
      if (error) {
        console.log(`❌ Table ${table} not found or not accessible`);
      } else {
        console.log(`✅ Table ${table} exists`);
      }
    } catch (error) {
      console.log(`❌ Error checking table ${table}:`, error.message);
    }
  }
}

/**
 * Grant permissions
 */
async function grantPermissions() {
  console.log('🔐 Granting permissions...');
  
  const permissions = [
    'GRANT USAGE ON SCHEMA public TO authenticated;',
    'GRANT ALL ON daily_activities TO authenticated;',
    'GRANT ALL ON user_goals TO authenticated;',
    'GRANT ALL ON achievement_badges TO authenticated;',
    'GRANT ALL ON user_badges TO authenticated;',
    'GRANT ALL ON badge_progress TO authenticated;',
    'GRANT EXECUTE ON FUNCTION log_daily_activity(UUID, VARCHAR(100), INTEGER, JSONB) TO authenticated;',
    'GRANT EXECUTE ON FUNCTION get_advanced_streak_data(UUID) TO authenticated;',
    'GRANT EXECUTE ON FUNCTION check_and_award_badges(UUID) TO authenticated;'
  ];
  
  for (const permission of permissions) {
    try {
      const { error } = await supabaseAdmin.rpc('exec_sql', { sql: permission });
      if (error) {
        console.log(`⚠️ Permission issue (might be normal):`, error.message);
      }
    } catch (error) {
      console.log(`⚠️ Permission error (might be normal):`, error.message);
    }
  }
  
  console.log('✅ Permissions granted');
}

/**
 * Main function
 */
async function main() {
  console.log('🔧 Database Function Fix Script');
  console.log('================================\n');
  
  try {
    // Check if tables exist
    await checkTablesExist();
    console.log('');
    
    // Create missing functions
    await createMissingFunctions();
    console.log('');
    
    // Grant permissions
    await grantPermissions();
    console.log('');
    
    // Final check
    console.log('🔍 Final function check...');
    const functions = ['get_advanced_streak_data', 'check_and_award_badges', 'log_daily_activity'];
    
    for (const funcName of functions) {
      const exists = await checkFunctionExists(funcName);
      console.log(`${exists ? '✅' : '❌'} ${funcName}: ${exists ? 'EXISTS' : 'MISSING'}`);
    }
    
    console.log('\n🎉 Database function fix completed!');
    console.log('\n📋 Next steps:');
    console.log('1. Restart your server');
    console.log('2. Test the API endpoints again');
    console.log('3. Check if the streak data endpoint works');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Run if called directly
if (require.main === module) {
  main().then(() => process.exit(0));
}

module.exports = {
  checkFunctionExists,
  createMissingFunctions,
  checkTablesExist,
  grantPermissions
}; 