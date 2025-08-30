const { supabase } = require('../config/supabase');
const { logAuth, logError, logRequest } = require('../utils/logger');

/**
 * Middleware to verify authentication and extract user data
 */
const authenticateUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      logRequest(req, 'Authentication failed: Missing or invalid Authorization header', 'warn');
      
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    logRequest(req, 'Token verification attempt', 'debug');

    // Verify the JWT token with Supabase
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      logAuth('token_verification_failed', null, 'unknown', false, {
        error: error?.message || 'No user data returned',
        url: req.originalUrl
      });
      
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }

    logAuth('token_verification_success', user.id, user.email, true);

    // Get user data from database with better error handling
    let userData = null;
    try {
      const { data, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .maybeSingle(); // Use maybeSingle instead of single

      if (userError) {
        logError(userError, req, 'Error fetching user data in authenticateUser');
        return res.status(500).json({
          success: false,
          message: 'Error fetching user data'
        });
      }

      if (!data) {
        logRequest(req, `User not found in database: ${user.id}`, 'warn');
        return res.status(404).json({
          success: false,
          message: 'User not found in database'
        });
      }

      userData = data;
    } catch (dbError) {
      logError(dbError, req, 'Database error in authenticateUser');
      return res.status(500).json({
        success: false,
        message: 'Database error'
      });
    }

    // Get profile data separately with better error handling
    let profileData = null;
    try {
      const { data, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(); // Use maybeSingle instead of single

      if (profileError) {
        logError(profileError, req, 'Error fetching profile data in authenticateUser');
        // Don't fail authentication if profile is missing
        profileData = null;
      } else {
        profileData = data;
      }
    } catch (profileDbError) {
      logError(profileDbError, req, 'Profile database error in authenticateUser');
      // Don't fail authentication if profile query fails
      profileData = null;
    }

    // Attach user data to request object
    req.user = {
      id: user.id,
      email: user.email,
      role: userData.role,
      profile: profileData
    };

    logRequest(req, 'User authenticated successfully', 'debug', {
      userId: req.user.id,
      userRole: req.user.role,
      hasProfile: !!profileData
    });

    next();
  } catch (error) {
    logError(error, req, 'Authentication middleware error');
    
    return res.status(500).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};

/**
 * Middleware to check if user has specific role
 */
const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      logRequest(req, 'Role check failed: No user data', 'warn');
      
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      logRequest(req, `Role check failed: User role '${req.user.role}' not in allowed roles [${allowedRoles.join(', ')}]`, 'warn');
      
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions'
      });
    }

    logRequest(req, `Role check passed: User role '${req.user.role}'`, 'debug');
    next();
  };
};

/**
 * Middleware to check if user is TPO Admin
 */
const requireTPOAdmin = requireRole(['tpo_admin']);

/**
 * Middleware to check if user is Company
 */
const requireCompany = requireRole(['company']);

/**
 * Middleware to check if user is Student
 */
const requireStudent = requireRole(['student']);

/**
 * Middleware to check if user can access their own data or is TPO Admin
 */
const requireOwnershipOrAdmin = (req, res, next) => {
  if (!req.user) {
    logRequest(req, 'Ownership check failed: No user data', 'warn');
    
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  const targetUserId = req.params.id || req.params.userId;
  
  // Allow if user is accessing their own data or is TPO Admin
  if (req.user.id === targetUserId || req.user.role === 'tpo_admin') {
    logRequest(req, `Ownership check passed: User ${req.user.id} accessing ${targetUserId}`, 'debug');
    return next();
  }

  logRequest(req, `Ownership check failed: User ${req.user.id} (${req.user.role}) cannot access ${targetUserId}`, 'warn');
  
  return res.status(403).json({
    success: false,
    message: 'Access denied'
  });
};

module.exports = {
  authenticateUser,
  requireRole,
  requireTPOAdmin,
  requireCompany,
  requireStudent,
  requireOwnershipOrAdmin
}; 