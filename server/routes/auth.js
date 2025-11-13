import express from "express"
import User from "../models/User.js"
import jwt from "jsonwebtoken"
import { protect } from "../middleware/auth.js"

const router = express.Router()

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "7d",
  })
}

// @route   POST /api/auth/signup
// @desc    Register a new user
// @access  Public
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password, bio, skills, profileImage } = req.body

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: "Please provide name, email, and password",
      })
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: "Password must be at least 6 characters",
      })
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: "Email already registered",
      })
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      bio: bio || "",
      skills: skills || [],
      profileImage: profileImage || null,
    })

    // Generate token
    const token = generateToken(user._id)

    console.log(`[Auth] New user registered: ${email}`)

    res.status(201).json({
      success: true,
      token,
      user: user.toJSON(),
    })
  } catch (error) {
    console.error("[Auth Signup Error]", error.message)
    res.status(500).json({
      success: false,
      error: error.message || "Error registering user",
    })
  }
})

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Please provide email and password",
      })
    }

    // Check for user (include password field)
    const user = await User.findOne({ email }).select("+password")

    if (!user) {
      return res.status(401).json({
        success: false,
        error: "Invalid credentials",
      })
    }

    // Check password
    const isMatch = await user.matchPassword(password)

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: "Invalid credentials",
      })
    }

    // Generate token
    const token = generateToken(user._id)

    console.log(`[Auth] User logged in: ${email}`)

    res.status(200).json({
      success: true,
      token,
      user: user.toJSON(),
    })
  } catch (error) {
    console.error("[Auth Login Error]", error.message)
    res.status(500).json({
      success: false,
      error: error.message || "Error logging in",
    })
  }
})

// @route   GET /api/auth/me
// @desc    Get current logged in user
// @access  Private
router.get("/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      })
    }

    res.status(200).json({
      success: true,
      user: user.toJSON(),
    })
  } catch (error) {
    console.error("[Auth Me Error]", error.message)
    res.status(500).json({
      success: false,
      error: error.message || "Error fetching user",
    })
  }
})

// @route   POST /api/auth/logout
// @desc    Logout user (client-side token removal)
// @access  Private
router.post("/logout", protect, (req, res) => {
  console.log(`[Auth] User logged out: ${req.user.id}`)

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  })
})

export default router
