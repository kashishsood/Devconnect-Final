import { type NextRequest, NextResponse } from "next/server"
import { create, findByEmail } from "@/lib/db"
import {
  hashPassword,
  generateToken,
  sanitizeUser,
  rateLimit,
  validateEmail,
  validatePassword,
  validateUsername,
  sanitizeInput,
  type User,
} from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientIP = request.ip || "unknown"
    if (!rateLimit(`register_${clientIP}`, 5, 300000)) {
      // 5 requests per 5 minutes
      return NextResponse.json({ error: "Too many registration attempts. Please try again later." }, { status: 429 })
    }

    const body = await request.json()
    const { name, email, username, password } = body

    // Input validation
    if (!name || !email || !username || !password) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    // Sanitize inputs
    const sanitizedName = sanitizeInput(name)
    const sanitizedEmail = sanitizeInput(email.toLowerCase())
    const sanitizedUsername = sanitizeInput(username.toLowerCase())

    // Validate email format
    if (!validateEmail(sanitizedEmail)) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 })
    }

    // Validate password strength
    if (!validatePassword(password)) {
      return NextResponse.json({ error: "Password must be at least 6 characters long" }, { status: 400 })
    }

    // Validate username format
    if (!validateUsername(sanitizedUsername)) {
      return NextResponse.json(
        { error: "Username must be 3-20 characters and contain only letters, numbers, and underscores" },
        { status: 400 },
      )
    }

    // Check if user already exists
    const existingUser = await findByEmail<User>("users", sanitizedEmail)
    if (existingUser) {
      return NextResponse.json({ error: "User already exists with this email" }, { status: 409 })
    }

    // Hash password
    const hashedPassword = await hashPassword(password)

    // Create user
    const newUser: User = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: sanitizedName,
      email: sanitizedEmail,
      username: sanitizedUsername,
      password: hashedPassword,
      title: "Developer",
      company: "",
      location: "",
      bio: "",
      skills: [],
      avatar_url: `/placeholder.svg?height=100&width=100&text=${sanitizedName.charAt(0).toUpperCase()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    await create("users", newUser)

    // Generate token
    const token = generateToken(newUser.id)

    return NextResponse.json({
      user: sanitizeUser(newUser),
      token,
    })
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
