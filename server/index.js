import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import { fileURLToPath } from "url"
import { dirname } from "path"
import { createServer } from "http"
import { Server } from "socket.io"
import connectDB from "./config/database.js"
import authRoutes from "./routes/auth.js"
import resumeRoutes from "./routes/resume.js"
import usersRoutes from "./routes/users.js"
import { setupVideoCallHandlers } from "./socket/videoCall.js"

// Load environment variables
dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()
const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
})

const PORT = process.env.PORT || 5000

connectDB()

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`)
  next()
})

// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Server running",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  })
})

// API status route
app.get("/api/status", (req, res) => {
  res.status(200).json({
    status: "operational",
    version: "1.0.0",
    environment: process.env.NODE_ENV || "development",
  })
})

app.use("/api/auth", authRoutes)
app.use("/api/resume", resumeRoutes)
app.use("/api/users", usersRoutes)

// Test route with query parameters
app.get("/api/test", (req, res) => {
  const { message } = req.query
  res.status(200).json({
    success: true,
    message: message || "Test endpoint working",
    receivedAt: new Date().toISOString(),
  })
})

// POST test route
app.post("/api/test", (req, res) => {
  const { data } = req.body
  res.status(200).json({
    success: true,
    received: data,
    processedAt: new Date().toISOString(),
  })
})

io.on("connection", (socket) => {
  console.log(`[Socket.io] User connected: ${socket.id}`)

  // Setup video call handlers
  setupVideoCallHandlers(socket, io)

  socket.on("disconnect", () => {
    console.log(`[Socket.io] User disconnected: ${socket.id}`)
    // Notify other users in the room
    socket.broadcast.emit("user-disconnected", { userId: socket.id })
  })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    status: "error",
    message: "Route not found",
    path: req.path,
  })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err)
  res.status(500).json({
    status: "error",
    message: "Internal server error",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  })
})

// Start server
httpServer.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   DevConnect Server Started            ║
║   Port: ${PORT}                           ║
║   Environment: ${process.env.NODE_ENV || "development"}              ║
║   Health Check: http://localhost:${PORT}/api/health ║
║   WebRTC Ready: Socket.io enabled      ║
╚════════════════════════════════════════╝
  `)
})
