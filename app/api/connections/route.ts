import { type NextRequest, NextResponse } from "next/server"
import { readDB, writeDB } from "@/lib/db"
import { getUserFromRequest, type User } from "@/lib/auth"

interface Connection {
  id: string
  user_id: string
  connected_user_id: string
  status: "pending" | "accepted" | "rejected"
  created_at: string
  updated_at: string
}

export async function GET(request: NextRequest) {
  try {
    const auth = getUserFromRequest(request)
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const connections = await readDB<Connection>("connections")
    const users = await readDB<User>("users")

    // Get accepted connections for the user
    const userConnections = connections.filter(
      (conn) => (conn.user_id === auth.userId || conn.connected_user_id === auth.userId) && conn.status === "accepted",
    )

    // Get connected user details
    const connectedUsers = userConnections
      .map((conn) => {
        const connectedUserId = conn.user_id === auth.userId ? conn.connected_user_id : conn.user_id
        const user = users.find((u) => u.id === connectedUserId)

        return user
          ? {
              id: user.id,
              name: user.name,
              username: user.username,
              title: user.title,
              company: user.company,
              location: user.location,
              avatar_url: user.avatar_url,
              skills: user.skills,
            }
          : null
      })
      .filter(Boolean)

    return NextResponse.json({ connections: connectedUsers })
  } catch (error) {
    console.error("Get connections error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = getUserFromRequest(request)
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { user_id } = await request.json()
    if (!user_id) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    const connections = await readDB<Connection>("connections")

    // Check if connection already exists
    const existingConnection = connections.find(
      (conn) =>
        (conn.user_id === auth.userId && conn.connected_user_id === user_id) ||
        (conn.user_id === user_id && conn.connected_user_id === auth.userId),
    )

    if (existingConnection) {
      if (existingConnection.status === "accepted") {
        // Disconnect
        const updatedConnections = connections.filter((conn) => conn.id !== existingConnection.id)
        await writeDB("connections", updatedConnections)

        return NextResponse.json({ connected: false })
      } else {
        return NextResponse.json({ error: "Connection request already exists" }, { status: 409 })
      }
    }

    // Create new connection (auto-accept for demo)
    const newConnection: Connection = {
      id: `conn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      user_id: auth.userId,
      connected_user_id: user_id,
      status: "accepted",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    connections.push(newConnection)
    await writeDB("connections", connections)

    return NextResponse.json({ connected: true })
  } catch (error) {
    console.error("Create connection error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
