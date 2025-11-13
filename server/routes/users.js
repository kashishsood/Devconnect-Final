import express from "express"
import User from "../models/User.js"
import { protect } from "../middleware/auth.js"

const router = express.Router()

// @route   GET /api/users/:id
// @desc    Get any user's public profile
// @access  Public
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id)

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
    console.error("[Users Get Error]", error.message)
    res.status(500).json({
      success: false,
      error: error.message || "Error fetching user",
    })
  }
})

// @route   PUT /api/users/update
// @desc    Update current user's profile
// @access  Private
router.put("/update", protect, async (req, res) => {
  try {
    const { name, bio, skills, profileImage } = req.body

    // Validation
    if (name && name.length > 50) {
      return res.status(400).json({
        success: false,
        error: "Name cannot be more than 50 characters",
      })
    }

    if (bio && bio.length > 500) {
      return res.status(400).json({
        success: false,
        error: "Bio cannot be more than 500 characters",
      })
    }

    if (skills && !Array.isArray(skills)) {
      return res.status(400).json({
        success: false,
        error: "Skills must be an array",
      })
    }

    // Update user
    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        ...(name && { name }),
        ...(bio && { bio }),
        ...(skills && { skills }),
        ...(profileImage && { profileImage }),
      },
      { new: true, runValidators: true },
    )

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      })
    }

    console.log(`[Users] Profile updated for user: ${user.email}`)

    res.status(200).json({
      success: true,
      user: user.toJSON(),
    })
  } catch (error) {
    console.error("[Users Update Error]", error.message)
    res.status(500).json({
      success: false,
      error: error.message || "Error updating profile",
    })
  }
})

export default router
