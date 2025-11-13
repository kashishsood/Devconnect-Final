import { NextResponse } from "next/server"
import { createSampleData } from "@/lib/sample-data"

export async function POST() {
  try {
    await createSampleData()
    return NextResponse.json({ message: "Sample data created successfully" })
  } catch (error) {
    console.error("Error creating sample data:", error)
    return NextResponse.json({ error: "Failed to create sample data" }, { status: 500 })
  }
}
