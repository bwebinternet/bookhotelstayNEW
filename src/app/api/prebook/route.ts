import { NextRequest, NextResponse } from "next/server"
import { prebookRate } from "@/lib/liteapi"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { offerId } = body

    if (!offerId) {
      return NextResponse.json(
        { error: "offerId is required" },
        { status: 400 }
      )
    }

    const prebookData = await prebookRate(offerId)
    return NextResponse.json({ data: prebookData })
  } catch (error) {
    console.error("Prebook error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to prebook" },
      { status: 500 }
    )
  }
}