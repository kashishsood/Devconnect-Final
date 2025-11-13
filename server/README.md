# DevConnect Backend Server

A Node.js + Express backend server for the DevConnect application.

## Setup

### Prerequisites
- Node.js 16+ installed
- npm or yarn package manager

### Installation

1. Navigate to the server directory:
\`\`\`bash
cd server
\`\`\`

2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Create a `.env` file based on `.env.example`:
\`\`\`bash
cp .env.example .env
\`\`\`

4. Update `.env` with your configuration if needed.

## Running the Server

### Development Mode (with auto-restart)
\`\`\`bash
npm run dev
\`\`\`

### Production Mode
\`\`\`bash
npm start
\`\`\`

## API Endpoints

### Health Check
- **GET** `/api/health`
- Returns server status and uptime
- Response:
\`\`\`json
{
  "status": "success",
  "message": "Server running",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 123.456
}
\`\`\`

### Status
- **GET** `/api/status`
- Returns API status and version
- Response:
\`\`\`json
{
  "status": "operational",
  "version": "1.0.0",
  "environment": "development"
}
\`\`\`

### Test Endpoint (GET)
- **GET** `/api/test?message=hello`
- Test endpoint with query parameters
- Response:
\`\`\`json
{
  "success": true,
  "message": "hello",
  "receivedAt": "2024-01-15T10:30:00.000Z"
}
\`\`\`

### Test Endpoint (POST)
- **POST** `/api/test`
- Test endpoint with request body
- Body:
\`\`\`json
{
  "data": "your data here"
}
\`\`\`
- Response:
\`\`\`json
{
  "success": true,
  "received": "your data here",
  "processedAt": "2024-01-15T10:30:00.000Z"
}
\`\`\`

## Project Structure

\`\`\`
server/
├── index.js              # Main server file
├── package.json          # Dependencies and scripts
├── nodemon.json          # Nodemon configuration
├── .env.example          # Environment variables template
├── .env                  # Environment variables (local)
└── README.md             # This file
\`\`\`

## Features

- ✅ Express.js server with ES Modules
- ✅ CORS enabled for frontend communication
- ✅ Environment variable support
- ✅ Nodemon for auto-restart in development
- ✅ Request logging middleware
- ✅ Error handling middleware
- ✅ Health check endpoint
- ✅ 404 handler

## Next Steps

- Add authentication routes
- Add database integration
- Add validation middleware
- Add rate limiting
- Add request/response logging
- Add API documentation (Swagger/OpenAPI)

## Troubleshooting

### Port already in use
If port 5000 is already in use, change the PORT in `.env`:
\`\`\`
PORT=5001
\`\`\`

### Nodemon not restarting
Make sure you're running `npm run dev` and that the watched files are being modified.

### CORS errors
Update the `FRONTEND_URL` in `.env` to match your frontend URL.
