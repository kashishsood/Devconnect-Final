"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Mail, FileText } from "lucide-react"

interface User {
  _id: string
  name: string
  email: string
  bio: string
  skills: string[]
  profileImage: string | null
  createdAt: string
}

interface PublicProfileProps {
  userId: string
}

export function PublicProfile({ userId }: PublicProfileProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/users/${userId}`)
        if (!response.ok) {
          throw new Error("User not found")
        }
        const data = await response.json()
        setUser(data.user)
      } catch (err: any) {
        setError(err.message || "Error loading profile")
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [userId])

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="text-center py-12">
            <div className="animate-pulse space-y-4">
              <div className="h-24 w-24 bg-gray-800 rounded-full mx-auto"></div>
              <div className="h-4 bg-gray-800 rounded w-1/2 mx-auto"></div>
              <div className="h-4 bg-gray-800 rounded w-1/3 mx-auto"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="text-center py-12">
            <p className="text-red-400">{error || "User not found"}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const joinDate = new Date(user.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
  })

  return (
    <div className="max-w-4xl mx-auto p-6 pt-24">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card className="bg-gray-900 border-gray-800">
            <CardContent className="p-6">
              <div className="text-center">
                <Avatar className="h-24 w-24 mx-auto mb-4">
                  <AvatarImage src={user.profileImage || "/placeholder.svg"} alt={user.name} />
                  <AvatarFallback className="bg-blue-600 text-2xl text-white">
                    {user.name?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <h2 className="text-xl font-bold text-white mb-1">{user.name}</h2>
                <p className="text-gray-400 mb-4">Developer</p>

                <div className="space-y-2 text-sm text-gray-400 mb-4">
                  <div className="flex items-center justify-center gap-2">
                    <Mail className="h-4 w-4" />
                    <span>{user.email}</span>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <FileText className="h-4 w-4" />
                    <span>Joined {joinDate}</span>
                  </div>
                </div>

                <Button className="w-full bg-blue-600 hover:bg-blue-700 mb-4">Connect</Button>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <Card className="bg-gray-900 border-gray-800 mt-6">
            <CardContent className="p-6">
              <h3 className="font-semibold text-white mb-4">Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Connections</span>
                  <span className="text-white font-semibold">127</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Posts</span>
                  <span className="text-white font-semibold">23</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Profile Views</span>
                  <span className="text-white font-semibold">1.2k</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white">About</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300">{user.bio || "No bio added yet."}</p>
            </CardContent>
          </Card>

          {/* Skills */}
          {user.skills && user.skills.length > 0 && (
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">Skills & Technologies</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {user.skills.map((skill, index) => (
                    <Badge key={index} variant="secondary" className="bg-blue-600/20 text-blue-400">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
