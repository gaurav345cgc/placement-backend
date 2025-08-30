const { supabase, supabaseAdmin } = require('../config/supabase');
const { logDatabase, logError, logRequest } = require('../utils/logger');

/**
 * Get all jobs with filters
 * GET /api/jobs
 */
const getAllJobs = async (req, res) => {
  try {
    logRequest(req, 'Get all jobs request', 'info');

    const { 
      page = 1, 
      limit = 10, 
      search, 
      domain, 
      min_package, 
      max_package, 
      location, 
      job_type, 
      experience_level, 
      tier, 
      status = 'approved', // Default to approved for students
      skills 
    } = req.query;

    const offset = (page - 1) * limit;

    let query = supabaseAdmin
      .from('jobs')
      .select(`
        *,
        companies (
          id,
          name,
          industry,
          location,
          logo_url,
          is_verified
        )
      `, { count: 'exact' });

    // Apply filters
    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    }

    if (domain) {
      query = query.eq('companies.industry', domain);
    }

    if (min_package) {
      query = query.gte('package', parseFloat(min_package));
    }

    if (max_package) {
      query = query.lte('package', parseFloat(max_package));
    }

    if (location) {
      query = query.ilike('location', `%${location}%`);
    }

    if (job_type) {
      query = query.eq('job_type', job_type);
    }

    if (experience_level) {
      query = query.eq('experience_level', experience_level);
    }

    if (tier) {
      query = query.eq('tier', tier);
    }

    if (status) {
      query = query.eq('status', status);
    }

    if (skills && Array.isArray(skills)) {
      // Filter by skills (skills_required array contains any of the requested skills)
      query = query.overlaps('skills_required', skills);
    }

    // Additional filters for students (only approved and active jobs)
    if (req.user.role === 'student') {
      query = query.eq('status', 'approved')
                   .eq('is_active', true)
                   .gte('deadline', new Date().toISOString().split('T')[0]);
    }

    // Companies can see their own jobs regardless of status
    if (req.user.role === 'company') {
      // Get company ID for the authenticated user
      const { data: company } = await supabaseAdmin
        .from('companies')
        .select('id')
        .eq('user_id', req.user.id)
        .single();

      if (company) {
        query = query.eq('company_id', company.id);
      }
    }

    const { data: jobs, error, count } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      logError(error, req, 'Error fetching jobs');
      
      return res.status(500).json({
        success: false,
        message: 'Error fetching jobs'
      });
    }

    logDatabase('select', 'jobs', { 
      count: jobs?.length || 0,
      totalCount: count || 0,
      filters: { status, tier, job_type }
    });

    res.json({
      success: true,
      data: {
        jobs: jobs || [],
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count || 0,
          totalPages: Math.ceil((count || 0) / limit)
        }
      }
    });

  } catch (error) {
    logError(error, req, 'Get all jobs error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get job by ID
 * GET /api/jobs/:id
 */
const getJobById = async (req, res) => {
  try {
    const { id } = req.params;
    
    logRequest(req, `Get job by ID request: ${id}`, 'info');

    let query = supabaseAdmin
      .from('jobs')
      .select(`
        *,
        companies (
          id,
          name,
          industry,
          location,
          logo_url,
          is_verified,
          description,
          website,
          contact_email,
          contact_phone
        )
      `)
      .eq('id', id);

    // For students, only show approved and active jobs
    if (req.user.role === 'student') {
      query = query.eq('status', 'approved')
                   .eq('is_active', true)
                   .gte('deadline', new Date().toISOString().split('T')[0]);
    }

    // Companies can see their own jobs regardless of status
    if (req.user.role === 'company') {
      const { data: company } = await supabaseAdmin
        .from('companies')
        .select('id')
        .eq('user_id', req.user.id)
        .single();

      if (company) {
        query = query.eq('company_id', company.id);
      }
    }

    const { data: job, error } = await query.single();

    if (error) {
      if (error.code === 'PGRST116') {
        logRequest(req, `Job not found: ${id}`, 'warn');
        
        return res.status(404).json({
          success: false,
          message: 'Job not found'
        });
      }
      
      logError(error, req, 'Error fetching job');
      
      return res.status(500).json({
        success: false,
        message: 'Error fetching job'
      });
    }

    logDatabase('select', 'jobs', { jobId: id });

    res.json({
      success: true,
      data: {
        job
      }
    });

  } catch (error) {
    logError(error, req, 'Get job by ID error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Create new job posting
 * POST /api/jobs
 */
const createJob = async (req, res) => {
  try {
    logRequest(req, 'Create job request', 'info');

    // Get company ID for the authenticated user
    const { data: company, error: companyError } = await supabaseAdmin
      .from('companies')
      .select('id, is_verified')
      .eq('user_id', req.user.id)
      .single();

    if (companyError) {
      if (companyError.code === 'PGRST116') {
        return res.status(400).json({
          success: false,
          message: 'Company profile not found. Please create your company profile first.'
        });
      }
      
      logError(companyError, req, 'Error fetching company profile');
      return res.status(500).json({
        success: false,
        message: 'Error fetching company profile'
      });
    }

    if (!company.is_verified) {
      return res.status(400).json({
        success: false,
        message: 'Your company profile must be verified before posting jobs. Please contact the TPO admin.'
      });
    }

    // Calculate tier if not provided
    let tier = req.body.tier;
    if (!tier && req.body.package) {
      const packageAmount = parseFloat(req.body.package);
      if (packageAmount >= 15.0) {
        tier = 'Tier-1';
      } else if (packageAmount >= 8.0) {
        tier = 'Tier-2';
      } else {
        tier = 'Tier-3';
      }
    }

    const jobData = {
      company_id: company.id,
      ...req.body,
      tier: tier, // Ensure tier is set
      status: 'pending' // All new jobs start as pending
    };

    const { data: job, error } = await supabaseAdmin
      .from('jobs')
      .insert([jobData])
      .select(`
        *,
        companies (
          id,
          name,
          industry,
          location,
          logo_url,
          is_verified
        )
      `)
      .single();

    if (error) {
      logDatabase('create', 'jobs', { companyId: company.id }, error);
      
      return res.status(500).json({
        success: false,
        message: 'Error creating job'
      });
    }

    logDatabase('create', 'jobs', { jobId: job.id, companyId: company.id });

    res.status(201).json({
      success: true,
      message: 'Job posted successfully and is pending approval',
      data: {
        job
      }
    });

  } catch (error) {
    logError(error, req, 'Create job error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Update job posting
 * PUT /api/jobs/:id
 */
const updateJob = async (req, res) => {
  try {
    const { id } = req.params;
    
    logRequest(req, `Update job request: ${id}`, 'info');

    // Check if job exists and belongs to user's company
    const { data: existingJob, error: checkError } = await supabaseAdmin
      .from('jobs')
      .select('id, company_id, status')
      .eq('id', id)
      .single();

    if (checkError) {
      if (checkError.code === 'PGRST116') {
        logRequest(req, `Job not found for update: ${id}`, 'warn');
        
        return res.status(404).json({
          success: false,
          message: 'Job not found'
        });
      }
      
      logError(checkError, req, 'Error checking job existence');
      return res.status(500).json({
        success: false,
        message: 'Error checking job'
      });
    }

    // Verify ownership
    const { data: company } = await supabaseAdmin
      .from('companies')
      .select('id')
      .eq('user_id', req.user.id)
      .single();

    if (!company || existingJob.company_id !== company.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only update jobs from your company'
      });
    }

    // Prevent updating if job is approved (companies can't modify approved jobs)
    if (existingJob.status === 'approved') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update approved jobs. Please contact TPO admin for changes.'
      });
    }

    const updateData = { ...req.body };
    delete updateData.id; // Prevent ID modification
    delete updateData.company_id; // Prevent company_id modification
    delete updateData.status; // Prevent status modification (only TPO can change status)
    delete updateData.created_at; // Prevent created_at modification

    const { data: job, error } = await supabaseAdmin
      .from('jobs')
      .update({
        ...updateData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select(`
        *,
        companies (
          id,
          name,
          industry,
          location,
          logo_url,
          is_verified
        )
      `)
      .single();

    if (error) {
      logDatabase('update', 'jobs', { jobId: id }, error);
      
      return res.status(500).json({
        success: false,
        message: 'Error updating job'
      });
    }

    logDatabase('update', 'jobs', { jobId: id, companyId: company.id });

    res.json({
      success: true,
      message: 'Job updated successfully',
      data: {
        job
      }
    });

  } catch (error) {
    logError(error, req, 'Update job error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Update job status (TPO Admin only)
 * PUT /api/jobs/:id/status
 */
const updateJobStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, rejection_reason } = req.body;
    
    logRequest(req, `Update job status request: ${id}`, 'info');

    // Check if job exists
    const { data: existingJob, error: checkError } = await supabaseAdmin
      .from('jobs')
      .select('id, title, company_id, status')
      .eq('id', id)
      .single();

    if (checkError) {
      if (checkError.code === 'PGRST116') {
        logRequest(req, `Job not found for status update: ${id}`, 'warn');
        
        return res.status(404).json({
          success: false,
          message: 'Job not found'
        });
      }
      
      logError(checkError, req, 'Error checking job existence');
      return res.status(500).json({
        success: false,
        message: 'Error checking job'
      });
    }

    const updateData = {
      status,
      updated_at: new Date().toISOString()
    };

    // Add rejection reason if job is being rejected
    if (status === 'rejected' && rejection_reason) {
      updateData.rejection_reason = rejection_reason;
    }

    const { data: job, error } = await supabaseAdmin
      .from('jobs')
      .update(updateData)
      .eq('id', id)
      .select(`
        *,
        companies (
          id,
          name,
          industry,
          location,
          logo_url,
          is_verified
        )
      `)
      .single();

    if (error) {
      logDatabase('update', 'jobs', { jobId: id, action: 'status_update' }, error);
      
      return res.status(500).json({
        success: false,
        message: 'Error updating job status'
      });
    }

    logDatabase('update', 'jobs', { 
      jobId: id, 
      oldStatus: existingJob.status, 
      newStatus: status,
      action: 'status_update'
    });

    // TODO: Send notification to company about status change
    // This would be implemented with a notification system

    res.json({
      success: true,
      message: `Job status updated to ${status}`,
      data: {
        job
      }
    });

  } catch (error) {
    logError(error, req, 'Update job status error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Delete job posting
 * DELETE /api/jobs/:id
 */
const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;
    
    logRequest(req, `Delete job request: ${id}`, 'info');

    // Check if job exists
    const { data: existingJob, error: checkError } = await supabaseAdmin
      .from('jobs')
      .select('id, company_id, title')
      .eq('id', id)
      .single();

    if (checkError) {
      if (checkError.code === 'PGRST116') {
        logRequest(req, `Job not found for deletion: ${id}`, 'warn');
        
        return res.status(404).json({
          success: false,
          message: 'Job not found'
        });
      }
      
      logError(checkError, req, 'Error checking job existence');
      return res.status(500).json({
        success: false,
        message: 'Error checking job'
      });
    }

    // Check permissions
    if (req.user.role === 'company') {
      // Companies can only delete their own jobs
      const { data: company } = await supabaseAdmin
        .from('companies')
        .select('id')
        .eq('user_id', req.user.id)
        .single();

      if (!company || existingJob.company_id !== company.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only delete jobs from your company'
        });
      }
    }
    // TPO admins can delete any job (no additional check needed)

    const { error } = await supabaseAdmin
      .from('jobs')
      .delete()
      .eq('id', id);

    if (error) {
      logDatabase('delete', 'jobs', { jobId: id }, error);
      
      return res.status(500).json({
        success: false,
        message: 'Error deleting job'
      });
    }

    logDatabase('delete', 'jobs', { jobId: id, companyId: existingJob.company_id });

    res.json({
      success: true,
      message: 'Job deleted successfully'
    });

  } catch (error) {
    logError(error, req, 'Delete job error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get job statistics (TPO Admin only)
 * GET /api/jobs/stats
 */
const getJobStats = async (req, res) => {
  try {
    logRequest(req, 'Get job statistics request', 'info');

    // Get total jobs by status
    const { data: statusStats, error: statusError } = await supabaseAdmin
      .from('jobs')
      .select('status')
      .eq('is_active', true);

    if (statusError) {
      logError(statusError, req, 'Error fetching job status stats');
      return res.status(500).json({
        success: false,
        message: 'Error fetching job statistics'
      });
    }

    // Get total jobs by tier
    const { data: tierStats, error: tierError } = await supabaseAdmin
      .from('jobs')
      .select('tier')
      .eq('is_active', true)
      .eq('status', 'approved');

    if (tierError) {
      logError(tierError, req, 'Error fetching job tier stats');
      return res.status(500).json({
        success: false,
        message: 'Error fetching job statistics'
      });
    }

    // Calculate statistics
    const statusCounts = statusStats.reduce((acc, job) => {
      acc[job.status] = (acc[job.status] || 0) + 1;
      return acc;
    }, {});

    const tierCounts = tierStats.reduce((acc, job) => {
      acc[job.tier] = (acc[job.tier] || 0) + 1;
      return acc;
    }, {});

    // Get total companies
    const { count: totalCompanies, error: companyError } = await supabaseAdmin
      .from('companies')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true);

    if (companyError) {
      logError(companyError, req, 'Error fetching company count');
    }

    const stats = {
      totalJobs: statusStats.length,
      totalApprovedJobs: statusCounts.approved || 0,
      totalPendingJobs: statusCounts.pending || 0,
      totalRejectedJobs: statusCounts.rejected || 0,
      tierDistribution: tierCounts,
      totalCompanies: totalCompanies || 0,
      averagePackage: tierStats.length > 0 ? 
        (tierStats.reduce((sum, job) => sum + parseFloat(job.package || 0), 0) / tierStats.length).toFixed(2) : 0
    };

    logDatabase('select', 'jobs', { action: 'get_stats' });

    res.json({
      success: true,
      data: {
        stats
      }
    });

  } catch (error) {
    logError(error, req, 'Get job statistics error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getAllJobs,
  getJobById,
  createJob,
  updateJob,
  updateJobStatus,
  deleteJob,
  getJobStats
}; 