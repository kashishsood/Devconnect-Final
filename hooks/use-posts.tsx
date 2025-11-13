"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { useAuth } from "./use-auth"

interface Comment {
  id: string
  content: string
  created_at: string
  user: {
    id: string
    name: string
    username: string
    avatar_url?: string
    title?: string
  }
  likes_count: number
  is_liked: boolean
}

interface Post {
  id: string
  content: string
  type: "text" | "code" | "media"
  created_at: string
  likes_count: number
  comments_count: number
  shares_count: number
  user: {
    id: string
    name: string
    username: string
    avatar_url?: string
    title?: string
  }
  media_url?: string
  is_liked: boolean
  comments: Comment[]
}

interface CreatePostData {
  content: string
  type: "text" | "code" | "media"
  media_url?: string | null
}

interface PostsContextType {
  posts: Post[]
  loading: boolean
  createPost: (data: CreatePostData) => Promise<void>
  likePost: (postId: string) => Promise<void>
  sharePost: (postId: string) => Promise<{ success: boolean; method?: string; url?: string; message?: string }>
  addComment: (postId: string, content: string) => Promise<void>
  likeComment: (postId: string, commentId: string) => Promise<void>
  deletePost: (postId: string) => Promise<void>
  getComments: (postId: string) => Comment[]
}

const PostsContext = createContext<PostsContextType | undefined>(undefined)

export function PostsProvider({ children }: { children: React.ReactNode }) {
  const { token } = useAuth()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (token) {
      loadPosts()
    }
  }, [token])

  const loadPosts = async () => {
    try {
      const response = await fetch("/api/posts", {
        headers: token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {},
      })

      if (response.ok) {
        const data = await response.json()
        setPosts(data.posts)
      }
    } catch (error) {
      console.error("Error loading posts:", error)
    } finally {
      setLoading(false)
    }
  }

  const createPost = async (data: CreatePostData) => {
    if (!token) throw new Error("User not authenticated")

    const response = await fetch("/api/posts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.error || "Failed to create post")
    }

    setPosts((prevPosts) => [result.post, ...prevPosts])
  }

  const likePost = async (postId: string) => {
    if (!token) return

    try {
      const response = await fetch(`/api/posts/${postId}/like`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setPosts((prevPosts) =>
          prevPosts.map((post) =>
            post.id === postId ? { ...post, is_liked: data.liked, likes_count: data.likes_count } : post,
          ),
        )
      }
    } catch (error) {
      console.error("Error liking post:", error)
    }
  }

  const sharePost = async (postId: string) => {
    const post = posts.find((p) => p.id === postId)
    if (!post) return { success: false, message: "Post not found" }

    const postUrl = `${window.location.origin}/post/${postId}`
    const shareData = {
      title: `${post.user.name} on DevConnect`,
      text: post.content.slice(0, 100) + (post.content.length > 100 ? "..." : ""),
      url: postUrl,
    }

    // Try native sharing first
    if (navigator.share) {
      try {
        await navigator.share(shareData)
        return { success: true, method: "native" }
      } catch (error) {
        // User cancelled or error occurred
      }
    }

    // Fallback to clipboard
    try {
      await navigator.clipboard.writeText(postUrl)
      return { success: true, method: "clipboard", message: "Link copied to clipboard!" }
    } catch (error) {
      return { success: false, url: postUrl, message: "Copy this link to share" }
    }
  }

  const addComment = async (postId: string, content: string) => {
    if (!token) throw new Error("User not authenticated")

    try {
      const response = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      })

      if (response.ok) {
        const data = await response.json()
        setPosts((prevPosts) =>
          prevPosts.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  comments: [...post.comments, data.comment],
                  comments_count: post.comments_count + 1,
                }
              : post,
          ),
        )
      }
    } catch (error) {
      console.error("Error adding comment:", error)
    }
  }

  const likeComment = async (postId: string, commentId: string) => {
    // This would need a separate API endpoint for comment likes
    // For now, we'll just update locally
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: post.comments.map((comment) =>
                comment.id === commentId
                  ? {
                      ...comment,
                      is_liked: !comment.is_liked,
                      likes_count: comment.is_liked ? comment.likes_count - 1 : comment.likes_count + 1,
                    }
                  : comment,
              ),
            }
          : post,
      ),
    )
  }

  const deletePost = async (postId: string) => {
    // This would need a DELETE API endpoint
    // For now, we'll just remove locally
    setPosts((prevPosts) => prevPosts.filter((post) => post.id !== postId))
  }

  const getComments = (postId: string) => {
    const post = posts.find((p) => p.id === postId)
    return post?.comments || []
  }

  const value = {
    posts,
    loading,
    createPost,
    likePost,
    sharePost,
    addComment,
    likeComment,
    deletePost,
    getComments,
  }

  return <PostsContext.Provider value={value}>{children}</PostsContext.Provider>
}

export function usePosts() {
  const context = useContext(PostsContext)
  if (context === undefined) {
    throw new Error("usePosts must be used within a PostsProvider")
  }
  return context
}
