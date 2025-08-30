const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const resumeRoutes = require('./routes/resumes');
const companyRoutes = require('./routes/companies');
const jobRoutes = require('./routes/jobs');
const applicationRoutes = require('./routes/applications');
const dashboardRoutes = require('./routes/dashboard');
const streakAchievementRoutes = require('./routes/streakAchievement');
const calendarRoutes = require('./routes/calendar');
const notificationRoutes = require('./routes/notifications');
const mockTestRoutes = require('./routes/mockTests');

// Import middleware
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { requestLogger, performanceLogger } = require('./middleware/logging');
const { logger } = require('./utils/logger');

// Import Supabase config to validate environment
require('./config/supabase');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.'
  }
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware (must be after body parsing)
app.use(requestLogger);
app.use(performanceLogger);

// Health check endpoint
app.get('/health', (req, res) => {
  logger.info('Health check requested', {
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
  
  res.json({
    success: true,
    message: 'Placement Tracker Backend is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/streak', streakAchievementRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/mock-tests', mockTestRoutes);

// API documentation endpoint
app.get('/api', (req, res) => {
  logger.info('API documentation requested');
  
  res.json({
    success: true,
    message: 'Placement Preparation Tracker API',
    version: '1.0.0',
    phase: 'Phase 4: Job Application Process & Status Tracking',
    endpoints: {
      auth: {
        'POST /api/auth/signup': 'Register new user',
        'POST /api/auth/login': 'User login',
        'POST /api/auth/logout': 'User logout',
        'POST /api/auth/refresh': 'Refresh access token',
        'GET /api/auth/me': 'Get current user (requires auth)'
      },
      users: {
        'GET /api/users/me': 'Get current user profile (requires auth)',
        'PUT /api/users/me': 'Update current user profile (requires auth)',
        'GET /api/users': 'Get all users (TPO Admin only)',
        'GET /api/users/:id': 'Get user by ID (TPO Admin or own data)',
        'PUT /api/users/:id/role': 'Update user role (TPO Admin only)',
        'PUT /api/users/:id/deactivate': 'Deactivate user (TPO Admin only)',
        'PUT /api/users/:id/reactivate': 'Reactivate user (TPO Admin only)'
      },
      resumes: {
        'GET /api/resumes': 'Get all resumes for authenticated user',
        'GET /api/resumes/templates': 'Get available resume templates',
        'GET /api/resumes/:id': 'Get specific resume by ID',
        'POST /api/resumes': 'Create new resume',
        'PUT /api/resumes/:id': 'Update resume',
        'DELETE /api/resumes/:id': 'Delete resume',
        'POST /api/resumes/:id/duplicate': 'Duplicate resume'
      },
      companies: {
        'GET /api/companies/me': 'Get current user company profile (Company only)',
        'POST /api/companies': 'Create company profile (Company only)',
        'PUT /api/companies/me': 'Update company profile (Company only)',
        'GET /api/companies': 'Get all companies (TPO Admin only)',
        'GET /api/companies/:id': 'Get company by ID (TPO Admin only)',
        'PUT /api/companies/:id/verify': 'Update company verification (TPO Admin only)'
      },
      jobs: {
        'GET /api/jobs': 'Get all jobs with filters',
        'GET /api/jobs/stats': 'Get job statistics (TPO Admin only)',
        'GET /api/jobs/:id': 'Get job by ID',
        'POST /api/jobs': 'Create new job posting (Company only)',
        'PUT /api/jobs/:id': 'Update job posting (Company owner only)',
        'PUT /api/jobs/:id/status': 'Update job status (TPO Admin only)',
        'DELETE /api/jobs/:id': 'Delete job posting (Company owner or TPO Admin)'
      },
      applications: {
        'POST /api/applications': 'Apply to a job (Student only)',
        'GET /api/applications': 'Get user applications',
        'GET /api/applications/:id': 'Get application by ID',
        'PUT /api/applications/:id/status': 'Update application status (Company/TPO Admin only)',
        'DELETE /api/applications/:id': 'Withdraw application (Student only)',
        'GET /api/applications/stats': 'Get application statistics (TPO Admin only)'
      }
    },
    authentication: {
      type: 'Bearer Token',
      header: 'Authorization: Bearer <access_token>'
    },
    roles: {
      student: 'Student user with academic profile',
      tpo_admin: 'Training & Placement Officer with admin privileges',
      company: 'Company/Recruiter user'
    }
  });
});

// 404 handler for undefined routes
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  logger.info('🚀 Placement Tracker Backend started successfully', {
    port: PORT,
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  });
  
  console.log(`🚀 Placement Tracker Backend running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`📚 API docs: http://localhost:${PORT}/api`);
  console.log(`\n📋 Phase 4 Features:`);
  console.log(`   ✅ User Authentication (Supabase)`);
  console.log(`   ✅ Role-based Access Control`);
  console.log(`   ✅ Profile Management`);
  console.log(`   ✅ TPO Admin Operations`);
  console.log(`   ✅ Resume Builder & Management`);
  console.log(`   ✅ Job & Internship Posting & Management`);
  console.log(`   ✅ Company Profile Management`);
  console.log(`   ✅ Job Approval Workflow`);
  console.log(`   ✅ Package Tier Calculation`);
  console.log(`   ✅ Job Application Process`);
  console.log(`   ✅ Application Status Tracking`);
  console.log(`   ✅ Placement Status Management`);
  console.log(`   ✅ Application Statistics & Analytics`);
  console.log(`   ✅ Advanced Job Filtering`);
  console.log(`   ✅ Job Statistics & Analytics`);
  console.log(`   ✅ Input Validation & Error Handling`);
  console.log(`   ✅ Security Middleware`);
  console.log(`   ✅ Comprehensive Logging`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', { error: error.message, stack: error.stack });
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection', { reason: reason?.message || reason, promise });
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

module.exports = app; 