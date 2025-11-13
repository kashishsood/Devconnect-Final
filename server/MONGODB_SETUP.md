# MongoDB Setup Guide

## Prerequisites
- MongoDB Atlas account (free tier available at https://www.mongodb.com/cloud/atlas)
- Node.js and npm installed

## Step 1: Create MongoDB Atlas Account
1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for a free account
3. Create a new project

## Step 2: Create a Cluster
1. Click "Create" to create a new cluster
2. Select the free tier (M0)
3. Choose your preferred region
4. Click "Create Cluster"

## Step 3: Get Connection String
1. Click "Connect" on your cluster
2. Select "Drivers"
3. Choose Node.js and version 4.x or higher
4. Copy the connection string

## Step 4: Configure Environment Variables
1. Copy `.env.example` to `.env`
2. Replace the `MONGODB_URI` with your connection string
3. Replace `username` and `password` with your MongoDB credentials

Example:
\`\`\`
MONGODB_URI=mongodb+srv://myuser:mypassword@cluster0.abc123.mongodb.net/devconnect?retryWrites=true&w=majority
\`\`\`

## Step 5: Start the Server
\`\`\`bash
npm install
npm run dev
\`\`\`

## Troubleshooting

### Connection Refused
- Ensure MongoDB is running
- Check your connection string is correct
- Verify your IP is whitelisted in MongoDB Atlas (Network Access)

### Authentication Failed
- Double-check your username and password
- Ensure special characters in password are URL-encoded
- Verify the user has access to the database

### Timeout Errors
- Check your internet connection
- Verify MongoDB Atlas cluster is running
- Try increasing the serverSelectionTimeoutMS in database.js

## Testing Connection
Once connected, you should see:
\`\`\`
╔════════════════════════════════════════╗
║   MongoDB Connected Successfully       ║
║   Host: cluster0.abc123.mongodb.net
║   Database: devconnect
║   Status: Connected
╚════════════════════════════════════════╝
