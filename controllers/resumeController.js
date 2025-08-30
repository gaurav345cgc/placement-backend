const { supabase, supabaseAdmin } = require('../config/supabase');
const { logDatabase, logError, logRequest } = require('../utils/logger');

/**
 * Get all resumes for the authenticated user
 * GET /api/resumes
 */
const getAllResumes = async (req, res) => {
  try {
    logRequest(req, 'Get all resumes request', 'info');

    const { data: resumes, error } = await supabaseAdmin
      .from('resumes')
      .select(`
        *,
        academic_entries (*),
        skills (*),
        projects (*)
      `)
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      logError(error, req, 'Error fetching resumes in getAllResumes');
      
      return res.status(500).json({
        success: false,
        message: 'Error fetching resumes'
      });
    }

    logDatabase('select', 'resumes', { 
      userId: req.user.id, 
      count: resumes?.length || 0 
    });

    res.json({
      success: true,
      data: {
        resumes: resumes || []
      }
    });

  } catch (error) {
    logError(error, req, 'Get all resumes error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get a specific resume by ID
 * GET /api/resumes/:id
 */
const getResumeById = async (req, res) => {
  try {
    const { id } = req.params;
    
    logRequest(req, `Get resume by ID request: ${id}`, 'info');

    const { data: resume, error } = await supabaseAdmin
      .from('resumes')
      .select(`
        *,
        academic_entries (*),
        skills (*),
        projects (*)
      `)
      .eq('id', id)
      .eq('user_id', req.user.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        logRequest(req, `Resume not found: ${id}`, 'warn');
        
        return res.status(404).json({
          success: false,
          message: 'Resume not found'
        });
      }
      
      logError(error, req, 'Error fetching resume in getResumeById');
      
      return res.status(500).json({
        success: false,
        message: 'Error fetching resume'
      });
    }

    logDatabase('select', 'resumes', { resumeId: id, userId: req.user.id });

    res.json({
      success: true,
      data: {
        resume
      }
    });

  } catch (error) {
    logError(error, req, 'Get resume by ID error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Create a new resume
 * POST /api/resumes
 */
const createResume = async (req, res) => {
  try {
    logRequest(req, 'Create resume request', 'info');
    
    const { version, template_type, title, content, is_active = true } = req.body;

    // Check if version already exists for this user
    const { data: existingResume, error: checkError } = await supabaseAdmin
      .from('resumes')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('version', version)
      .single();

    if (checkError && checkError.code !== 'PGRST116') {
      logError(checkError, req, 'Error checking existing resume version');
      return res.status(500).json({
        success: false,
        message: 'Error checking resume version'
      });
    }

    if (existingResume) {
      return res.status(400).json({
        success: false,
        message: 'A resume with this version already exists'
      });
    }

    const { data: resume, error } = await supabaseAdmin
      .from('resumes')
      .insert([{
        user_id: req.user.id,
        version,
        template_type,
        title,
        content: content || {},
        is_active
      }])
      .select()
      .single();

    if (error) {
      logDatabase('create', 'resumes', { userId: req.user.id, version }, error);
      
      return res.status(500).json({
        success: false,
        message: 'Error creating resume'
      });
    }

    logDatabase('create', 'resumes', { resumeId: resume.id, userId: req.user.id });

    res.status(201).json({
      success: true,
      message: 'Resume created successfully',
      data: {
        resume
      }
    });

  } catch (error) {
    logError(error, req, 'Create resume error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Update a resume
 * PUT /api/resumes/:id
 */
const updateResume = async (req, res) => {
  try {
    const { id } = req.params;
    
    logRequest(req, `Update resume request: ${id}`, 'info');
    
    const updateData = { ...req.body };
    delete updateData.id; // Prevent ID modification
    delete updateData.user_id; // Prevent user_id modification
    delete updateData.created_at; // Prevent created_at modification

    // Check if resume exists and belongs to user
    const { data: existingResume, error: checkError } = await supabaseAdmin
      .from('resumes')
      .select('id, version')
      .eq('id', id)
      .eq('user_id', req.user.id)
      .single();

    if (checkError) {
      if (checkError.code === 'PGRST116') {
        logRequest(req, `Resume not found for update: ${id}`, 'warn');
        
        return res.status(404).json({
          success: false,
          message: 'Resume not found'
        });
      }
      
      logError(checkError, req, 'Error checking resume existence');
      return res.status(500).json({
        success: false,
        message: 'Error checking resume'
      });
    }

    // If version is being updated, check for conflicts
    if (updateData.version && updateData.version !== existingResume.version) {
      const { data: versionConflict, error: versionError } = await supabaseAdmin
        .from('resumes')
        .select('id')
        .eq('user_id', req.user.id)
        .eq('version', updateData.version)
        .neq('id', id)
        .single();

      if (versionError && versionError.code !== 'PGRST116') {
        logError(versionError, req, 'Error checking version conflict');
        return res.status(500).json({
          success: false,
          message: 'Error checking version conflict'
        });
      }

      if (versionConflict) {
        return res.status(400).json({
          success: false,
          message: 'A resume with this version already exists'
        });
      }
    }

    const { data: resume, error } = await supabaseAdmin
      .from('resumes')
      .update({
        ...updateData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) {
      logDatabase('update', 'resumes', { resumeId: id, userId: req.user.id }, error);
      
      return res.status(500).json({
        success: false,
        message: 'Error updating resume'
      });
    }

    logDatabase('update', 'resumes', { resumeId: id, userId: req.user.id });

    res.json({
      success: true,
      message: 'Resume updated successfully',
      data: {
        resume
      }
    });

  } catch (error) {
    logError(error, req, 'Update resume error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Delete a resume
 * DELETE /api/resumes/:id
 */
const deleteResume = async (req, res) => {
  try {
    const { id } = req.params;
    
    logRequest(req, `Delete resume request: ${id}`, 'info');

    // Check if resume exists and belongs to user
    const { data: existingResume, error: checkError } = await supabaseAdmin
      .from('resumes')
      .select('id, version')
      .eq('id', id)
      .eq('user_id', req.user.id)
      .single();

    if (checkError) {
      if (checkError.code === 'PGRST116') {
        logRequest(req, `Resume not found for deletion: ${id}`, 'warn');
        
        return res.status(404).json({
          success: false,
          message: 'Resume not found'
        });
      }
      
      logError(checkError, req, 'Error checking resume existence');
      return res.status(500).json({
        success: false,
        message: 'Error checking resume'
      });
    }

    // Check if this is the user's last resume
    const { data: userResumes, error: countError } = await supabaseAdmin
      .from('resumes')
      .select('id')
      .eq('user_id', req.user.id);

    if (countError) {
      logError(countError, req, 'Error counting user resumes');
      return res.status(500).json({
        success: false,
        message: 'Error checking resume count'
      });
    }

    if (userResumes.length === 1) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete the last resume. Please create another resume first.'
      });
    }

    const { error } = await supabaseAdmin
      .from('resumes')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.id);

    if (error) {
      logDatabase('delete', 'resumes', { resumeId: id, userId: req.user.id }, error);
      
      return res.status(500).json({
        success: false,
        message: 'Error deleting resume'
      });
    }

    logDatabase('delete', 'resumes', { resumeId: id, userId: req.user.id });

    res.json({
      success: true,
      message: 'Resume deleted successfully'
    });

  } catch (error) {
    logError(error, req, 'Delete resume error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get resume templates
 * GET /api/resumes/templates
 */
const getResumeTemplates = async (req, res) => {
  try {
    logRequest(req, 'Get resume templates request', 'info');

    const { data: templates, error } = await supabaseAdmin
      .from('resumes')
      .select('id, template_type, title, content')
      .eq('version', 'template');

    if (error) {
      logError(error, req, 'Error fetching resume templates');
      
      return res.status(500).json({
        success: false,
        message: 'Error fetching templates'
      });
    }

    logDatabase('select', 'resumes', { action: 'get_templates' });

    res.json({
      success: true,
      data: {
        templates: templates || []
      }
    });

  } catch (error) {
    logError(error, req, 'Get resume templates error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Duplicate a resume
 * POST /api/resumes/:id/duplicate
 */
const duplicateResume = async (req, res) => {
  try {
    const { id } = req.params;
    const { newVersion, newTitle } = req.body;
    
    logRequest(req, `Duplicate resume request: ${id}`, 'info');

    // Get the original resume with all related data
    const { data: originalResume, error: fetchError } = await supabaseAdmin
      .from('resumes')
      .select(`
        *,
        academic_entries (*),
        skills (*),
        projects (*)
      `)
      .eq('id', id)
      .eq('user_id', req.user.id)
      .single();

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        logRequest(req, `Resume not found for duplication: ${id}`, 'warn');
        
        return res.status(404).json({
          success: false,
          message: 'Resume not found'
        });
      }
      
      logError(fetchError, req, 'Error fetching resume for duplication');
      return res.status(500).json({
        success: false,
        message: 'Error fetching resume'
      });
    }

    // Check if new version already exists
    const { data: versionExists, error: versionError } = await supabaseAdmin
      .from('resumes')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('version', newVersion)
      .single();

    if (versionError && versionError.code !== 'PGRST116') {
      logError(versionError, req, 'Error checking version existence');
      return res.status(500).json({
        success: false,
        message: 'Error checking version'
      });
    }

    if (versionExists) {
      return res.status(400).json({
        success: false,
        message: 'A resume with this version already exists'
      });
    }

    // Create new resume
    const { data: newResume, error: createError } = await supabaseAdmin
      .from('resumes')
      .insert([{
        user_id: req.user.id,
        version: newVersion,
        template_type: originalResume.template_type,
        title: newTitle || `${originalResume.title} (Copy)`,
        content: originalResume.content,
        is_active: true
      }])
      .select()
      .single();

    if (createError) {
      logDatabase('create', 'resumes', { userId: req.user.id, action: 'duplicate' }, createError);
      
      return res.status(500).json({
        success: false,
        message: 'Error creating duplicate resume'
      });
    }

    // Duplicate related data
    const academicEntries = originalResume.academic_entries || [];
    const skills = originalResume.skills || [];
    const projects = originalResume.projects || [];

    // Duplicate academic entries
    if (academicEntries.length > 0) {
      const academicData = academicEntries.map(entry => ({
        resume_id: newResume.id,
        degree: entry.degree,
        institution: entry.institution,
        field_of_study: entry.field_of_study,
        start_date: entry.start_date,
        end_date: entry.end_date,
        gpa: entry.gpa,
        achievements: entry.achievements,
        description: entry.description,
        order_index: entry.order_index
      }));

      const { error: academicError } = await supabaseAdmin
        .from('academic_entries')
        .insert(academicData);

      if (academicError) {
        logError(academicError, req, 'Error duplicating academic entries');
      }
    }

    // Duplicate skills
    if (skills.length > 0) {
      const skillsData = skills.map(skill => ({
        resume_id: newResume.id,
        name: skill.name,
        category: skill.category,
        proficiency_level: skill.proficiency_level,
        years_of_experience: skill.years_of_experience,
        description: skill.description,
        order_index: skill.order_index
      }));

      const { error: skillsError } = await supabaseAdmin
        .from('skills')
        .insert(skillsData);

      if (skillsError) {
        logError(skillsError, req, 'Error duplicating skills');
      }
    }

    // Duplicate projects
    if (projects.length > 0) {
      const projectsData = projects.map(project => ({
        resume_id: newResume.id,
        title: project.title,
        description: project.description,
        technologies: project.technologies,
        github_url: project.github_url,
        live_url: project.live_url,
        start_date: project.start_date,
        end_date: project.end_date,
        highlights: project.highlights,
        order_index: project.order_index
      }));

      const { error: projectsError } = await supabaseAdmin
        .from('projects')
        .insert(projectsData);

      if (projectsError) {
        logError(projectsError, req, 'Error duplicating projects');
      }
    }

    logDatabase('create', 'resumes', { 
      newResumeId: newResume.id, 
      originalResumeId: id, 
      userId: req.user.id,
      action: 'duplicate'
    });

    res.status(201).json({
      success: true,
      message: 'Resume duplicated successfully',
      data: {
        resume: newResume
      }
    });

  } catch (error) {
    logError(error, req, 'Duplicate resume error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getAllResumes,
  getResumeById,
  createResume,
  updateResume,
  deleteResume,
  getResumeTemplates,
  duplicateResume
}; 