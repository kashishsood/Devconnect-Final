import { type NextRequest, NextResponse } from "next/server"
import { create, findOne } from "@/lib/db"
import { getUserFromRequest, type User } from "@/lib/auth"

interface Comment {
  id: string
  post_id: string
  user_id: string
  content: string
  created_at: string
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = getUserFromRequest(request)
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { content } = await request.json()
    if (!content) {
      return NextResponse.json({ error: "Content is required" }, { status: 400 })
    }

    const postId = params.id
    const newComment: Comment = {
      id: `comment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      post_id: postId,
      user_id: auth.userId,
      content,
      created_at: new Date().toISOString(),
    }

    await create("comments", newComment)

    // Get user info for response
    const user = await findOne<User>("users", auth.userId)
    const commentWithUser = {
      ...newComment,
      user: {
        id: user!.id,
        name: user!.name,
        username: user!.username,
        avatar_url: user!.avatar_url,
        title: user!.title,
      },
      likes_count: 0,
      is_liked: false,
    }

    return NextResponse.json({ comment: commentWithUser })
  } catch (error) {
    console.error("Create comment error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
