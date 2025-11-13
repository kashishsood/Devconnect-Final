import { type NextRequest, NextResponse } from "next/server"
import { readDB, create, findOne } from "@/lib/db"
import { getUserFromRequest, type User } from "@/lib/auth"

interface Post {
  id: string
  content: string
  type: "text" | "code" | "media"
  media_url?: string
  user_id: string
  created_at: string
  updated_at: string
  likes_count: number
  comments_count: number
  shares_count: number
}

interface PostWithUser extends Post {
  user: {
    id: string
    name: string
    username: string
    avatar_url?: string
    title?: string
  }
  is_liked: boolean
  comments: any[]
}

export async function GET(request: NextRequest) {
  try {
    const auth = getUserFromRequest(request)
    const posts = await readDB<Post>("posts")
    const users = await readDB<User>("users")
    const likes = await readDB<{ id: string; user_id: string; post_id: string }>("likes")
    const comments = await readDB<{
      id: string
      post_id: string
      user_id: string
      content: string
      created_at: string
    }>("comments")

    // Create user lookup
    const userLookup = users.reduce(
      (acc, user) => {
        acc[user.id] = {
          id: user.id,
          name: user.name,
          username: user.username,
          avatar_url: user.avatar_url,
          title: user.title,
        }
        return acc
      },
      {} as Record<string, any>,
    )

    // Enrich posts with user data and interaction info
    const enrichedPosts: PostWithUser[] = posts
      .map((post) => {
        const postLikes = likes.filter((like) => like.post_id === post.id)
        const postComments = comments.filter((comment) => comment.post_id === post.id)
        const isLiked = auth ? postLikes.some((like) => like.user_id === auth.userId) : false

        return {
          ...post,
          user: userLookup[post.user_id] || {
            id: post.user_id,
            name: "Unknown User",
            username: "unknown",
          },
          is_liked: isLiked,
          likes_count: postLikes.length,
          comments_count: postComments.length,
          comments: postComments.map((comment) => ({
            ...comment,
            user: userLookup[comment.user_id],
            likes_count: 0,
            is_liked: false,
          })),
        }
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    return NextResponse.json({ posts: enrichedPosts })
  } catch (error) {
    console.error("Get posts error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = getUserFromRequest(request)
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { content, type, media_url } = await request.json()

    if (!content || !type) {
      return NextResponse.json({ error: "Content and type are required" }, { status: 400 })
    }

    const newPost: Post = {
      id: `post_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      content,
      type,
      media_url: media_url || null,
      user_id: auth.userId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      likes_count: 0,
      comments_count: 0,
      shares_count: 0,
    }

    await create("posts", newPost)

    // Get user info for response
    const user = await findOne<User>("users", auth.userId)
    const postWithUser: PostWithUser = {
      ...newPost,
      user: {
        id: user!.id,
        name: user!.name,
        username: user!.username,
        avatar_url: user!.avatar_url,
        title: user!.title,
      },
      is_liked: false,
      comments: [],
    }

    return NextResponse.json({ post: postWithUser })
  } catch (error) {
    console.error("Create post error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
