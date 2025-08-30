const express = require('express');
const router = express.Router();

// Import controllers
const {
  getNotifications,
  getUnreadCount,
  markNotificationsRead,
  createNotification,
  createNotificationFromTemplate,
  deleteNotification,
  getNotificationById,
  getNotificationPreferences,
  updateNotificationPreferences,
  getNotificationTemplates,
  getNotificationTemplateByName
} = require('../controllers/notificationController');

// Import middleware
const { authenticateUser } = require('../middleware/auth');
const { requireAuthenticated } = require('../middleware/authorization');
const { validateBody, validateParams } = require('../middleware/validation');

// Import validation schemas
const Joi = require('joi');

// Validation schemas
const notificationSchema = Joi.object({
  notification_type: Joi.string().valid(
    'calendar_reminder',
    'application_update',
    'interview_invitation',
    'test_reminder',
    'goal_reminder',
    'badge_earned',
    'system_alert',
    'custom_notification'
  ).required(),
  title: Joi.string().max(255).required(),
  message: Joi.string().required(),
  data: Joi.object().default({}),
  priority: Joi.string().valid('low', 'normal', 'high', 'urgent').default('normal'),
  scheduled_for: Joi.date().iso().optional(),
  expires_at: Joi.date().iso().optional(),
  action_url: Joi.string().uri().optional(),
  action_text: Joi.string().max(100).optional()
});

const notificationTemplateSchema = Joi.object({
  template_name: Joi.string().required(),
  variables: Joi.object().required(),
  scheduled_for: Joi.date().iso().optional(),
  priority: Joi.string().valid('low', 'normal', 'high', 'urgent').default('normal')
});

const markReadSchema = Joi.object({
  notification_ids: Joi.array().items(Joi.string().uuid()).optional(),
  mark_all: Joi.boolean().default(false)
}).or('notification_ids', 'mark_all');

const notificationPreferencesSchema = Joi.object({
  email_notifications: Joi.boolean().optional(),
  push_notifications: Joi.boolean().optional(),
  in_app_notifications: Joi.boolean().optional(),
  sms_notifications: Joi.boolean().optional(),
  
  // Calendar reminders
  calendar_reminder_email: Joi.boolean().optional(),
  calendar_reminder_push: Joi.boolean().optional(),
  calendar_reminder_sms: Joi.boolean().optional(),
  default_reminder_minutes: Joi.number().integer().min(0).max(10080).optional(),
  
  // Application updates
  application_update_email: Joi.boolean().optional(),
  application_update_push: Joi.boolean().optional(),
  application_update_sms: Joi.boolean().optional(),
  
  // Interview notifications
  interview_email: Joi.boolean().optional(),
  interview_push: Joi.boolean().optional(),
  interview_sms: Joi.boolean().optional(),
  
  // Test reminders
  test_reminder_email: Joi.boolean().optional(),
  test_reminder_push: Joi.boolean().optional(),
  test_reminder_sms: Joi.boolean().optional(),
  
  // Goal reminders
  goal_reminder_email: Joi.boolean().optional(),
  goal_reminder_push: Joi.boolean().optional(),
  goal_reminder_sms: Joi.boolean().optional(),
  
  // Badge notifications
  badge_notification_email: Joi.boolean().optional(),
  badge_notification_push: Joi.boolean().optional(),
  badge_notification_sms: Joi.boolean().optional(),
  
  // System alerts
  system_alert_email: Joi.boolean().optional(),
  system_alert_push: Joi.boolean().optional(),
  system_alert_sms: Joi.boolean().optional(),
  
  // Quiet hours
  quiet_hours_enabled: Joi.boolean().optional(),
  quiet_hours_start: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
  quiet_hours_end: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
  quiet_hours_timezone: Joi.string().optional(),
  
  // Frequency settings
  digest_frequency: Joi.string().valid('immediate', 'hourly', 'daily', 'weekly').optional(),
  max_notifications_per_day: Joi.number().integer().min(1).max(1000).optional()
});

const idSchema = Joi.object({
  id: Joi.string().uuid().required()
});

const templateNameSchema = Joi.object({
  template_name: Joi.string().required()
});

// =====================================================
// NOTIFICATIONS ROUTES
// =====================================================

/**
 * @route   GET /api/notifications
 * @desc    Get all notifications for authenticated user
 * @access  Private (All authenticated users)
 */
router.get('/', 
  authenticateUser, 
  requireAuthenticated, 
  getNotifications
);

/**
 * @route   GET /api/notifications/unread-count
 * @desc    Get unread notification count
 * @access  Private (All authenticated users)
 */
router.get('/unread-count', 
  authenticateUser, 
  requireAuthenticated, 
  getUnreadCount
);

/**
 * @route   GET /api/notifications/:id
 * @desc    Get notification by ID
 * @access  Private (All authenticated users)
 */
router.get('/:id', 
  authenticateUser, 
  requireAuthenticated, 
  validateParams(idSchema),
  getNotificationById
);

/**
 * @route   POST /api/notifications
 * @desc    Create a custom notification
 * @access  Private (All authenticated users)
 */
router.post('/', 
  authenticateUser, 
  requireAuthenticated, 
  validateBody(notificationSchema),
  createNotification
);

/**
 * @route   POST /api/notifications/template
 * @desc    Create notification from template
 * @access  Private (All authenticated users)
 */
router.post('/template', 
  authenticateUser, 
  requireAuthenticated, 
  validateBody(notificationTemplateSchema),
  createNotificationFromTemplate
);

/**
 * @route   PUT /api/notifications/mark-read
 * @desc    Mark notifications as read
 * @access  Private (All authenticated users)
 */
router.put('/mark-read', 
  authenticateUser, 
  requireAuthenticated, 
  validateBody(markReadSchema),
  markNotificationsRead
);

/**
 * @route   DELETE /api/notifications/:id
 * @desc    Delete a notification
 * @access  Private (All authenticated users)
 */
router.delete('/:id', 
  authenticateUser, 
  requireAuthenticated, 
  validateParams(idSchema),
  deleteNotification
);

// =====================================================
// NOTIFICATION PREFERENCES ROUTES
// =====================================================

/**
 * @route   GET /api/notifications/preferences
 * @desc    Get user notification preferences
 * @access  Private (All authenticated users)
 */
router.get('/preferences', 
  authenticateUser, 
  requireAuthenticated, 
  getNotificationPreferences
);

/**
 * @route   PUT /api/notifications/preferences
 * @desc    Update user notification preferences
 * @access  Private (All authenticated users)
 */
router.put('/preferences', 
  authenticateUser, 
  requireAuthenticated, 
  validateBody(notificationPreferencesSchema),
  updateNotificationPreferences
);

// =====================================================
// NOTIFICATION TEMPLATES ROUTES
// =====================================================

/**
 * @route   GET /api/notifications/templates
 * @desc    Get all notification templates
 * @access  Private (All authenticated users)
 */
router.get('/templates', 
  authenticateUser, 
  requireAuthenticated, 
  getNotificationTemplates
);

/**
 * @route   GET /api/notifications/templates/:template_name
 * @desc    Get notification template by name
 * @access  Private (All authenticated users)
 */
router.get('/templates/:template_name', 
  authenticateUser, 
  requireAuthenticated, 
  validateParams(templateNameSchema),
  getNotificationTemplateByName
);

module.exports = router; 