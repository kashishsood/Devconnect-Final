"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { Feed } from "@/components/feed"
import { Profile } from "@/components/profile"
import { AuthModal } from "@/components/auth-modal"
import { useAuth } from "@/hooks/use-auth"
import { Card, CardContent } from "@/components/ui/card"
import { Code2, Users, Calendar, MessageCircle, FileText } from "lucide-react"

// Placeholder components for other tabs
function Meetings() {
  return (
    <Card>
      <CardContent className="text-center py-12">
        <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-lg font-medium mb-2">Meetings</h3>
        <p className="text-muted-foreground">Schedule and manage your developer meetings</p>
      </CardContent>
    </Card>
  )
}

function Network() {
  return (
    <Card>
      <CardContent className="text-center py-12">
        <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-lg font-medium mb-2">Network</h3>
        <p className="text-muted-foreground">Connect with other developers in your field</p>
      </CardContent>
    </Card>
  )
}

function Messages() {
  return (
    <Card>
      <CardContent className="text-center py-12">
        <MessageCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-lg font-medium mb-2">Messages</h3>
        <p className="text-muted-foreground">Chat with your connections</p>
      </CardContent>
    </Card>
  )
}

function ResumeBuilder() {
  return (
    <Card>
      <CardContent className="text-center py-12">
        <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-lg font-medium mb-2">Resume Builder</h3>
        <p className="text-muted-foreground">Create and customize your developer resume</p>
      </CardContent>
    </Card>
  )
}

export default function Home() {
  const [activeTab, setActiveTab] = useState("feed")
  const { showAuthModal, isAuthenticated } = useAuth()

  const renderContent = () => {
    switch (activeTab) {
      case "feed":
        return <Feed />
      case "profile":
        return <Profile />
      case "meetings":
        return <Meetings />
      case "network":
        return <Network />
      case "messages":
        return <Messages />
      case "resume":
        return <ResumeBuilder />
      default:
        return <Feed />
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="flex items-center justify-center gap-2">
            <div className="p-3 bg-blue-600 rounded-lg">
              <Code2 className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold">DevConnect</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-md">
            The professional network for developers. Connect, share, and grow your career.
          </p>
        </div>
        <AuthModal />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
        <main className="flex-1 p-6">
          <div className="max-w-4xl mx-auto">{renderContent()}</div>
        </main>
      </div>
      {showAuthModal && <AuthModal />}
    </div>
  )
}
