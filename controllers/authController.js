const { supabase, supabaseAdmin } = require('../config/supabase');
const { logAuth, logDatabase, logError, logRequest } = require('../utils/logger');

/**
 * User registration
 * POST /api/auth/signup
 */
const signup = async (req, res) => {
  const startTime = Date.now();
  
  try {
    logRequest(req, 'User registration attempt', 'info');
    
    const {
      email,
      password,
      role,
      first_name,
      last_name,
      phone,
      date_of_birth,
      department,
      cgpa,
      current_semester,
      graduation_year,
      backlogs,
      company_name,
      company_website,
      designation,
      tpo_department,
      tpo_designation
    } = req.body;

    // Log registration data (without sensitive info)
    logAuth('registration_attempt', null, email, false, {
      role,
      hasPassword: !!password,
      firstName: first_name,
      lastName: last_name
    });

    // Create user in Supabase Auth with role in metadata
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          role: role || 'student'
        }
      }
    });

    if (authError) {
      logAuth('registration_failed', null, email, false, {
        error: authError.message,
        role
      });
      
      return res.status(400).json({
        success: false,
        message: authError.message
      });
    }

    if (!authData.user) {
      logAuth('registration_failed', null, email, false, {
        error: 'User creation failed',
        role
      });
      
      return res.status(400).json({
        success: false,
        message: 'User creation failed'
      });
    }

    logDatabase('create', 'auth.users', { userId: authData.user.id, email, role });

    // Wait a moment for the trigger to execute
    await new Promise(resolve => setTimeout(resolve, 200));

    // Update user role in users table using admin client (bypasses RLS)
    if (role && role !== 'student') {
      const { error: userUpdateError } = await supabaseAdmin
        .from('users')
        .update({ role })
        .eq('id', authData.user.id);

      if (userUpdateError) {
        logError(userUpdateError, req, 'Error updating user role');
        console.error('Error updating user role:', userUpdateError);
      }
    }

    // Create profile record using admin client (bypasses RLS)
    const profileData = {
      user_id: authData.user.id,
      first_name,
      last_name,
      phone,
      date_of_birth,
      profile_picture_url: null
    };

    // Add role-specific fields
    if (role === 'student') {
      Object.assign(profileData, {
        department,
        cgpa,
        current_semester,
        graduation_year,
        backlogs: backlogs || 0
      });
    } else if (role === 'company') {
      Object.assign(profileData, {
        company_name,
        company_website,
        designation
      });
    } else if (role === 'tpo_admin') {
      Object.assign(profileData, {
        tpo_department,
        tpo_designation
      });
    }

    const { data: profileDataResult, error: profileError } = await supabaseAdmin
      .from('profiles')
      .insert([profileData])
      .select()
      .single();

    if (profileError) {
      logDatabase('create', 'profiles', profileData, profileError);
      
      // If profile creation fails, we should clean up the auth user
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
      
      logAuth('registration_failed', authData.user.id, email, false, {
        error: 'Profile creation failed',
        role
      });
      
      return res.status(500).json({
        success: false,
        message: 'Error creating user profile'
      });
    }

    logDatabase('create', 'profiles', { profileId: profileDataResult.id, userId: authData.user.id });

    const responseTime = Date.now() - startTime;
    
    // Log successful registration
    logAuth('registration_success', authData.user.id, email, true, {
      role,
      responseTime: `${responseTime}ms`
    });

    // Return success response
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: authData.user.id,
          email: authData.user.email,
          role: role || 'student'
        },
        profile: profileDataResult
      }
    });

  } catch (error) {
    const responseTime = Date.now() - startTime;
    logError(error, req, 'Signup error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * User login
 * POST /api/auth/login
 */
const login = async (req, res) => {
  const startTime = Date.now();
  
  try {
    const { email, password } = req.body;

    logRequest(req, 'User login attempt', 'info');
    logAuth('login_attempt', null, email, false);

    // Authenticate with Supabase
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (authError) {
      logAuth('login_failed', null, email, false, {
        error: authError.message
      });
      
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    if (!authData.user) {
      logAuth('login_failed', null, email, false, {
        error: 'Authentication failed'
      });
      
      return res.status(401).json({
        success: false,
        message: 'Authentication failed'
      });
    }

    // Get user profile from database
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select(`
        *,
        profiles (*)
      `)
      .eq('id', authData.user.id)
      .single();

    if (profileError) {
      logError(profileError, req, 'Error fetching user profile during login');
      
      return res.status(500).json({
        success: false,
        message: 'Error fetching user profile'
      });
    }

    const responseTime = Date.now() - startTime;
    
    // Log successful login
    logAuth('login_success', authData.user.id, email, true, {
      role: userProfile.role,
      responseTime: `${responseTime}ms`
    });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: authData.user.id,
          email: authData.user.email,
          role: userProfile.role
        },
        profile: userProfile.profiles?.[0] || null,
        session: {
          access_token: authData.session.access_token,
          refresh_token: authData.session.refresh_token,
          expires_at: authData.session.expires_at
        }
      }
    });

  } catch (error) {
    const responseTime = Date.now() - startTime;
    logError(error, req, 'Login error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * User logout
 * POST /api/auth/logout
 */
const logout = async (req, res) => {
  try {
    logRequest(req, 'User logout attempt', 'info');
    
    const userId = req.user?.id || 'unknown';
    const email = req.user?.email || 'unknown';
    
    logAuth('logout_attempt', userId, email, false);

    const { error } = await supabase.auth.signOut();

    if (error) {
      logError(error, req, 'Logout error');
      
      return res.status(500).json({
        success: false,
        message: 'Logout failed'
      });
    }

    logAuth('logout_success', userId, email, true);

    res.json({
      success: true,
      message: 'Logout successful'
    });

  } catch (error) {
    logError(error, req, 'Logout error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Refresh token
 * POST /api/auth/refresh
 */
const refreshToken = async (req, res) => {
  try {
    const { refresh_token } = req.body;

    logRequest(req, 'Token refresh attempt', 'info');

    if (!refresh_token) {
      logAuth('token_refresh_failed', null, 'unknown', false, {
        error: 'Refresh token required'
      });
      
      return res.status(400).json({
        success: false,
        message: 'Refresh token required'
      });
    }

    const { data, error } = await supabase.auth.refreshSession({
      refresh_token
    });

    if (error) {
      logAuth('token_refresh_failed', null, 'unknown', false, {
        error: error.message
      });
      
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token'
      });
    }

    logAuth('token_refresh_success', null, 'unknown', true);

    res.json({
      success: true,
      message: 'Token refreshed successfully',
      data: {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        expires_at: data.session.expires_at
      }
    });

  } catch (error) {
    logError(error, req, 'Token refresh error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get current user
 * GET /api/auth/me
 */
const getCurrentUser = async (req, res) => {
  try {
    logRequest(req, 'Get current user request', 'info');
    
    // User data is already attached by auth middleware
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.user.id)
      .maybeSingle();

    if (userError) {
      logError(userError, req, 'Error fetching user data in getCurrentUser');
      return res.status(500).json({
        success: false,
        message: 'Error fetching user data'
      });
    }

    if (!userData) {
      logRequest(req, `User not found in database: ${req.user.id}`, 'warn');
      return res.status(404).json({
        success: false,
        message: 'User not found in database'
      });
    }

    // Get profile data separately
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    logDatabase('select', 'users', { userId: req.user.id });

    res.json({
      success: true,
      data: {
        user: {
          id: req.user.id,
          email: req.user.email,
          role: userData.role
        },
        profile: profileError ? null : profileData
      }
    });

  } catch (error) {
    logError(error, req, 'Get current user error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  signup,
  login,
  logout,
  refreshToken,
  getCurrentUser
}; 