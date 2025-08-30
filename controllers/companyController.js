const { supabase, supabaseAdmin } = require('../config/supabase');
const { logDatabase, logError, logRequest } = require('../utils/logger');

/**
 * Get company profile for authenticated user
 * GET /api/companies/me
 */
const getMyCompany = async (req, res) => {
  try {
    logRequest(req, 'Get my company profile request', 'info');

    const { data: company, error } = await supabaseAdmin
      .from('companies')
      .select('*')
      .eq('user_id', req.user.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        logRequest(req, 'Company profile not found', 'warn');
        
        return res.status(404).json({
          success: false,
          message: 'Company profile not found. Please create your company profile first.'
        });
      }
      
      logError(error, req, 'Error fetching company profile');
      
      return res.status(500).json({
        success: false,
        message: 'Error fetching company profile'
      });
    }

    logDatabase('select', 'companies', { companyId: company.id, userId: req.user.id });

    res.json({
      success: true,
      data: {
        company
      }
    });

  } catch (error) {
    logError(error, req, 'Get my company profile error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Create company profile
 * POST /api/companies
 */
const createCompany = async (req, res) => {
  try {
    logRequest(req, 'Create company profile request', 'info');

    // Check if company profile already exists
    const { data: existingCompany, error: checkError } = await supabaseAdmin
      .from('companies')
      .select('id')
      .eq('user_id', req.user.id)
      .single();

    if (checkError && checkError.code !== 'PGRST116') {
      logError(checkError, req, 'Error checking existing company profile');
      return res.status(500).json({
        success: false,
        message: 'Error checking company profile'
      });
    }

    if (existingCompany) {
      return res.status(400).json({
        success: false,
        message: 'Company profile already exists. You can only have one company profile.'
      });
    }

    const companyData = {
      user_id: req.user.id,
      ...req.body
    };

    const { data: company, error } = await supabaseAdmin
      .from('companies')
      .insert([companyData])
      .select()
      .single();

    if (error) {
      logDatabase('create', 'companies', { userId: req.user.id }, error);
      
      return res.status(500).json({
        success: false,
        message: 'Error creating company profile'
      });
    }

    logDatabase('create', 'companies', { companyId: company.id, userId: req.user.id });

    res.status(201).json({
      success: true,
      message: 'Company profile created successfully',
      data: {
        company
      }
    });

  } catch (error) {
    logError(error, req, 'Create company profile error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Update company profile
 * PUT /api/companies/me
 */
const updateCompany = async (req, res) => {
  try {
    logRequest(req, 'Update company profile request', 'info');

    const updateData = { ...req.body };
    delete updateData.id; // Prevent ID modification
    delete updateData.user_id; // Prevent user_id modification
    delete updateData.created_at; // Prevent created_at modification

    const { data: company, error } = await supabaseAdmin
      .from('companies')
      .update({
        ...updateData,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        logRequest(req, 'Company profile not found for update', 'warn');
        
        return res.status(404).json({
          success: false,
          message: 'Company profile not found'
        });
      }
      
      logDatabase('update', 'companies', { userId: req.user.id }, error);
      
      return res.status(500).json({
        success: false,
        message: 'Error updating company profile'
      });
    }

    logDatabase('update', 'companies', { companyId: company.id, userId: req.user.id });

    res.json({
      success: true,
      message: 'Company profile updated successfully',
      data: {
        company
      }
    });

  } catch (error) {
    logError(error, req, 'Update company profile error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get all companies (TPO Admin only)
 * GET /api/companies
 */
const getAllCompanies = async (req, res) => {
  try {
    logRequest(req, 'Get all companies request', 'info');

    const { page = 1, limit = 10, search, industry, is_verified } = req.query;
    const offset = (page - 1) * limit;

    let query = supabaseAdmin
      .from('companies')
      .select('*', { count: 'exact' });

    // Apply filters
    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
    }

    if (industry) {
      query = query.eq('industry', industry);
    }

    if (is_verified !== undefined) {
      query = query.eq('is_verified', is_verified === 'true');
    }

    const { data: companies, error, count } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      logError(error, req, 'Error fetching companies');
      
      return res.status(500).json({
        success: false,
        message: 'Error fetching companies'
      });
    }

    logDatabase('select', 'companies', { 
      count: companies?.length || 0,
      totalCount: count || 0
    });

    res.json({
      success: true,
      data: {
        companies: companies || [],
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count || 0,
          totalPages: Math.ceil((count || 0) / limit)
        }
      }
    });

  } catch (error) {
    logError(error, req, 'Get all companies error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get company by ID (TPO Admin only)
 * GET /api/companies/:id
 */
const getCompanyById = async (req, res) => {
  try {
    const { id } = req.params;
    
    logRequest(req, `Get company by ID request: ${id}`, 'info');

    const { data: company, error } = await supabaseAdmin
      .from('companies')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        logRequest(req, `Company not found: ${id}`, 'warn');
        
        return res.status(404).json({
          success: false,
          message: 'Company not found'
        });
      }
      
      logError(error, req, 'Error fetching company');
      
      return res.status(500).json({
        success: false,
        message: 'Error fetching company'
      });
    }

    logDatabase('select', 'companies', { companyId: id });

    res.json({
      success: true,
      data: {
        company
      }
    });

  } catch (error) {
    logError(error, req, 'Get company by ID error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Update company verification status (TPO Admin only)
 * PUT /api/companies/:id/verify
 */
const updateCompanyVerification = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_verified } = req.body;
    
    logRequest(req, `Update company verification request: ${id}`, 'info');

    const { data: company, error } = await supabaseAdmin
      .from('companies')
      .update({
        is_verified,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        logRequest(req, `Company not found for verification update: ${id}`, 'warn');
        
        return res.status(404).json({
          success: false,
          message: 'Company not found'
        });
      }
      
      logDatabase('update', 'companies', { companyId: id }, error);
      
      return res.status(500).json({
        success: false,
        message: 'Error updating company verification'
      });
    }

    logDatabase('update', 'companies', { companyId: id, action: 'verification_update' });

    res.json({
      success: true,
      message: `Company verification status updated to ${is_verified ? 'verified' : 'unverified'}`,
      data: {
        company
      }
    });

  } catch (error) {
    logError(error, req, 'Update company verification error');
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getMyCompany,
  createCompany,
  updateCompany,
  getAllCompanies,
  getCompanyById,
  updateCompanyVerification
}; 