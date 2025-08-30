const express = require('express');
const router = express.Router();

// Import controllers
const {
  getCalendarEvents,
  getTodaysEvents,
  getUpcomingEvents,
  createCalendarEvent,
  updateCalendarEvent,
  deleteCalendarEvent,
  getCalendarEventById,
  getCalendarStats,
  bulkCreateEvents
} = require('../controllers/calendarController');

// Import middleware
const { authenticateUser } = require('../middleware/auth');
const { requireAuthenticated } = require('../middleware/authorization');
const { validateBody, validateParams } = require('../middleware/validation');

// Import validation schemas
const Joi = require('joi');

// Validation schemas
const calendarEventSchema = Joi.object({
  event_type: Joi.string().valid(
    'application_deadline',
    'interview_scheduled', 
    'test_date',
    'exam_schedule',
    'reminder',
    'goal_deadline',
    'custom_event'
  ).required(),
  title: Joi.string().max(255).required(),
  description: Joi.string().optional(),
  start_date: Joi.date().iso().required(),
  end_date: Joi.date().iso().greater(Joi.ref('start_date')).optional(),
  all_day: Joi.boolean().default(false),
  location: Joi.string().max(255).optional(),
  company_name: Joi.string().max(255).optional(),
  job_title: Joi.string().max(255).optional(),
  application_id: Joi.string().uuid().optional(),
  interview_type: Joi.string().valid(
    'phone',
    'video',
    'onsite',
    'technical',
    'hr',
    'final'
  ).optional(),
  test_name: Joi.string().max(255).optional(),
  exam_type: Joi.string().max(100).optional(),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent').default('medium'),
  color: Joi.string().pattern(/^#[0-9A-F]{6}$/i).default('#3B82F6'),
  is_recurring: Joi.boolean().default(false),
  recurrence_rule: Joi.string().optional(),
  reminder_minutes: Joi.number().integer().min(0).max(10080).default(60) // Max 1 week
});

const updateCalendarEventSchema = Joi.object({
  event_type: Joi.string().valid(
    'application_deadline',
    'interview_scheduled', 
    'test_date',
    'exam_schedule',
    'reminder',
    'goal_deadline',
    'custom_event'
  ).optional(),
  title: Joi.string().max(255).optional(),
  description: Joi.string().optional(),
  start_date: Joi.date().iso().optional(),
  end_date: Joi.date().iso().greater(Joi.ref('start_date')).optional(),
  all_day: Joi.boolean().optional(),
  location: Joi.string().max(255).optional(),
  company_name: Joi.string().max(255).optional(),
  job_title: Joi.string().max(255).optional(),
  application_id: Joi.string().uuid().optional(),
  interview_type: Joi.string().valid(
    'phone',
    'video',
    'onsite',
    'technical',
    'hr',
    'final'
  ).optional(),
  test_name: Joi.string().max(255).optional(),
  exam_type: Joi.string().max(100).optional(),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent').optional(),
  color: Joi.string().pattern(/^#[0-9A-F]{6}$/i).optional(),
  is_recurring: Joi.boolean().optional(),
  recurrence_rule: Joi.string().optional(),
  reminder_minutes: Joi.number().integer().min(0).max(10080).optional(),
  is_active: Joi.boolean().optional()
});

const bulkCreateEventsSchema = Joi.object({
  events: Joi.array().items(calendarEventSchema).min(1).max(100).required()
});

const idSchema = Joi.object({
  id: Joi.string().uuid().required()
});

/**
 * @route   GET /api/calendar/events
 * @desc    Get all calendar events for authenticated user
 * @access  Private (All authenticated users)
 */
router.get('/events', 
  authenticateUser, 
  requireAuthenticated, 
  getCalendarEvents
);

/**
 * @route   GET /api/calendar/events/today
 * @desc    Get today's calendar events
 * @access  Private (All authenticated users)
 */
router.get('/events/today', 
  authenticateUser, 
  requireAuthenticated, 
  getTodaysEvents
);

/**
 * @route   GET /api/calendar/events/upcoming
 * @desc    Get upcoming calendar events
 * @access  Private (All authenticated users)
 */
router.get('/events/upcoming', 
  authenticateUser, 
  requireAuthenticated, 
  getUpcomingEvents
);

/**
 * @route   GET /api/calendar/events/:id
 * @desc    Get calendar event by ID
 * @access  Private (All authenticated users)
 */
router.get('/events/:id', 
  authenticateUser, 
  requireAuthenticated, 
  validateParams(idSchema),
  getCalendarEventById
);

/**
 * @route   POST /api/calendar/events
 * @desc    Create a new calendar event
 * @access  Private (All authenticated users)
 */
router.post('/events', 
  authenticateUser, 
  requireAuthenticated, 
  validateBody(calendarEventSchema),
  createCalendarEvent
);

/**
 * @route   PUT /api/calendar/events/:id
 * @desc    Update a calendar event
 * @access  Private (All authenticated users)
 */
router.put('/events/:id', 
  authenticateUser, 
  requireAuthenticated, 
  validateParams(idSchema),
  validateBody(updateCalendarEventSchema),
  updateCalendarEvent
);

/**
 * @route   DELETE /api/calendar/events/:id
 * @desc    Delete a calendar event
 * @access  Private (All authenticated users)
 */
router.delete('/events/:id', 
  authenticateUser, 
  requireAuthenticated, 
  validateParams(idSchema),
  deleteCalendarEvent
);

/**
 * @route   POST /api/calendar/events/bulk
 * @desc    Bulk create calendar events
 * @access  Private (All authenticated users)
 */
router.post('/events/bulk', 
  authenticateUser, 
  requireAuthenticated, 
  validateBody(bulkCreateEventsSchema),
  bulkCreateEvents
);

/**
 * @route   GET /api/calendar/stats
 * @desc    Get calendar statistics
 * @access  Private (All authenticated users)
 */
router.get('/stats', 
  authenticateUser, 
  requireAuthenticated, 
  getCalendarStats
);

module.exports = router; 