"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/hooks/use-auth"
import { formatRelativeTime, getInitials } from "@/lib/utils"
import { Heart, MessageCircle, Share, Code2, ImageIcon, Send, Loader2 } from "lucide-react"

interface Post {
  id: string
  content: string
  type: "text" | "code" | "media"
  media_url?: string
  user: {
    id: string
    name: string
    username: string
    avatar_url?: string
    title?: string
  }
  created_at: string
  is_liked: boolean
  likes_count: number
  comments_count: number
  shares_count: number
  comments: any[]
}

export function Feed() {
  const { user, token } = useAuth()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [newPost, setNewPost] = useState("")
  const [postType, setPostType] = useState<"text" | "code" | "media">("text")
  const [posting, setPosting] = useState(false)

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    try {
      const response = await fetch("/api/posts", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })

      if (response.ok) {
        const data = await response.json()
        setPosts(data.posts || [])
      }
    } catch (error) {
      console.error("Error fetching posts:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreatePost = async () => {
    if (!newPost.trim() || !token) return

    setPosting(true)
    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          content: newPost,
          type: postType,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setPosts([data.post, ...posts])
        setNewPost("")
        setPostType("text")
      }
    } catch (error) {
      console.error("Error creating post:", error)
    } finally {
      setPosting(false)
    }
  }

  const handleLikePost = async (postId: string) => {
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
        setPosts(
          posts.map((post) =>
            post.id === postId ? { ...post, is_liked: data.liked, likes_count: data.likes_count } : post,
          ),
        )
      }
    } catch (error) {
      console.error("Error liking post:", error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Create Post */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={user?.avatar_url || "/placeholder.svg"} />
              <AvatarFallback className="bg-blue-600 text-white">
                {user?.name ? getInitials(user.name) : "U"}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{user?.name}</p>
              <p className="text-sm text-muted-foreground">{user?.title}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="What's on your mind? Share your thoughts, code, or ask a question..."
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            className="min-h-[100px] resize-none"
          />

          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <Button
                variant={postType === "text" ? "default" : "outline"}
                size="sm"
                onClick={() => setPostType("text")}
              >
                Text
              </Button>
              <Button
                variant={postType === "code" ? "default" : "outline"}
                size="sm"
                onClick={() => setPostType("code")}
              >
                <Code2 className="h-4 w-4 mr-1" />
                Code
              </Button>
              <Button
                variant={postType === "media" ? "default" : "outline"}
                size="sm"
                onClick={() => setPostType("media")}
              >
                <ImageIcon className="h-4 w-4 mr-1" />
                Media
              </Button>
            </div>

            <Button
              onClick={handleCreatePost}
              disabled={!newPost.trim() || posting}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {posting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
              Post
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Posts Feed */}
      <div className="space-y-4">
        {posts.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-muted-foreground">
                <Code2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">No posts yet</p>
                <p>Be the first to share something with the community!</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          posts.map((post) => (
            <Card key={post.id} className="fade-in">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={post.user.avatar_url || "/placeholder.svg"} />
                    <AvatarFallback className="bg-blue-600 text-white">{getInitials(post.user.name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{post.user.name}</p>
                      <Badge variant="secondary" className="text-xs">
                        @{post.user.username}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {post.user.title} • {formatRelativeTime(post.created_at)}
                    </p>
                  </div>
                  {post.type === "code" && (
                    <Badge variant="outline" className="gap-1">
                      <Code2 className="h-3 w-3" />
                      Code
                    </Badge>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {post.type === "code" ? (
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                    <pre className="text-sm">
                      <code>{post.content}</code>
                    </pre>
                  </div>
                ) : (
                  <p className="text-foreground whitespace-pre-wrap">{post.content}</p>
                )}

                {post.media_url && (
                  <div className="rounded-lg overflow-hidden">
                    <img
                      src={post.media_url || "/placeholder.svg"}
                      alt="Post media"
                      className="w-full h-auto max-h-96 object-cover"
                    />
                  </div>
                )}

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleLikePost(post.id)}
                      className={post.is_liked ? "text-red-500" : ""}
                    >
                      <Heart className={`h-4 w-4 mr-1 ${post.is_liked ? "fill-current" : ""}`} />
                      {post.likes_count}
                    </Button>

                    <Button variant="ghost" size="sm">
                      <MessageCircle className="h-4 w-4 mr-1" />
                      {post.comments_count}
                    </Button>

                    <Button variant="ghost" size="sm">
                      <Share className="h-4 w-4 mr-1" />
                      {post.shares_count}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
