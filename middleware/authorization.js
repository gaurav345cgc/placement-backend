const { logRequest } = require('../utils/logger');

/**
 * Middleware to check if user has required role
 * @param {string|string[]} roles - Required role(s)
 */
const requireRole = (roles) => {
  return (req, res, next) => {
    const userRole = req.user?.role;
    
    if (!userRole) {
      logRequest(req, 'No user role found in authorization middleware', 'error');
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const allowedRoles = Array.isArray(roles) ? roles : [roles];
    
    if (!allowedRoles.includes(userRole)) {
      logRequest(req, `Unauthorized access attempt: ${userRole} trying to access ${req.method} ${req.path}`, 'warn');
      
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role(s): ${allowedRoles.join(', ')}`
      });
    }

    logRequest(req, `Authorization successful: ${userRole} accessing ${req.method} ${req.path}`, 'info');
    next();
  };
};

/**
 * Middleware to check if user is a student
 */
const requireStudent = requireRole('student');

/**
 * Middleware to check if user is a company
 */
const requireCompany = requireRole('company');

/**
 * Middleware to check if user is a TPO admin
 */
const requireTPOAdmin = requireRole('tpo_admin');

/**
 * Middleware to check if user is either company or TPO admin
 */
const requireCompanyOrAdmin = requireRole(['company', 'tpo_admin']);

/**
 * Middleware to check if user is either student or TPO admin
 */
const requireStudentOrAdmin = requireRole(['student', 'tpo_admin']);

/**
 * Middleware to check if user is any authenticated user
 */
const requireAuthenticated = (req, res, next) => {
  if (!req.user) {
    logRequest(req, 'No authenticated user found', 'error');
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }
  
  logRequest(req, `Authenticated user access: ${req.user.role} accessing ${req.method} ${req.path}`, 'info');
  next();
};

module.exports = {
  requireRole,
  requireStudent,
  requireCompany,
  requireTPOAdmin,
  requireCompanyOrAdmin,
  requireStudentOrAdmin,
  requireAuthenticated
}; 