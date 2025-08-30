const { supabaseAdmin } = require('../config/supabase');
const { logger } = require('../utils/logger');

/**
 * Calendar Events Controller
 * Handles all calendar-related operations including events, reminders, and scheduling
 */

// =====================================================
// CALENDAR EVENTS
// =====================================================

/**
 * Get all calendar events for a user with optional filters
 */
const getCalendarEvents = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      start_date, 
      end_date, 
      event_type, 
      limit = 50, 
      offset = 0,
      upcoming_only = false 
    } = req.query;

    let query = supabaseAdmin
      .from('calendar_events')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .order('start_date', { ascending: true });

    // Apply date filters
    if (start_date) {
      query = query.gte('start_date', start_date);
    }
    if (end_date) {
      query = query.lte('start_date', end_date);
    }
    if (upcoming_only === 'true') {
      query = query.gte('start_date', new Date().toISOString());
    }

    // Apply event type filter
    if (event_type) {
      query = query.eq('event_type', event_type);
    }

    // Apply pagination
    query = query.range(offset, offset + limit - 1);

    const { data: events, error, count } = await query;

    if (error) {
      logger.error('Error fetching calendar events:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch calendar events',
        error: error.message
      });
    }

    logger.info('Calendar events fetched successfully', {
      userId,
      count: events?.length || 0,
      filters: { start_date, end_date, event_type, upcoming_only }
    });

    res.json({
      success: true,
      data: {
        events: events || [],
        total: count || 0,
        pagination: {
          limit: parseInt(limit),
          offset: parseInt(offset),
          has_more: events?.length === parseInt(limit)
        }
      }
    });

  } catch (error) {
    logger.error('Error in getCalendarEvents:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get today's calendar events
 */
const getTodaysEvents = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);

    const { data: events, error } = await supabaseAdmin
      .from('calendar_events')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .gte('start_date', startOfDay.toISOString())
      .lte('start_date', endOfDay.toISOString())
      .order('start_date', { ascending: true });

    if (error) {
      logger.error('Error fetching today\'s events:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch today\'s events',
        error: error.message
      });
    }

    logger.info('Today\'s events fetched successfully', {
      userId,
      count: events?.length || 0
    });

    res.json({
      success: true,
      data: {
        events: events || [],
        total: events?.length || 0,
        date: today.toISOString().split('T')[0]
      }
    });

  } catch (error) {
    logger.error('Error in getTodaysEvents:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get upcoming calendar events (next 7 days)
 */
const getUpcomingEvents = async (req, res) => {
  try {
    const userId = req.user.id;
    const { days = 7 } = req.query;
    
    const now = new Date();
    const endDate = new Date();
    endDate.setDate(now.getDate() + parseInt(days));

    const { data: events, error } = await supabaseAdmin
      .from('calendar_events')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .gte('start_date', now.toISOString())
      .lte('start_date', endDate.toISOString())
      .order('start_date', { ascending: true });

    if (error) {
      logger.error('Error fetching upcoming events:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch upcoming events',
        error: error.message
      });
    }

    // Add hours until start for each event
    const eventsWithCountdown = events?.map(event => ({
      ...event,
      hours_until_start: Math.round((new Date(event.start_date) - now) / (1000 * 60 * 60))
    })) || [];

    logger.info('Upcoming events fetched successfully', {
      userId,
      count: eventsWithCountdown.length,
      days: parseInt(days)
    });

    res.json({
      success: true,
      data: {
        events: eventsWithCountdown,
        total: eventsWithCountdown.length,
        days: parseInt(days)
      }
    });

  } catch (error) {
    logger.error('Error in getUpcomingEvents:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Create a new calendar event
 */
const createCalendarEvent = async (req, res) => {
  try {
    const userId = req.user.id;
    const eventData = {
      ...req.body,
      user_id: userId
    };

    // Validate required fields
    if (!eventData.title || !eventData.start_date || !eventData.event_type) {
      return res.status(400).json({
        success: false,
        message: 'Title, start_date, and event_type are required'
      });
    }

    // Set default values
    eventData.is_active = true;
    eventData.created_at = new Date().toISOString();
    eventData.updated_at = new Date().toISOString();

    const { data: event, error } = await supabaseAdmin
      .from('calendar_events')
      .insert([eventData])
      .select()
      .single();

    if (error) {
      logger.error('Error creating calendar event:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to create calendar event',
        error: error.message
      });
    }

    // Create reminder notification if reminder_minutes is set
    if (event.reminder_minutes && event.reminder_minutes > 0) {
      const reminderTime = new Date(event.start_date);
      reminderTime.setMinutes(reminderTime.getMinutes() - event.reminder_minutes);
      
      if (reminderTime > new Date()) {
        await supabaseAdmin.rpc('create_notification_from_template', {
          p_user_id: userId,
          p_template_name: 'calendar_reminder',
          p_variables: JSON.stringify({
            event_title: event.title,
            reminder_minutes: event.reminder_minutes
          }),
          p_scheduled_for: reminderTime.toISOString(),
          p_priority: event.priority || 'normal'
        });
      }
    }

    logger.info('Calendar event created successfully', {
      userId,
      eventId: event.id,
      eventType: event.event_type
    });

    res.status(201).json({
      success: true,
      message: 'Calendar event created successfully',
      data: event
    });

  } catch (error) {
    logger.error('Error in createCalendarEvent:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Update a calendar event
 */
const updateCalendarEvent = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const updateData = {
      ...req.body,
      updated_at: new Date().toISOString()
    };

    // Remove user_id from update data to prevent unauthorized updates
    delete updateData.user_id;

    const { data: event, error } = await supabaseAdmin
      .from('calendar_events')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      logger.error('Error updating calendar event:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to update calendar event',
        error: error.message
      });
    }

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Calendar event not found'
      });
    }

    logger.info('Calendar event updated successfully', {
      userId,
      eventId: id
    });

    res.json({
      success: true,
      message: 'Calendar event updated successfully',
      data: event
    });

  } catch (error) {
    logger.error('Error in updateCalendarEvent:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Delete a calendar event
 */
const deleteCalendarEvent = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const { data: event, error } = await supabaseAdmin
      .from('calendar_events')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      logger.error('Error deleting calendar event:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to delete calendar event',
        error: error.message
      });
    }

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Calendar event not found'
      });
    }

    logger.info('Calendar event deleted successfully', {
      userId,
      eventId: id
    });

    res.json({
      success: true,
      message: 'Calendar event deleted successfully',
      data: event
    });

  } catch (error) {
    logger.error('Error in deleteCalendarEvent:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get calendar event by ID
 */
const getCalendarEventById = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const { data: event, error } = await supabaseAdmin
      .from('calendar_events')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (error) {
      logger.error('Error fetching calendar event:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch calendar event',
        error: error.message
      });
    }

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Calendar event not found'
      });
    }

    logger.info('Calendar event fetched successfully', {
      userId,
      eventId: id
    });

    res.json({
      success: true,
      data: event
    });

  } catch (error) {
    logger.error('Error in getCalendarEventById:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get calendar statistics
 */
const getCalendarStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const { start_date, end_date } = req.query;

    let dateFilter = '';
    if (start_date && end_date) {
      dateFilter = `AND start_date >= '${start_date}' AND start_date <= '${end_date}'`;
    }

    // Get event counts by type
    const { data: eventCounts, error: countError } = await supabaseAdmin
      .rpc('get_calendar_event_stats', {
        p_user_id: userId,
        p_date_filter: dateFilter
      });

    if (countError) {
      logger.error('Error fetching calendar stats:', countError);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch calendar statistics',
        error: countError.message
      });
    }

    // Get upcoming events count
    const { count: upcomingCount, error: upcomingError } = await supabaseAdmin
      .from('calendar_events')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_active', true)
      .gte('start_date', new Date().toISOString());

    if (upcomingError) {
      logger.error('Error fetching upcoming count:', upcomingError);
    }

    // Get today's events count
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);

    const { count: todayCount, error: todayError } = await supabaseAdmin
      .from('calendar_events')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_active', true)
      .gte('start_date', startOfDay.toISOString())
      .lte('start_date', endOfDay.toISOString());

    if (todayError) {
      logger.error('Error fetching today count:', todayError);
    }

    const stats = {
      event_counts: eventCounts || {},
      upcoming_events: upcomingCount || 0,
      todays_events: todayCount || 0,
      total_events: Object.values(eventCounts || {}).reduce((sum, count) => sum + count, 0)
    };

    logger.info('Calendar statistics fetched successfully', {
      userId,
      stats
    });

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    logger.error('Error in getCalendarStats:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Bulk create calendar events
 */
const bulkCreateEvents = async (req, res) => {
  try {
    const userId = req.user.id;
    const { events } = req.body;

    if (!Array.isArray(events) || events.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Events array is required and must not be empty'
      });
    }

    // Add user_id and timestamps to all events
    const eventsWithUserId = events.map(event => ({
      ...event,
      user_id: userId,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));

    const { data: createdEvents, error } = await supabaseAdmin
      .from('calendar_events')
      .insert(eventsWithUserId)
      .select();

    if (error) {
      logger.error('Error bulk creating calendar events:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to create calendar events',
        error: error.message
      });
    }

    logger.info('Calendar events bulk created successfully', {
      userId,
      count: createdEvents?.length || 0
    });

    res.status(201).json({
      success: true,
      message: `${createdEvents?.length || 0} calendar events created successfully`,
      data: {
        events: createdEvents || [],
        total: createdEvents?.length || 0
      }
    });

  } catch (error) {
    logger.error('Error in bulkCreateEvents:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  getCalendarEvents,
  getTodaysEvents,
  getUpcomingEvents,
  createCalendarEvent,
  updateCalendarEvent,
  deleteCalendarEvent,
  getCalendarEventById,
  getCalendarStats,
  bulkCreateEvents
}; 