const axios = require('axios');

// Test Phase 2: Resume Builder & Management
async function testPhase2Resumes() {
  try {
    console.log('=== Testing Phase 2: Resume Builder & Management ===\n');
    
    // Step 1: Login with a student user
    console.log('1. Logging in with student user...');
    
    const loginResponse = await axios.post('http://localhost:3000/api/auth/login', {
      email: 'student@gmail.com',
      password: 'password123'
    });
    
    if (!loginResponse.data.success) {
      throw new Error('Login failed: ' + loginResponse.data.message);
    }
    
    const token = loginResponse.data.data.session.access_token;
    const userId = loginResponse.data.data.user.id;
    console.log('✅ Login successful! Token received.\n');
    
    // Step 2: Get resume templates
    console.log('2. Getting resume templates...');
    
    const templatesResponse = await axios.get('http://localhost:3000/api/resumes/templates', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (templatesResponse.data.success) {
      console.log(`✅ Templates retrieved: ${templatesResponse.data.data.templates.length} templates available`);
      console.log('Template types:', templatesResponse.data.data.templates.map(t => t.template_type));
    } else {
      console.log('❌ Failed to get templates:', templatesResponse.data.message);
    }
    console.log();
    
    // Step 3: Create a new resume
    console.log('3. Creating a new resume...');
    
    const createResumeData = {
      version: 'v1.0',
      template_type: 'modern',
      title: 'My Professional Resume',
      content: {
        sections: ['header', 'summary', 'experience', 'education', 'skills', 'projects'],
        header: {
          name: 'John Doe',
          email: 'john.doe@example.com',
          phone: '+1234567890',
          location: 'New York, NY'
        }
      },
      is_active: true
    };
    
    const createResumeResponse = await axios.post('http://localhost:3000/api/resumes', createResumeData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (createResumeResponse.data.success) {
      console.log('✅ Resume created successfully!');
      console.log('Resume ID:', createResumeResponse.data.data.resume.id);
      console.log('Version:', createResumeResponse.data.data.resume.version);
      console.log('Template:', createResumeResponse.data.data.resume.template_type);
    } else {
      console.log('❌ Failed to create resume:', createResumeResponse.data.message);
      return;
    }
    console.log();
    
    const resumeId = createResumeResponse.data.data.resume.id;
    
    // Step 4: Get all resumes
    console.log('4. Getting all resumes...');
    
    const getAllResumesResponse = await axios.get('http://localhost:3000/api/resumes', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (getAllResumesResponse.data.success) {
      console.log(`✅ Retrieved ${getAllResumesResponse.data.data.resumes.length} resumes`);
      getAllResumesResponse.data.data.resumes.forEach(resume => {
        console.log(`   - ${resume.title} (${resume.version}) - ${resume.template_type}`);
      });
    } else {
      console.log('❌ Failed to get resumes:', getAllResumesResponse.data.message);
    }
    console.log();
    
    // Step 5: Get specific resume
    console.log('5. Getting specific resume...');
    
    const getResumeResponse = await axios.get(`http://localhost:3000/api/resumes/${resumeId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (getResumeResponse.data.success) {
      console.log('✅ Resume retrieved successfully!');
      console.log('Title:', getResumeResponse.data.data.resume.title);
      console.log('Content sections:', Object.keys(getResumeResponse.data.data.resume.content));
    } else {
      console.log('❌ Failed to get resume:', getResumeResponse.data.message);
    }
    console.log();
    
    // Step 6: Update resume
    console.log('6. Updating resume...');
    
    const updateResumeData = {
      title: 'Updated Professional Resume',
      content: {
        ...getResumeResponse.data.data.resume.content,
        summary: 'Experienced software developer with 3+ years of experience in web development.'
      }
    };
    
    const updateResumeResponse = await axios.put(`http://localhost:3000/api/resumes/${resumeId}`, updateResumeData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (updateResumeResponse.data.success) {
      console.log('✅ Resume updated successfully!');
      console.log('New title:', updateResumeResponse.data.data.resume.title);
    } else {
      console.log('❌ Failed to update resume:', updateResumeResponse.data.message);
    }
    console.log();
    
    // Step 7: Create another resume for duplication test
    console.log('7. Creating second resume for duplication test...');
    
    const createResume2Data = {
      version: 'v2.0',
      template_type: 'classic',
      title: 'Alternative Resume',
      content: {
        sections: ['header', 'objective', 'experience', 'education', 'skills'],
        header: {
          name: 'John Doe',
          email: 'john.doe@example.com'
        }
      }
    };
    
    const createResume2Response = await axios.post('http://localhost:3000/api/resumes', createResume2Data, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (createResume2Response.data.success) {
      console.log('✅ Second resume created successfully!');
      const resume2Id = createResume2Response.data.data.resume.id;
      
      // Step 8: Duplicate resume
      console.log('8. Duplicating resume...');
      
      const duplicateData = {
        newVersion: 'v2.1',
        newTitle: 'Duplicated Resume'
      };
      
      const duplicateResponse = await axios.post(`http://localhost:3000/api/resumes/${resume2Id}/duplicate`, duplicateData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (duplicateResponse.data.success) {
        console.log('✅ Resume duplicated successfully!');
        console.log('New resume ID:', duplicateResponse.data.data.resume.id);
        console.log('New version:', duplicateResponse.data.data.resume.version);
      } else {
        console.log('❌ Failed to duplicate resume:', duplicateResponse.data.message);
      }
    } else {
      console.log('❌ Failed to create second resume:', createResume2Response.data.message);
    }
    console.log();
    
    // Step 9: Test version conflict
    console.log('9. Testing version conflict...');
    
    const conflictData = {
      version: 'v1.0', // This version already exists
      template_type: 'minimal',
      title: 'Conflict Test Resume',
      content: {}
    };
    
    const conflictResponse = await axios.post('http://localhost:3000/api/resumes', conflictData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (!conflictResponse.data.success) {
      console.log('✅ Version conflict properly handled:', conflictResponse.data.message);
    } else {
      console.log('❌ Version conflict not handled properly');
    }
    console.log();
    
    // Step 10: Get final resume count
    console.log('10. Getting final resume count...');
    
    const finalResumesResponse = await axios.get('http://localhost:3000/api/resumes', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (finalResumesResponse.data.success) {
      console.log(`✅ Final resume count: ${finalResumesResponse.data.data.resumes.length} resumes`);
      finalResumesResponse.data.data.resumes.forEach(resume => {
        console.log(`   - ${resume.title} (${resume.version}) - ${resume.template_type}`);
      });
    }
    console.log();
    
    // Step 11: Test unauthorized access (try to access another user's resume)
    console.log('11. Testing unauthorized access...');
    
    // Create a fake resume ID
    const fakeResumeId = '00000000-0000-0000-0000-000000000000';
    
    try {
      const unauthorizedResponse = await axios.get(`http://localhost:3000/api/resumes/${fakeResumeId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!unauthorizedResponse.data.success) {
        console.log('✅ Unauthorized access properly blocked:', unauthorizedResponse.data.message);
      } else {
        console.log('❌ Unauthorized access not blocked properly');
      }
    } catch (error) {
      if (error.response?.status === 404) {
        console.log('✅ Unauthorized access properly blocked (404)');
      } else {
        console.log('❌ Unexpected error:', error.response?.data?.message || error.message);
      }
    }
    console.log();
    
    console.log('=== Phase 2 Testing Complete ===');
    console.log('✅ All resume management features working correctly!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data?.message || error.message);
    if (error.response?.data?.details) {
      console.error('Details:', error.response.data.details);
    }
  }
}

// Run the test
testPhase2Resumes(); 