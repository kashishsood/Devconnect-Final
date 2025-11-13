# Resume API Documentation

## Overview
The Resume API allows users to create, manage, and optimize their resumes using AI-powered features. Resumes are stored in MongoDB and associated with user accounts.

## Authentication
All resume endpoints require JWT authentication. Include the token in the Authorization header:
\`\`\`
Authorization: Bearer <your_jwt_token>
\`\`\`

## Endpoints

### 1. Create Resume
**POST** `/api/resume`

Creates a new resume for the authenticated user.

**Request Body:**
\`\`\`json
{
  "resumeData": {
    "personalInfo": {
      "name": "John Developer",
      "email": "john@example.com",
      "phone": "+1 (555) 123-4567",
      "location": "San Francisco, CA",
      "website": "https://johndev.com",
      "linkedin": "linkedin.com/in/johndev",
      "github": "github.com/johndev"
    },
    "summary": "Experienced Full Stack Developer...",
    "experience": [
      {
        "title": "Senior Developer",
        "company": "TechCorp",
        "location": "San Francisco, CA",
        "startDate": "2022-01",
        "endDate": "",
        "current": true,
        "description": "• Led development of microservices..."
      }
    ],
    "education": [
      {
        "degree": "Bachelor of Science in Computer Science",
        "school": "University of California",
        "location": "Berkeley, CA",
        "graduationDate": "2020-05",
        "gpa": "3.8"
      }
    ],
    "skills": ["React", "Node.js", "Python", "AWS"],
    "projects": [
      {
        "name": "E-commerce Platform",
        "description": "Built a full-stack e-commerce platform...",
        "technologies": ["React", "Node.js", "PostgreSQL"],
        "url": "https://ecommerce-demo.com",
        "github": "https://github.com/user/project"
      }
    ]
  },
  "title": "My Resume"
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "message": "Resume saved successfully",
  "resume": {
    "_id": "507f1f77bcf86cd799439011",
    "userId": "507f1f77bcf86cd799439010",
    "title": "My Resume",
    "personalInfo": { ... },
    "summary": "...",
    "experience": [ ... ],
    "education": [ ... ],
    "skills": [ ... ],
    "projects": [ ... ],
    "generatedContent": {
      "summary": "AI-optimized summary...",
      "experience": [ ... ],
      "coverLetter": null
    },
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
\`\`\`

### 2. Get All Resumes
**GET** `/api/resume`

Retrieves all resumes for the authenticated user.

**Response:**
\`\`\`json
{
  "success": true,
  "count": 2,
  "resumes": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "My Resume",
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    },
    {
      "_id": "507f1f77bcf86cd799439012",
      "title": "Tech Role Resume",
      "createdAt": "2024-01-14T15:20:00Z",
      "updatedAt": "2024-01-14T15:20:00Z"
    }
  ]
}
\`\`\`

### 3. Get Single Resume
**GET** `/api/resume/:id`

Retrieves a specific resume by ID.

**Response:**
\`\`\`json
{
  "success": true,
  "resume": {
    "_id": "507f1f77bcf86cd799439011",
    "userId": "507f1f77bcf86cd799439010",
    "title": "My Resume",
    "personalInfo": { ... },
    "summary": "...",
    "experience": [ ... ],
    "education": [ ... ],
    "skills": [ ... ],
    "projects": [ ... ],
    "generatedContent": { ... },
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
\`\`\`

### 4. Update Resume
**PUT** `/api/resume/:id`

Updates an existing resume.

**Request Body:**
\`\`\`json
{
  "resumeData": { ... },
  "title": "Updated Resume Title"
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "message": "Resume updated successfully",
  "resume": { ... }
}
\`\`\`

### 5. Delete Resume
**DELETE** `/api/resume/:id`

Deletes a resume.

**Response:**
\`\`\`json
{
  "success": true,
  "message": "Resume deleted successfully"
}
\`\`\`

### 6. Optimize Resume with AI
**POST** `/api/resume/:id/optimize`

Generates AI-optimized content for the resume (summary and experience descriptions).

**Requirements:**
- `OPENAI_API_KEY` environment variable must be set
- Uses GPT-4o-mini model for optimization

**Response:**
\`\`\`json
{
  "success": true,
  "message": "Resume optimized successfully",
  "resume": {
    "_id": "507f1f77bcf86cd799439011",
    "generatedContent": {
      "summary": "Senior Full Stack Developer with 5+ years of expertise...",
      "experience": [
        "• Led development of microservices architecture serving 1M+ users..."
      ]
    },
    "updatedAt": "2024-01-15T10:35:00Z"
  }
}
\`\`\`

## Error Responses

### 400 Bad Request
\`\`\`json
{
  "success": false,
  "error": "Please provide complete resume data"
}
\`\`\`

### 401 Unauthorized
\`\`\`json
{
  "success": false,
  "error": "Invalid or missing authentication token"
}
\`\`\`

### 403 Forbidden
\`\`\`json
{
  "success": false,
  "error": "Not authorized to access this resume"
}
\`\`\`

### 404 Not Found
\`\`\`json
{
  "success": false,
  "error": "Resume not found"
}
\`\`\`

### 500 Internal Server Error
\`\`\`json
{
  "success": false,
  "error": "Error saving resume"
}
\`\`\`

## AI Optimization Features

### Smart Summary Optimization
- Analyzes current summary and user skills
- Generates ATS-friendly, compelling professional summaries
- Keeps content concise (2-3 sentences)

### Experience Description Enhancement
- Adds strong action verbs
- Incorporates quantifiable metrics
- Maintains bullet-point format
- Improves impact and readability

### Fallback Behavior
If AI optimization fails or API key is not configured:
- System falls back to rule-based optimization
- Uses predefined templates and heuristics
- Ensures resume is still enhanced

## Rate Limiting
- No explicit rate limiting implemented
- Recommended: Implement rate limiting in production
- Consider: 10 requests per minute per user

## Best Practices

1. **Save Frequently**: Save your resume after making changes
2. **Use AI Optimization**: Leverage AI features to improve resume quality
3. **Multiple Versions**: Create different resume versions for different roles
4. **Keep Updated**: Regularly update your resume with new experiences
5. **Validate Data**: Ensure all required fields are filled before saving

## Example Usage

### Create and Optimize Resume
\`\`\`javascript
// 1. Create resume
const createResponse = await fetch('http://localhost:5000/api/resume', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    resumeData: { ... },
    title: 'My Resume'
  })
});

const { resume } = await createResponse.json();
const resumeId = resume._id;

// 2. Optimize with AI
const optimizeResponse = await fetch(`http://localhost:5000/api/resume/${resumeId}/optimize`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const { resume: optimizedResume } = await optimizeResponse.json();
console.log('Optimized summary:', optimizedResume.generatedContent.summary);
\`\`\`

## Troubleshooting

### AI Optimization Not Working
- Check if `OPENAI_API_KEY` is set in `.env`
- Verify API key is valid and has available credits
- Check server logs for detailed error messages

### Resume Not Saving
- Ensure all required fields are provided
- Check MongoDB connection
- Verify JWT token is valid

### Unauthorized Access
- Ensure token is included in Authorization header
- Verify token hasn't expired
- Check user ID matches resume owner
