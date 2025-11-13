"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Home, User, Calendar, Users, MessageCircle, FileText, Code2 } from "lucide-react"

interface SidebarProps {
  activeTab: string
  onTabChange: (tab: string) => void
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const menuItems = [
    { id: "feed", label: "Feed", icon: Home, badge: null },
    { id: "profile", label: "Profile", icon: User, badge: null },
    { id: "network", label: "Network", icon: Users, badge: "12" },
    { id: "meetings", label: "Meetings", icon: Calendar, badge: "2" },
    { id: "messages", label: "Messages", icon: MessageCircle, badge: "5" },
    { id: "resume", label: "Resume Builder", icon: FileText, badge: null },
  ]

  return (
    <aside className="w-64 border-r bg-card h-[calc(100vh-4rem)] sticky top-16">
      <div className="p-4">
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <Button
                key={item.id}
                variant={activeTab === item.id ? "default" : "ghost"}
                className={cn("w-full justify-start gap-3", activeTab === item.id && "bg-blue-600 hover:bg-blue-700")}
                onClick={() => onTabChange(item.id)}
              >
                <Icon className="h-5 w-5" />
                <span className="flex-1 text-left">{item.label}</span>
                {item.badge && (
                  <Badge variant="secondary" className="ml-auto">
                    {item.badge}
                  </Badge>
                )}
              </Button>
            )
          })}
        </nav>

        <div className="mt-8 p-4 bg-muted rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Code2 className="h-4 w-4 text-blue-600" />
            <span className="font-medium text-sm">Quick Stats</span>
          </div>
          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex justify-between">
              <span>Connections</span>
              <span className="font-medium">127</span>
            </div>
            <div className="flex justify-between">
              <span>Posts</span>
              <span className="font-medium">23</span>
            </div>
            <div className="flex justify-between">
              <span>Profile Views</span>
              <span className="font-medium">89</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
