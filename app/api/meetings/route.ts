import { type NextRequest, NextResponse } from "next/server"
import { readDB, create } from "@/lib/db"
import { getUserFromRequest } from "@/lib/auth"

interface Meeting {
  id: string
  title: string
  description: string
  date: string
  time: string
  duration: number
  participants: string[]
  status: "upcoming" | "live" | "completed"
  meeting_link: string
  created_by: string
  created_at: string
  started_at?: string
  ended_at?: string
  recording_url?: string
  notes?: string
}

export async function GET(request: NextRequest) {
  try {
    const auth = getUserFromRequest(request)
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const meetings = await readDB<Meeting>("meetings")

    // Filter meetings for current user (created by them or they're a participant)
    const userMeetings = meetings.filter(
      (meeting) => meeting.created_by === auth.userId || meeting.participants.includes(auth.userId),
    )

    return NextResponse.json({ meetings: userMeetings })
  } catch (error) {
    console.error("Get meetings error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = getUserFromRequest(request)
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { title, description, date, time, duration, participants } = await request.json()

    if (!title || !date || !time) {
      return NextResponse.json({ error: "Title, date, and time are required" }, { status: 400 })
    }

    const newMeeting: Meeting = {
      id: `meeting_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title,
      description: description || "",
      date,
      time,
      duration: duration || 60,
      participants: participants || [],
      status: "upcoming",
      meeting_link: `https://devconnect.meet/${Date.now()}`,
      created_by: auth.userId,
      created_at: new Date().toISOString(),
    }

    await create("meetings", newMeeting)

    return NextResponse.json({ meeting: newMeeting })
  } catch (error) {
    console.error("Create meeting error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
