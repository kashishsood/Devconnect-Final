# Resume Builder Setup Guide

## Quick Start

### 1. Backend Setup

#### Install Dependencies
\`\`\`bash
cd server
npm install
\`\`\`

#### Configure Environment Variables
\`\`\`bash
cp .env.example .env
\`\`\`

Edit `.env` and add:
- `MONGODB_URI`: Your MongoDB Atlas connection string
- `JWT_SECRET`: A strong secret key for JWT
- `OPENAI_API_KEY`: Your OpenAI API key (optional, for AI features)

#### Start the Server
\`\`\`bash
npm run dev
\`\`\`

The server will start on `http://localhost:5000`

### 2. Frontend Setup

#### Install Dependencies
\`\`\`bash
npm install
\`\`\`

#### Configure Environment Variables
Create `.env.local` in the root directory:
\`\`\`
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_OPENAI_API_KEY=sk-your-api-key-here
\`\`\`

#### Start the Frontend
\`\`\`bash
npm run dev
\`\`\`

The frontend will start on `http://localhost:3000`

## Features

### Resume Management
- Create multiple resume versions
- Save and update resumes
- Delete resumes
- Load previously saved resumes

### AI-Powered Optimization
- Smart summary generation
- Experience description enhancement
- Action verb suggestions
- Quantifiable metrics insertion

### Professional Templates
- Modern (clean, contemporary)
- Classic (traditional professional)
- Creative (bold, eye-catching)
- Minimal (simple, elegant)
- Tech Focus (code-inspired)

### Export Options
- Download as PDF
- Share resume link
- Copy to clipboard

### Cover Letter Generation
- AI-powered generation
- Template fallback
- Customizable by job title and company

## Database Schema

### Resume Collection
\`\`\`javascript
{
  _id: ObjectId,
  userId: ObjectId,           // Reference to User
  title: String,              // Resume title
  personalInfo: {
    name: String,
    email: String,
    phone: String,
    location: String,
    website: String,
    linkedin: String,
    github: String
  },
  summary: String,
  experience: [{
    title: String,
    company: String,
    location: String,
    startDate: String,        // YYYY-MM format
    endDate: String,          // YYYY-MM format
    current: Boolean,
    description: String
  }],
  education: [{
    degree: String,
    school: String,
    location: String,
    graduationDate: String,   // YYYY-MM format
    gpa: String
  }],
  skills: [String],
  projects: [{
    name: String,
    description: String,
    technologies: [String],
    url: String,
    github: String
  }],
  generatedContent: {
    summary: String,          // AI-generated summary
    experience: [String],     // AI-optimized descriptions
    coverLetter: String       // AI-generated cover letter
  },
  createdAt: Date,
  updatedAt: Date
}
\`\`\`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Resume Management
- `POST /api/resume` - Create resume
- `GET /api/resume` - Get all user resumes
- `GET /api/resume/:id` - Get single resume
- `PUT /api/resume/:id` - Update resume
- `DELETE /api/resume/:id` - Delete resume
- `POST /api/resume/:id/optimize` - Optimize with AI

## Troubleshooting

### MongoDB Connection Error
- Verify `MONGODB_URI` is correct
- Check MongoDB Atlas IP whitelist
- Ensure database user has correct permissions

### OpenAI API Error
- Verify `OPENAI_API_KEY` is valid
- Check API key has available credits
- Ensure API key has correct permissions

### CORS Error
- Verify `FRONTEND_URL` in server `.env`
- Check frontend is making requests to correct backend URL
- Ensure backend CORS middleware is configured

### Token Expiration
- Tokens expire after 7 days by default
- User will be redirected to login
- Can be configured via `JWT_EXPIRE` in `.env`

## Production Deployment

### Environment Variables
- Set strong `JWT_SECRET`
- Use production MongoDB URI
- Add valid `OPENAI_API_KEY`
- Set `NODE_ENV=production`

### Security
- Enable HTTPS
- Implement rate limiting
- Add request validation
- Use environment variables for secrets

### Performance
- Enable database indexing
- Implement caching
- Optimize API responses
- Monitor server logs

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation
3. Check server logs for errors
4. Open an issue on GitHub
