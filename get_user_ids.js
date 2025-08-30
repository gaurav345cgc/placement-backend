const { supabaseAdmin } = require('./config/supabase');

/**
 * Helper script to get actual user IDs from the database
 * This will help you find real user IDs to use in the badge data creation
 */

/**
 * Get all users from the database
 */
async function getAllUsers() {
  console.log('🔍 Fetching all users from database...\n');
  
  try {
    const { data: users, error } = await supabaseAdmin
      .from('users')
      .select('id, email, role, created_at')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('❌ Error fetching users:', error);
      return [];
    }
    
    console.log(`✅ Found ${users.length} users:\n`);
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. ID: ${user.id}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Created: ${user.created_at}`);
      console.log('');
    });
    
    return users;
  } catch (error) {
    console.error('❌ Error:', error.message);
    return [];
  }
}

/**
 * Get users by role
 */
async function getUsersByRole(role) {
  console.log(`🔍 Fetching users with role: ${role}...\n`);
  
  try {
    const { data: users, error } = await supabaseAdmin
      .from('users')
      .select('id, email, role, created_at')
      .eq('role', role)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('❌ Error fetching users:', error);
      return [];
    }
    
    console.log(`✅ Found ${users.length} users with role '${role}':\n`);
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. ID: ${user.id}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Created: ${user.created_at}`);
      console.log('');
    });
    
    return users;
  } catch (error) {
    console.error('❌ Error:', error.message);
    return [];
  }
}

/**
 * Get recent users (last 10)
 */
async function getRecentUsers() {
  console.log('🔍 Fetching recent users (last 10)...\n');
  
  try {
    const { data: users, error } = await supabaseAdmin
      .from('users')
      .select('id, email, role, created_at')
      .order('created_at', { ascending: false })
      .limit(10);
    
    if (error) {
      console.error('❌ Error fetching users:', error);
      return [];
    }
    
    console.log(`✅ Found ${users.length} recent users:\n`);
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. ID: ${user.id}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Created: ${user.created_at}`);
      console.log('');
    });
    
    return users;
  } catch (error) {
    console.error('❌ Error:', error.message);
    return [];
  }
}

/**
 * Generate user ID array for badge script
 */
async function generateUserIdArray() {
  console.log('🔍 Generating user ID array for badge script...\n');
  
  try {
    const { data: users, error } = await supabaseAdmin
      .from('users')
      .select('id, email, role')
      .eq('role', 'student')
      .limit(5)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('❌ Error fetching users:', error);
      return;
    }
    
    console.log('✅ User IDs for badge script:');
    console.log('Copy this array to replace SAMPLE_USER_IDS in create_badge_data.js:\n');
    
    console.log('const SAMPLE_USER_IDS = [');
    users.forEach((user, index) => {
      const comma = index < users.length - 1 ? ',' : '';
      console.log(`  '${user.id}'${comma} // ${user.email}`);
    });
    console.log('];\n');
    
    console.log('📋 Usage:');
    console.log('1. Copy the array above');
    console.log('2. Replace SAMPLE_USER_IDS in create_badge_data.js');
    console.log('3. Run: node create_badge_data.js');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

/**
 * Check if user exists and has any data
 */
async function checkUserData(userId) {
  console.log(`🔍 Checking data for user: ${userId}...\n`);
  
  try {
    // Check if user exists
    const { data: user, error: userError } = await supabaseAdmin
      .from('users')
      .select('id, email, role, created_at')
      .eq('id', userId)
      .single();
    
    if (userError || !user) {
      console.log('❌ User not found');
      return;
    }
    
    console.log('✅ User found:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Created: ${user.created_at}\n`);
    
    // Check existing data
    const tables = [
      'daily_activities',
      'user_goals', 
      'user_badges',
      'test_results',
      'applications',
      'resumes'
    ];
    
    for (const table of tables) {
      const { count, error } = await supabaseAdmin
        .from(table)
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);
      
      if (!error) {
        console.log(`📊 ${table}: ${count || 0} records`);
      } else {
        console.log(`❌ ${table}: Error checking data`);
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

/**
 * Main function
 */
async function main() {
  const command = process.argv[2];
  const arg = process.argv[3];
  
  console.log('🔧 User ID Helper Script');
  console.log('========================\n');
  
  switch (command) {
    case 'all':
      await getAllUsers();
      break;
      
    case 'role':
      if (!arg) {
        console.log('❌ Please specify a role: node get_user_ids.js role <role>');
        console.log('   Available roles: student, company, tpo_admin');
        return;
      }
      await getUsersByRole(arg);
      break;
      
    case 'recent':
      await getRecentUsers();
      break;
      
    case 'generate':
      await generateUserIdArray();
      break;
      
    case 'check':
      if (!arg) {
        console.log('❌ Please specify a user ID: node get_user_ids.js check <user-id>');
        return;
      }
      await checkUserData(arg);
      break;
      
    default:
      console.log('📋 Available commands:');
      console.log('  node get_user_ids.js all                    - Get all users');
      console.log('  node get_user_ids.js role <role>            - Get users by role');
      console.log('  node get_user_ids.js recent                 - Get recent users');
      console.log('  node get_user_ids.js generate               - Generate user ID array for badge script');
      console.log('  node get_user_ids.js check <user-id>        - Check user data');
      console.log('');
      console.log('📝 Examples:');
      console.log('  node get_user_ids.js role student');
      console.log('  node get_user_ids.js generate');
      console.log('  node get_user_ids.js check 550e8400-e29b-41d4-a716-446655440001');
  }
}

// Run if called directly
if (require.main === module) {
  main().then(() => process.exit(0));
}

module.exports = {
  getAllUsers,
  getUsersByRole,
  getRecentUsers,
  generateUserIdArray,
  checkUserData
}; 