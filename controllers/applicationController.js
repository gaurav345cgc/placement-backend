const { supabase, supabaseAdmin } = require('../config/supabase');
const { logDatabase, logError, logRequest } = require('../utils/logger');

/**
 * Apply to a job
 * POST /api/applications
 */
const applyToJob = async (req, res) => {
  try {
    logRequest(req, 'Apply to job request', 'info');

    const { job_id, resume_id } = req.body;

    // Validate required fields
    if (!job_id || !resume_id) {
      return res.status(400).json({
        success: false,
        message: 'Job ID and Resume ID are required'
      });
    }

    // Check if user is a student
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'Only students can apply to jobs'
      });
    }

    // Validate application eligibility using database function
    const { data: eligibility, error: eligibilityError } = await supabaseAdmin
      .rpc('validate_application_eligibility', {
        p_user_id: req.user.id,
        p_job_id: job_id,
        p_resume_id: resume_id
      });

    if (eligibilityError) {
      logError(eligibilityError, req, 'Error checking application eligibility');
      return res.status(500).json({
        success: false,
        message: 'Error validating application eligibility'
      });
    }

    if (!eligibility[0]?.is_eligible) {
      return res.status(400).json({
        success: false,
        message: eligibility[0]?.error_message || 'Not eligible to apply'
      });
    }

    // Create application
    const applicationData = {
      job_id,
      user_id: req.user.id,
      resume_id,
      status: 'applied'
    };

    const { data: application, error } = await supabaseAdmin
      .from('applications')
      .insert([applicationData])
      .select(`
        *,
        jobs (
          id,
          title,
          company_id,
          package,
          tier,
          location,
          companies (
            name,
            industry
          )
        ),
        resumes (
          id,
          title,
          version
        )
      `)
      .single();

    if (error) {
      logDatabase('create', 'applications', { jobId: job_id, userId: req.user.id }, error);
      
      return res.status(500).json({
        success: false,
        message: 'Error creating application'
      });
    }

    logDatabase('create', 'applications', { 
      applicationId: application.id, 
      jobId: job_id, 
      userId: req.user.id 
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: {
        application
      }
    });

  } catch (error) {
    logError(error, req, 'Apply to job error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get user's applications
 * GET /api/applications
 */
const getUserApplications = async (req, res) => {
  try {
    logRequest(req, 'Get user applications request', 'info');

    const { page = 1, limit = 10, status, job_id } = req.query;
    const offset = (page - 1) * limit;

    let query = supabaseAdmin
      .from('applications')
      .select(`
        *,
        jobs (
          id,
          title,
          company_id,
          package,
          tier,
          location,
          deadline,
          companies (
            name,
            industry
          )
        ),
        resumes (
          id,
          title,
          version
        )
      `, { count: 'exact' })
      .eq('user_id', req.user.id)
      .eq('is_active', true);

    // Apply filters
    if (status) {
      query = query.eq('status', status);
    }

    if (job_id) {
      query = query.eq('job_id', job_id);
    }

    const { data: applications, error, count } = await query
      .order('applied_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      logError(error, req, 'Error fetching applications');
      
      return res.status(500).json({
        success: false,
        message: 'Error fetching applications'
      });
    }

    logDatabase('select', 'applications', { 
      count: applications?.length || 0,
      totalCount: count || 0,
      userId: req.user.id
    });

    res.json({
      success: true,
      data: {
        applications: applications || [],
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count || 0,
          totalPages: Math.ceil((count || 0) / limit)
        }
      }
    });

  } catch (error) {
    logError(error, req, 'Get user applications error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get application by ID
 * GET /api/applications/:id
 */
const getApplicationById = async (req, res) => {
  try {
    const { id } = req.params;
    
    logRequest(req, `Get application by ID request: ${id}`, 'info');

    let query = supabaseAdmin
      .from('applications')
      .select(`
        *,
        jobs (
          id,
          title,
          description,
          company_id,
          package,
          tier,
          location,
          deadline,
          companies (
            id,
            name,
            industry,
            location
          )
        ),
        resumes (
          id,
          title,
          version,
          template_type
        )
      `)
      .eq('id', id)
      .eq('is_active', true);

    // Students can only view their own applications
    if (req.user.role === 'student') {
      query = query.eq('user_id', req.user.id);
    }

    // Companies can view applications for their jobs
    if (req.user.role === 'company') {
      query = query.eq('jobs.companies.user_id', req.user.id);
    }

    const { data: application, error } = await query.single();

    if (error) {
      if (error.code === 'PGRST116') {
        logRequest(req, `Application not found: ${id}`, 'warn');
        
        return res.status(404).json({
          success: false,
          message: 'Application not found'
        });
      }
      
      logError(error, req, 'Error fetching application');
      
      return res.status(500).json({
        success: false,
        message: 'Error fetching application'
      });
    }

    logDatabase('select', 'applications', { applicationId: id });

    res.json({
      success: true,
      data: {
        application
      }
    });

  } catch (error) {
    logError(error, req, 'Get application by ID error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Update application status (TPO Admin/Company only)
 * PUT /api/applications/:id/status
 */
const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes, scheduled_at } = req.body;
    
    logRequest(req, `Update application status request: ${id}`, 'info');

    // Check permissions
    if (req.user.role !== 'tpo_admin' && req.user.role !== 'company') {
      return res.status(403).json({
        success: false,
        message: 'Only TPO admins and companies can update application status'
      });
    }

    // Validate status
    const validStatuses = ['applied', 'test', 'shortlisted', 'interview', 'offer', 'joined', 'rejected', 'withdrawn'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Valid statuses: ' + validStatuses.join(', ')
      });
    }

    // Check if application exists
    const { data: existingApplication, error: checkError } = await supabaseAdmin
      .from('applications')
      .select('id, status, job_id, user_id')
      .eq('id', id)
      .single();

    if (checkError) {
      if (checkError.code === 'PGRST116') {
        logRequest(req, `Application not found for status update: ${id}`, 'warn');
        
        return res.status(404).json({
          success: false,
          message: 'Application not found'
        });
      }
      
      logError(checkError, req, 'Error checking application existence');
      return res.status(500).json({
        success: false,
        message: 'Error checking application'
      });
    }

    // Companies can only update applications for their jobs
    if (req.user.role === 'company') {
      const { data: company } = await supabaseAdmin
        .from('jobs')
        .select('company_id')
        .eq('id', existingApplication.job_id)
        .single();

      if (!company || company.company_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only update applications for your company jobs'
        });
      }
    }

    // Prepare update data
    const updateData = {
      status,
      updated_at: new Date().toISOString()
    };

    // Add scheduled timestamps based on status
    if (status === 'test' && scheduled_at) {
      updateData.test_scheduled_at = scheduled_at;
    } else if (status === 'interview' && scheduled_at) {
      updateData.interview_scheduled_at = scheduled_at;
    } else if (status === 'offer') {
      updateData.offer_received_at = new Date().toISOString();
    } else if (status === 'joined') {
      updateData.joined_at = new Date().toISOString();
    }

    // Add notes if provided
    if (notes) {
      updateData.notes = notes;
    }

    const { data: application, error } = await supabaseAdmin
      .from('applications')
      .update(updateData)
      .eq('id', id)
      .select(`
        *,
        jobs (
          id,
          title,
          company_id,
          package,
          tier,
          companies (
            name,
            industry
          )
        ),
        resumes (
          id,
          title,
          version
        )
      `)
      .single();

    if (error) {
      logDatabase('update', 'applications', { applicationId: id, action: 'status_update' }, error);
      
      return res.status(500).json({
        success: false,
        message: 'Error updating application status'
      });
    }

    logDatabase('update', 'applications', { 
      applicationId: id, 
      oldStatus: existingApplication.status, 
      newStatus: status,
      action: 'status_update'
    });

    res.json({
      success: true,
      message: `Application status updated to ${status}`,
      data: {
        application
      }
    });

  } catch (error) {
    logError(error, req, 'Update application status error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Withdraw application (Student only)
 * DELETE /api/applications/:id
 */
const withdrawApplication = async (req, res) => {
  try {
    const { id } = req.params;
    
    logRequest(req, `Withdraw application request: ${id}`, 'info');

    // Check if user is a student
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'Only students can withdraw applications'
      });
    }

    // Check if application exists and belongs to user
    const { data: existingApplication, error: checkError } = await supabaseAdmin
      .from('applications')
      .select('id, status, user_id')
      .eq('id', id)
      .eq('user_id', req.user.id)
      .eq('is_active', true)
      .single();

    if (checkError) {
      if (checkError.code === 'PGRST116') {
        logRequest(req, `Application not found for withdrawal: ${id}`, 'warn');
        
        return res.status(404).json({
          success: false,
          message: 'Application not found'
        });
      }
      
      logError(checkError, req, 'Error checking application existence');
      return res.status(500).json({
        success: false,
        message: 'Error checking application'
      });
    }

    // Check if application can be withdrawn
    if (existingApplication.status === 'joined') {
      return res.status(400).json({
        success: false,
        message: 'Cannot withdraw application: Student has already joined'
      });
    }

    // Soft delete the application
    const { error } = await supabaseAdmin
      .from('applications')
      .update({
        is_active: false,
        status: 'withdrawn',
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) {
      logDatabase('update', 'applications', { applicationId: id, action: 'withdraw' }, error);
      
      return res.status(500).json({
        success: false,
        message: 'Error withdrawing application'
      });
    }

    logDatabase('update', 'applications', { 
      applicationId: id, 
      action: 'withdraw',
      userId: req.user.id
    });

    res.json({
      success: true,
      message: 'Application withdrawn successfully'
    });

  } catch (error) {
    logError(error, req, 'Withdraw application error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get application statistics (TPO Admin only)
 * GET /api/applications/stats
 */
const getApplicationStats = async (req, res) => {
  try {
    logRequest(req, 'Get application statistics request', 'info');

    // Check if user is TPO admin
    if (req.user.role !== 'tpo_admin') {
      return res.status(403).json({
        success: false,
        message: 'Only TPO admins can view application statistics'
      });
    }

    // Get applications by status
    const { data: statusStats, error: statusError } = await supabaseAdmin
      .from('applications')
      .select('status')
      .eq('is_active', true);

    if (statusError) {
      logError(statusError, req, 'Error fetching application status stats');
      return res.status(500).json({
        success: false,
        message: 'Error fetching application statistics'
      });
    }

    // Get placement statistics
    const { data: placementStats, error: placementError } = await supabaseAdmin
      .from('placement_status')
      .select('status, tier_achieved');

    if (placementError) {
      logError(placementError, req, 'Error fetching placement stats');
    }

    // Calculate statistics
    const statusCounts = statusStats.reduce((acc, app) => {
      acc[app.status] = (acc[app.status] || 0) + 1;
      return acc;
    }, {});

    const placementCounts = placementStats?.reduce((acc, placement) => {
      acc[placement.status] = (acc[placement.status] || 0) + 1;
      if (placement.tier_achieved) {
        acc.tierDistribution = acc.tierDistribution || {};
        acc.tierDistribution[placement.tier_achieved] = (acc.tierDistribution[placement.tier_achieved] || 0) + 1;
      }
      return acc;
    }, {}) || {};

    const stats = {
      totalApplications: statusStats.length,
      statusDistribution: statusCounts,
      totalPlaced: placementCounts.placed || 0,
      totalUnplaced: placementCounts.unplaced || 0,
      tierDistribution: placementCounts.tierDistribution || {},
      successRate: statusStats.length > 0 ? 
        ((placementCounts.placed || 0) / statusStats.length * 100).toFixed(2) : 0
    };

    logDatabase('select', 'applications', { action: 'get_stats' });

    res.json({
      success: true,
      data: {
        stats
      }
    });

  } catch (error) {
    logError(error, req, 'Get application statistics error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  applyToJob,
  getUserApplications,
  getApplicationById,
  updateApplicationStatus,
  withdrawApplication,
  getApplicationStats
}; 