const { supabaseAdmin } = require('../config/supabase');
const { logger } = require('../utils/logger');

/**
 * Notifications Controller
 * Handles all notification-related operations including creation, delivery, and management
 */

// =====================================================
// NOTIFICATIONS
// =====================================================

/**
 * Get all notifications for a user with optional filters
 */
const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      notification_type, 
      is_read, 
      priority,
      limit = 20, 
      offset = 0,
      unread_only = false 
    } = req.query;

    let query = supabaseAdmin
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    // Apply filters
    if (notification_type) {
      query = query.eq('notification_type', notification_type);
    }
    if (is_read !== undefined) {
      query = query.eq('is_read', is_read === 'true');
    }
    if (priority) {
      query = query.eq('priority', priority);
    }
    if (unread_only === 'true') {
      query = query.eq('is_read', false);
    }

    // Apply pagination
    query = query.range(offset, offset + limit - 1);

    const { data: notifications, error, count } = await query;

    if (error) {
      logger.error('Error fetching notifications:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch notifications',
        error: error.message
      });
    }

    logger.info('Notifications fetched successfully', {
      userId,
      count: notifications?.length || 0,
      filters: { notification_type, is_read, priority, unread_only }
    });

    res.json({
      success: true,
      data: {
        notifications: notifications || [],
        total: count || 0,
        pagination: {
          limit: parseInt(limit),
          offset: parseInt(offset),
          has_more: notifications?.length === parseInt(limit)
        }
      }
    });

  } catch (error) {
    logger.error('Error in getNotifications:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get unread notification count
 */
const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data: count, error } = await supabaseAdmin
      .rpc('get_unread_notification_count', { p_user_id: userId });

    if (error) {
      logger.error('Error fetching unread count:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch unread count',
        error: error.message
      });
    }

    logger.info('Unread notification count fetched successfully', {
      userId,
      count
    });

    res.json({
      success: true,
      data: {
        unread_count: count || 0
      }
    });

  } catch (error) {
    logger.error('Error in getUnreadCount:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Mark notifications as read
 */
const markNotificationsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    const { notification_ids, mark_all = false } = req.body;

    let updatedCount;
    let error;

    if (mark_all) {
      // Mark all unread notifications as read
      const result = await supabaseAdmin
        .rpc('mark_notifications_read', { 
          p_user_id: userId, 
          p_notification_ids: null 
        });
      
      if (result.error) {
        error = result.error;
      } else {
        updatedCount = result.data;
      }
    } else if (notification_ids && Array.isArray(notification_ids)) {
      // Mark specific notifications as read
      const result = await supabaseAdmin
        .rpc('mark_notifications_read', { 
          p_user_id: userId, 
          p_notification_ids: notification_ids 
        });
      
      if (result.error) {
        error = result.error;
      } else {
        updatedCount = result.data;
      }
    } else {
      return res.status(400).json({
        success: false,
        message: 'Either mark_all must be true or notification_ids array must be provided'
      });
    }

    if (error) {
      logger.error('Error marking notifications as read:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to mark notifications as read',
        error: error.message
      });
    }

    logger.info('Notifications marked as read successfully', {
      userId,
      updatedCount,
      markAll: mark_all
    });

    res.json({
      success: true,
      message: `${updatedCount} notification(s) marked as read`,
      data: {
        updated_count: updatedCount
      }
    });

  } catch (error) {
    logger.error('Error in markNotificationsRead:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Create a custom notification
 */
const createNotification = async (req, res) => {
  try {
    const userId = req.user.id;
    const notificationData = {
      ...req.body,
      user_id: userId
    };

    // Validate required fields
    if (!notificationData.title || !notificationData.message || !notificationData.notification_type) {
      return res.status(400).json({
        success: false,
        message: 'Title, message, and notification_type are required'
      });
    }

    // Set default values
    notificationData.is_read = false;
    notificationData.is_sent = false;
    notificationData.created_at = new Date().toISOString();
    notificationData.updated_at = new Date().toISOString();

    const { data: notification, error } = await supabaseAdmin
      .from('notifications')
      .insert([notificationData])
      .select()
      .single();

    if (error) {
      logger.error('Error creating notification:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to create notification',
        error: error.message
      });
    }

    logger.info('Notification created successfully', {
      userId,
      notificationId: notification.id,
      notificationType: notification.notification_type
    });

    res.status(201).json({
      success: true,
      message: 'Notification created successfully',
      data: notification
    });

  } catch (error) {
    logger.error('Error in createNotification:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Create notification from template
 */
const createNotificationFromTemplate = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      template_name, 
      variables, 
      scheduled_for, 
      priority = 'normal' 
    } = req.body;

    // Validate required fields
    if (!template_name || !variables) {
      return res.status(400).json({
        success: false,
        message: 'Template name and variables are required'
      });
    }

    const { data: notificationId, error } = await supabaseAdmin
      .rpc('create_notification_from_template', {
        p_user_id: userId,
        p_template_name: template_name,
        p_variables: JSON.stringify(variables),
        p_scheduled_for: scheduled_for || null,
        p_priority: priority
      });

    if (error) {
      logger.error('Error creating notification from template:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to create notification from template',
        error: error.message
      });
    }

    logger.info('Notification created from template successfully', {
      userId,
      notificationId,
      templateName: template_name
    });

    res.status(201).json({
      success: true,
      message: 'Notification created from template successfully',
      data: {
        notification_id: notificationId
      }
    });

  } catch (error) {
    logger.error('Error in createNotificationFromTemplate:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Delete a notification
 */
const deleteNotification = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const { data: notification, error } = await supabaseAdmin
      .from('notifications')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      logger.error('Error deleting notification:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to delete notification',
        error: error.message
      });
    }

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    logger.info('Notification deleted successfully', {
      userId,
      notificationId: id
    });

    res.json({
      success: true,
      message: 'Notification deleted successfully',
      data: notification
    });

  } catch (error) {
    logger.error('Error in deleteNotification:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get notification by ID
 */
const getNotificationById = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const { data: notification, error } = await supabaseAdmin
      .from('notifications')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (error) {
      logger.error('Error fetching notification:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch notification',
        error: error.message
      });
    }

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    logger.info('Notification fetched successfully', {
      userId,
      notificationId: id
    });

    res.json({
      success: true,
      data: notification
    });

  } catch (error) {
    logger.error('Error in getNotificationById:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// =====================================================
// NOTIFICATION PREFERENCES
// =====================================================

/**
 * Get user notification preferences
 */
const getNotificationPreferences = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data: preferences, error } = await supabaseAdmin
      .from('user_notification_preferences')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      logger.error('Error fetching notification preferences:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch notification preferences',
        error: error.message
      });
    }

    // If no preferences exist, create default ones
    if (!preferences) {
      const defaultPreferences = {
        user_id: userId,
        email_notifications: true,
        push_notifications: true,
        in_app_notifications: true,
        sms_notifications: false,
        // Calendar reminders
        calendar_reminder_email: true,
        calendar_reminder_push: true,
        calendar_reminder_sms: false,
        default_reminder_minutes: 60,
        // Application updates
        application_update_email: true,
        application_update_push: true,
        application_update_sms: false,
        // Interview notifications
        interview_email: true,
        interview_push: true,
        interview_sms: true,
        // Test reminders
        test_reminder_email: true,
        test_reminder_push: true,
        test_reminder_sms: false,
        // Goal reminders
        goal_reminder_email: true,
        goal_reminder_push: true,
        goal_reminder_sms: false,
        // Badge notifications
        badge_notification_email: true,
        badge_notification_push: true,
        badge_notification_sms: false,
        // System alerts
        system_alert_email: true,
        system_alert_push: true,
        system_alert_sms: false,
        // Quiet hours
        quiet_hours_enabled: false,
        quiet_hours_start: '22:00',
        quiet_hours_end: '08:00',
        quiet_hours_timezone: 'UTC',
        // Frequency settings
        digest_frequency: 'daily',
        max_notifications_per_day: 50
      };

      const { data: newPreferences, error: createError } = await supabaseAdmin
        .from('user_notification_preferences')
        .insert([defaultPreferences])
        .select()
        .single();

      if (createError) {
        logger.error('Error creating default notification preferences:', createError);
        return res.status(500).json({
          success: false,
          message: 'Failed to create notification preferences',
          error: createError.message
        });
      }

      logger.info('Default notification preferences created successfully', {
        userId
      });

      res.json({
        success: true,
        data: newPreferences
      });
    } else {
      logger.info('Notification preferences fetched successfully', {
        userId
      });

      res.json({
        success: true,
        data: preferences
      });
    }

  } catch (error) {
    logger.error('Error in getNotificationPreferences:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Update user notification preferences
 */
const updateNotificationPreferences = async (req, res) => {
  try {
    const userId = req.user.id;
    const updateData = {
      ...req.body,
      updated_at: new Date().toISOString()
    };

    // Remove user_id from update data to prevent unauthorized updates
    delete updateData.user_id;

    const { data: preferences, error } = await supabaseAdmin
      .from('user_notification_preferences')
      .update(updateData)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      logger.error('Error updating notification preferences:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to update notification preferences',
        error: error.message
      });
    }

    if (!preferences) {
      return res.status(404).json({
        success: false,
        message: 'Notification preferences not found'
      });
    }

    logger.info('Notification preferences updated successfully', {
      userId
    });

    res.json({
      success: true,
      message: 'Notification preferences updated successfully',
      data: preferences
    });

  } catch (error) {
    logger.error('Error in updateNotificationPreferences:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// =====================================================
// NOTIFICATION TEMPLATES
// =====================================================

/**
 * Get all notification templates
 */
const getNotificationTemplates = async (req, res) => {
  try {
    const { data: templates, error } = await supabaseAdmin
      .from('notification_templates')
      .select('*')
      .eq('is_active', true)
      .order('template_name', { ascending: true });

    if (error) {
      logger.error('Error fetching notification templates:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch notification templates',
        error: error.message
      });
    }

    logger.info('Notification templates fetched successfully', {
      count: templates?.length || 0
    });

    res.json({
      success: true,
      data: {
        templates: templates || [],
        total: templates?.length || 0
      }
    });

  } catch (error) {
    logger.error('Error in getNotificationTemplates:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get notification template by name
 */
const getNotificationTemplateByName = async (req, res) => {
  try {
    const { template_name } = req.params;

    const { data: template, error } = await supabaseAdmin
      .from('notification_templates')
      .select('*')
      .eq('template_name', template_name)
      .eq('is_active', true)
      .single();

    if (error) {
      logger.error('Error fetching notification template:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch notification template',
        error: error.message
      });
    }

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Notification template not found'
      });
    }

    logger.info('Notification template fetched successfully', {
      templateName: template_name
    });

    res.json({
      success: true,
      data: template
    });

  } catch (error) {
    logger.error('Error in getNotificationTemplateByName:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  // Notifications
  getNotifications,
  getUnreadCount,
  markNotificationsRead,
  createNotification,
  createNotificationFromTemplate,
  deleteNotification,
  getNotificationById,
  
  // Notification Preferences
  getNotificationPreferences,
  updateNotificationPreferences,
  
  // Notification Templates
  getNotificationTemplates,
  getNotificationTemplateByName
}; 