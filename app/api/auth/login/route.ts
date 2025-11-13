import { type NextRequest, NextResponse } from "next/server"
import { findByEmail } from "@/lib/db"
import {
  comparePassword,
  generateToken,
  sanitizeUser,
  rateLimit,
  validateEmail,
  sanitizeInput,
  type User,
} from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientIP = request.ip || "unknown"
    if (!rateLimit(`login_${clientIP}`, 10, 300000)) {
      // 10 requests per 5 minutes
      return NextResponse.json({ error: "Too many login attempts. Please try again later." }, { status: 429 })
    }

    const body = await request.json()
    const { email, password } = body

    // Input validation
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    // Sanitize inputs
    const sanitizedEmail = sanitizeInput(email.toLowerCase())

    // Validate email format
    if (!validateEmail(sanitizedEmail)) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 })
    }

    // Find user
    const user = await findByEmail<User>("users", sanitizedEmail)
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    // Verify password
    const isValidPassword = await comparePassword(password, user.password)
    if (!isValidPassword) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    // Generate token
    const token = generateToken(user.id)

    return NextResponse.json({
      user: sanitizeUser(user),
      token,
    })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
