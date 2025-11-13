import { type NextRequest, NextResponse } from "next/server"
import { readDB, writeDB } from "@/lib/db"
import { getUserFromRequest } from "@/lib/auth"

interface Like {
  id: string
  user_id: string
  post_id: string
  created_at: string
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = getUserFromRequest(request)
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const postId = params.id
    const likes = await readDB<Like>("likes")

    // Check if already liked
    const existingLike = likes.find((like) => like.post_id === postId && like.user_id === auth.userId)

    if (existingLike) {
      // Unlike
      const updatedLikes = likes.filter((like) => like.id !== existingLike.id)
      await writeDB("likes", updatedLikes)

      return NextResponse.json({
        liked: false,
        likes_count: updatedLikes.filter((like) => like.post_id === postId).length,
      })
    } else {
      // Like
      const newLike: Like = {
        id: `like_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        user_id: auth.userId,
        post_id: postId,
        created_at: new Date().toISOString(),
      }

      likes.push(newLike)
      await writeDB("likes", likes)

      return NextResponse.json({
        liked: true,
        likes_count: likes.filter((like) => like.post_id === postId).length,
      })
    }
  } catch (error) {
    console.error("Like post error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
