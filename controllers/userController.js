const { supabase, supabaseAdmin } = require('../config/supabase');
const { logDatabase, logError, logRequest } = require('../utils/logger');

/**
 * Get current user profile
 * GET /api/users/me
 */
const getMyProfile = async (req, res) => {
  try {
    logRequest(req, 'Get my profile request', 'info');
    
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select(`
        *,
        profiles (*)
      `)
      .eq('id', req.user.id)
      .single();

    if (profileError) {
      logError(profileError, req, 'Error fetching user profile in getMyProfile');
      
      return res.status(500).json({
        success: false,
        message: 'Error fetching user profile'
      });
    }

    logDatabase('select', 'users', { userId: req.user.id });

    res.json({
      success: true,
      data: {
        user: {
          id: userProfile.id,
          email: userProfile.email,
          role: userProfile.role,
          created_at: userProfile.created_at,
          updated_at: userProfile.updated_at
        },
        profile: userProfile.profiles?.[0] || null
      }
    });

  } catch (error) {
    logError(error, req, 'Get my profile error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Update current user profile
 * PUT /api/users/me
 */
const updateMyProfile = async (req, res) => {
  try {
    logRequest(req, 'Update my profile request', 'info');
    
    const updateData = { ...req.body };
    delete updateData.id; // Prevent ID modification
    delete updateData.user_id; // Prevent user_id modification
    delete updateData.created_at; // Prevent created_at modification

    logDatabase('update_attempt', 'profiles', { 
      userId: req.user.id, 
      updateFields: Object.keys(updateData) 
    });

    // Check if profile exists
    const { data: existingProfile, error: checkError } = await supabase
      .from('profiles')
      .select('id')
      .eq('user_id', req.user.id)
      .single();

    if (checkError && checkError.code !== 'PGRST116') { // PGRST116 = no rows returned
      logError(checkError, req, 'Error checking profile existence');
      
      return res.status(500).json({
        success: false,
        message: 'Error checking profile existence'
      });
    }

    let result;
    if (existingProfile) {
      // Update existing profile
      const { data, error } = await supabase
        .from('profiles')
        .update({
          ...updateData,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', req.user.id)
        .select()
        .single();

      if (error) {
        logDatabase('update', 'profiles', updateData, error);
        
        return res.status(500).json({
          success: false,
          message: 'Error updating profile'
        });
      }

      result = data;
      logDatabase('update', 'profiles', { profileId: result.id, userId: req.user.id });
    } else {
      // Create new profile
      const { data, error } = await supabase
        .from('profiles')
        .insert([{
          user_id: req.user.id,
          ...updateData
        }])
        .select()
        .single();

      if (error) {
        logDatabase('create', 'profiles', { userId: req.user.id, ...updateData }, error);
        
        return res.status(500).json({
          success: false,
          message: 'Error creating profile'
        });
      }

      result = data;
      logDatabase('create', 'profiles', { profileId: result.id, userId: req.user.id });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: result
    });

  } catch (error) {
    logError(error, req, 'Update profile error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get user by ID (TPO Admin only)
 * GET /api/users/:id
 */
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    
    logRequest(req, `Get user by ID request: ${id}`, 'info');

    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select(`
        *,
        profiles (*)
      `)
      .eq('id', id)
      .single();

    if (profileError) {
      if (profileError.code === 'PGRST116') {
        logRequest(req, `User not found: ${id}`, 'warn');
        
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      logError(profileError, req, 'Error fetching user profile in getUserById');
      
      return res.status(500).json({
        success: false,
        message: 'Error fetching user profile'
      });
    }

    logDatabase('select', 'users', { targetUserId: id, requestedBy: req.user.id });

    res.json({
      success: true,
      data: {
        user: {
          id: userProfile.id,
          email: userProfile.email,
          role: userProfile.role,
          created_at: userProfile.created_at,
          updated_at: userProfile.updated_at
        },
        profile: userProfile.profiles?.[0] || null
      }
    });

  } catch (error) {
    logError(error, req, 'Get user by ID error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get all users (TPO Admin only)
 * GET /api/users
 */
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role, department, search } = req.query;
    const offset = (page - 1) * limit;
    
    logRequest(req, 'Get all users request', 'info', {
      page,
      limit,
      role,
      department,
      search
    });

    // Debug logging
    console.log('Query parameters:', { page, limit, role, department, search });

    // Build the base query
    let query = supabase
      .from('users')
      .select(`
        *,
        profiles (*)
      `, { count: 'exact' });

    // Apply filters
    if (role) {
      query = query.eq('role', role);
    }

    // Handle department filter differently since it's on the joined profiles table
    if (department) {
      // First get user IDs that have the specified department
      const { data: userIdsWithDept, error: deptError } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('department', department);

      if (deptError) {
        logError(deptError, req, 'Error fetching users by department');
        return res.status(500).json({
          success: false,
          message: 'Error filtering by department'
        });
      }

      if (userIdsWithDept && userIdsWithDept.length > 0) {
        const userIds = userIdsWithDept.map(profile => profile.user_id);
        query = query.in('id', userIds);
      } else {
        // No users found with this department, return empty result
        return res.json({
          success: true,
          data: {
            users: [],
            pagination: {
              page: parseInt(page),
              limit: parseInt(limit),
              total: 0,
              totalPages: 0
            }
          }
        });
      }
    }

    if (search) {
      // Search across email and profile fields
      // First get user IDs that match the search criteria
      const { data: userIdsWithSearch, error: searchError } = await supabase
        .from('profiles')
        .select('user_id')
        .or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%`);

      if (searchError) {
        logError(searchError, req, 'Error searching profiles');
        return res.status(500).json({
          success: false,
          message: 'Error performing search'
        });
      }

      // Also search in users table for email matches
      const { data: usersWithEmail, error: emailError } = await supabase
        .from('users')
        .select('id')
        .ilike('email', `%${search}%`);

      if (emailError) {
        logError(emailError, req, 'Error searching users by email');
        return res.status(500).json({
          success: false,
          message: 'Error performing search'
        });
      }

      // Combine user IDs from both searches
      const searchUserIds = new Set();
      if (userIdsWithSearch) {
        userIdsWithSearch.forEach(profile => searchUserIds.add(profile.user_id));
      }
      if (usersWithEmail) {
        usersWithEmail.forEach(user => searchUserIds.add(user.id));
      }

      if (searchUserIds.size > 0) {
        query = query.in('id', Array.from(searchUserIds));
      } else {
        // No users found with search criteria, return empty result
        return res.json({
          success: true,
          data: {
            users: [],
            pagination: {
              page: parseInt(page),
              limit: parseInt(limit),
              total: 0,
              totalPages: 0
            }
          }
        });
      }
    }

    // Apply pagination
    query = query.range(offset, offset + limit - 1);

    const { data: users, error, count } = await query;

    if (error) {
      logError(error, req, 'Error fetching users in getAllUsers');
      
      return res.status(500).json({
        success: false,
        message: 'Error fetching users',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }

    logDatabase('select', 'users', { 
      totalCount: count, 
      returnedCount: users.length,
      filters: { role, department, search }
    });

    res.json({
      success: true,
      data: {
        users: users.map(user => ({
          user: {
            id: user.id,
            email: user.email,
            role: user.role,
            created_at: user.created_at,
            updated_at: user.updated_at
          },
          profile: user.profiles?.[0] || null
        })),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          totalPages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    logError(error, req, 'Get all users error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Update user role (TPO Admin only)
 * PUT /api/users/:id/role
 */
const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    
    logRequest(req, `Update user role request: ${id} to ${role}`, 'info');

    const { data, error } = await supabaseAdmin
      .from('users')
      .update({ role })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        logRequest(req, `User not found for role update: ${id}`, 'warn');
        
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      logDatabase('update', 'users', { userId: id, newRole: role }, error);
      
      return res.status(500).json({
        success: false,
        message: 'Error updating user role'
      });
    }

    logDatabase('update', 'users', { userId: id, oldRole: data.role, newRole: role });

    res.json({
      success: true,
      message: 'User role updated successfully',
      data: {
        id: data.id,
        email: data.email,
        role: data.role,
        updated_at: data.updated_at
      }
    });

  } catch (error) {
    logError(error, req, 'Update user role error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Deactivate user (TPO Admin only)
 * PUT /api/users/:id/deactivate
 */
const deactivateUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    logRequest(req, `Deactivate user request: ${id}`, 'info');

    // Update profile to set is_active to false
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update({ is_active: false })
      .eq('user_id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        logRequest(req, `User profile not found for deactivation: ${id}`, 'warn');
        
        return res.status(404).json({
          success: false,
          message: 'User profile not found'
        });
      }
      
      logDatabase('update', 'profiles', { userId: id, action: 'deactivate' }, error);
      
      return res.status(500).json({
        success: false,
        message: 'Error deactivating user'
      });
    }

    logDatabase('update', 'profiles', { userId: id, action: 'deactivated' });

    res.json({
      success: true,
      message: 'User deactivated successfully',
      data: {
        user_id: data.user_id,
        is_active: data.is_active,
        updated_at: data.updated_at
      }
    });

  } catch (error) {
    logError(error, req, 'Deactivate user error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Reactivate user (TPO Admin only)
 * PUT /api/users/:id/reactivate
 */
const reactivateUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    logRequest(req, `Reactivate user request: ${id}`, 'info');

    // Update profile to set is_active to true
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update({ is_active: true })
      .eq('user_id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        logRequest(req, `User profile not found for reactivation: ${id}`, 'warn');
        
        return res.status(404).json({
          success: false,
          message: 'User profile not found'
        });
      }
      
      logDatabase('update', 'profiles', { userId: id, action: 'reactivate' }, error);
      
      return res.status(500).json({
        success: false,
        message: 'Error reactivating user'
      });
    }

    logDatabase('update', 'profiles', { userId: id, action: 'reactivated' });

    res.json({
      success: true,
      message: 'User reactivated successfully',
      data: {
        user_id: data.user_id,
        is_active: data.is_active,
        updated_at: data.updated_at
      }
    });

  } catch (error) {
    logError(error, req, 'Reactivate user error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  getUserById,
  getAllUsers,
  updateUserRole,
  deactivateUser,
  reactivateUser
}; 