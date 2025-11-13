import { type NextRequest, NextResponse } from "next/server"
import { update } from "@/lib/db"
import { getUserFromRequest, sanitizeUser, type User } from "@/lib/auth"

export async function PUT(request: NextRequest) {
  try {
    const auth = getUserFromRequest(request)
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const updates = await request.json()

    // Remove sensitive fields
    delete updates.id
    delete updates.email
    delete updates.password
    delete updates.created_at

    // Add updated timestamp
    updates.updated_at = new Date().toISOString()

    const updatedUser = await update<User>("users", auth.userId, updates)
    if (!updatedUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({
      user: sanitizeUser(updatedUser),
    })
  } catch (error) {
    console.error("Update profile error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
