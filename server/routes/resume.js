import express from "express"
import Resume from "../models/Resume.js"
import { protect } from "../middleware/auth.js"
import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"

const router = express.Router()

// Middleware to protect routes
router.use(protect)

// @route   POST /api/resume
// @desc    Generate and save resume
// @access  Private
router.post("/", async (req, res) => {
  try {
    const { resumeData, title } = req.body

    // Validation
    if (!resumeData || !resumeData.personalInfo) {
      return res.status(400).json({
        success: false,
        error: "Please provide complete resume data",
      })
    }

    // Create resume document
    const resume = new Resume({
      userId: req.user.id,
      title: title || "My Resume",
      personalInfo: resumeData.personalInfo,
      summary: resumeData.summary,
      experience: resumeData.experience,
      education: resumeData.education,
      skills: resumeData.skills,
      projects: resumeData.projects,
    })

    // Try to generate AI-enhanced content
    try {
      const generatedContent = await generateAIContent(resumeData)
      resume.generatedContent = generatedContent
    } catch (aiError) {
      console.warn("[Resume] AI generation failed, saving without AI content:", aiError.message)
      // Continue without AI content
    }

    await resume.save()

    console.log(`[Resume] Resume saved for user: ${req.user.id}`)

    res.status(201).json({
      success: true,
      message: "Resume saved successfully",
      resume,
    })
  } catch (error) {
    console.error("[Resume Save Error]", error.message)
    res.status(500).json({
      success: false,
      error: error.message || "Error saving resume",
    })
  }
})

// @route   GET /api/resume
// @desc    Get all resumes for current user
// @access  Private
router.get("/", async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user.id }).sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      count: resumes.length,
      resumes,
    })
  } catch (error) {
    console.error("[Resume Fetch Error]", error.message)
    res.status(500).json({
      success: false,
      error: error.message || "Error fetching resumes",
    })
  }
})

// @route   GET /api/resume/:id
// @desc    Get single resume by ID
// @access  Private
router.get("/:id", async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id)

    if (!resume) {
      return res.status(404).json({
        success: false,
        error: "Resume not found",
      })
    }

    // Check if resume belongs to current user
    if (resume.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: "Not authorized to access this resume",
      })
    }

    res.status(200).json({
      success: true,
      resume,
    })
  } catch (error) {
    console.error("[Resume Get Error]", error.message)
    res.status(500).json({
      success: false,
      error: error.message || "Error fetching resume",
    })
  }
})

// @route   PUT /api/resume/:id
// @desc    Update resume
// @access  Private
router.put("/:id", async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id)

    if (!resume) {
      return res.status(404).json({
        success: false,
        error: "Resume not found",
      })
    }

    // Check if resume belongs to current user
    if (resume.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: "Not authorized to update this resume",
      })
    }

    const { resumeData, title } = req.body

    // Update resume fields
    resume.title = title || resume.title
    if (resumeData) {
      resume.personalInfo = resumeData.personalInfo || resume.personalInfo
      resume.summary = resumeData.summary || resume.summary
      resume.experience = resumeData.experience || resume.experience
      resume.education = resumeData.education || resume.education
      resume.skills = resumeData.skills || resume.skills
      resume.projects = resumeData.projects || resume.projects
    }

    resume.updatedAt = new Date()
    await resume.save()

    console.log(`[Resume] Resume updated: ${req.params.id}`)

    res.status(200).json({
      success: true,
      message: "Resume updated successfully",
      resume,
    })
  } catch (error) {
    console.error("[Resume Update Error]", error.message)
    res.status(500).json({
      success: false,
      error: error.message || "Error updating resume",
    })
  }
})

// @route   DELETE /api/resume/:id
// @desc    Delete resume
// @access  Private
router.delete("/:id", async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id)

    if (!resume) {
      return res.status(404).json({
        success: false,
        error: "Resume not found",
      })
    }

    // Check if resume belongs to current user
    if (resume.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: "Not authorized to delete this resume",
      })
    }

    await Resume.findByIdAndDelete(req.params.id)

    console.log(`[Resume] Resume deleted: ${req.params.id}`)

    res.status(200).json({
      success: true,
      message: "Resume deleted successfully",
    })
  } catch (error) {
    console.error("[Resume Delete Error]", error.message)
    res.status(500).json({
      success: false,
      error: error.message || "Error deleting resume",
    })
  }
})

// @route   POST /api/resume/:id/optimize
// @desc    Optimize resume with AI
// @access  Private
router.post("/:id/optimize", async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id)

    if (!resume) {
      return res.status(404).json({
        success: false,
        error: "Resume not found",
      })
    }

    // Check if resume belongs to current user
    if (resume.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: "Not authorized to optimize this resume",
      })
    }

    // Generate AI-enhanced content
    const generatedContent = await generateAIContent({
      personalInfo: resume.personalInfo,
      summary: resume.summary,
      experience: resume.experience,
      education: resume.education,
      skills: resume.skills,
      projects: resume.projects,
    })

    resume.generatedContent = generatedContent
    resume.updatedAt = new Date()
    await resume.save()

    console.log(`[Resume] Resume optimized with AI: ${req.params.id}`)

    res.status(200).json({
      success: true,
      message: "Resume optimized successfully",
      resume,
    })
  } catch (error) {
    console.error("[Resume Optimize Error]", error.message)
    res.status(500).json({
      success: false,
      error: error.message || "Error optimizing resume",
    })
  }
})

// Helper function to generate AI content
async function generateAIContent(resumeData) {
  const generatedContent = {}

  try {
    // Generate optimized summary
    if (resumeData.summary) {
      const summaryPrompt = `Optimize this professional summary for a software developer resume. Make it more compelling and ATS-friendly while keeping it concise (2-3 sentences). Current summary: "${resumeData.summary}". Skills: ${resumeData.skills.join(", ")}. Experience: ${resumeData.experience.map((exp) => exp.title).join(", ")}`

      const { text: optimizedSummary } = await generateText({
        model: openai("gpt-4o-mini"),
        prompt: summaryPrompt,
        system:
          "You are an expert resume writer. Provide only the optimized summary text without any additional formatting or explanations.",
      })

      generatedContent.summary = optimizedSummary.trim()
    }

    // Generate optimized experience descriptions
    if (resumeData.experience && resumeData.experience.length > 0) {
      generatedContent.experience = await Promise.all(
        resumeData.experience.map(async (exp) => {
          if (exp.description && exp.description.trim()) {
            const expPrompt = `Optimize this job description for a ${exp.title} role. Make it more impactful with quantified achievements and action verbs. Keep the bullet point format. Current description: "${exp.description}"`

            const { text: optimizedDesc } = await generateText({
              model: openai("gpt-4o-mini"),
              prompt: expPrompt,
              system:
                "You are an expert resume writer. Provide only the optimized bullet points without any additional formatting or explanations. Keep the bullet point format with • symbols.",
            })

            return optimizedDesc.trim()
          }
          return exp.description
        }),
      )
    }
  } catch (error) {
    console.warn("[Resume AI] Error generating AI content:", error.message)
    throw error
  }

  return generatedContent
}

export default router
