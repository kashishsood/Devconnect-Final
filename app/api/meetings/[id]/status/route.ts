import { type NextRequest, NextResponse } from "next/server"
import { update } from "@/lib/db"
import { getUserFromRequest } from "@/lib/auth"

interface Meeting {
  id: string
  status: "upcoming" | "live" | "completed"
  started_at?: string
  ended_at?: string
  recording_url?: string
  notes?: string
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = getUserFromRequest(request)
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { status, notes } = await request.json()
    const meetingId = params.id

    const updates: Partial<Meeting> = { status }

    if (status === "live") {
      updates.started_at = new Date().toISOString()
    } else if (status === "completed") {
      updates.ended_at = new Date().toISOString()
      updates.recording_url = `https://devconnect.recordings/${meetingId}`
      if (notes) updates.notes = notes
    }

    const updatedMeeting = await update<Meeting>("meetings", meetingId, updates)
    if (!updatedMeeting) {
      return NextResponse.json({ error: "Meeting not found" }, { status: 404 })
    }

    return NextResponse.json({ meeting: updatedMeeting })
  } catch (error) {
    console.error("Update meeting status error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
