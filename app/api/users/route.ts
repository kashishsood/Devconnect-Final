import { type NextRequest, NextResponse } from "next/server"
import { readDB } from "@/lib/db"
import { getUserFromRequest, type User } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const auth = getUserFromRequest(request)
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search")
    const location = searchParams.get("location")
    const skill = searchParams.get("skill")

    const users = await readDB<User>("users")
    const connections = await readDB<{ user_id: string; connected_user_id: string; status: string }>("connections")

    // Get user's connections
    const userConnections = connections
      .filter(
        (conn) =>
          (conn.user_id === auth.userId || conn.connected_user_id === auth.userId) && conn.status === "accepted",
      )
      .map((conn) => (conn.user_id === auth.userId ? conn.connected_user_id : conn.user_id))

    // Filter out current user and apply search filters
    let filteredUsers = users
      .filter((user) => user.id !== auth.userId)
      .map((user) => ({
        id: user.id,
        name: user.name,
        username: user.username,
        title: user.title || "Developer",
        company: user.company || "Unknown Company",
        location: user.location || "Unknown Location",
        avatar_url: user.avatar_url,
        skills: user.skills || [],
        bio: user.bio || "No bio available",
        experience: "3+ years", // Mock data
        isConnected: userConnections.includes(user.id),
      }))

    // Apply search filter
    if (search) {
      const searchLower = search.toLowerCase()
      filteredUsers = filteredUsers.filter(
        (user) =>
          user.name.toLowerCase().includes(searchLower) ||
          user.title.toLowerCase().includes(searchLower) ||
          user.company.toLowerCase().includes(searchLower) ||
          user.location.toLowerCase().includes(searchLower) ||
          user.skills.some((skill) => skill.toLowerCase().includes(searchLower)),
      )
    }

    // Apply location filter
    if (location && location !== "all") {
      filteredUsers = filteredUsers.filter((user) => user.location.toLowerCase().includes(location.toLowerCase()))
    }

    // Apply skill filter
    if (skill && skill !== "all") {
      filteredUsers = filteredUsers.filter((user) =>
        user.skills.some((userSkill) => userSkill.toLowerCase().includes(skill.toLowerCase())),
      )
    }

    return NextResponse.json({ users: filteredUsers })
  } catch (error) {
    console.error("Get users error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
