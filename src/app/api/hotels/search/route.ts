import { NextRequest, NextResponse } from "next/server"
import { searchHotels } from "@/lib/liteapi"
import type { SearchParams } from "@/types"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const params: SearchParams = {
      destination: body.destination || "",
      placeId: body.placeId,
      latitude: body.latitude,
      longitude: body.longitude,
      countryCode: body.countryCode,
      checkIn: body.checkIn,
      checkOut: body.checkOut,
      adults: body.adults || 2,
      children: body.children || 0,
      rooms: body.rooms || 1,
      currency: body.currency || "USD",
    }

    if (!params.checkIn || !params.checkOut) {
      return NextResponse.json(
        { error: "Check-in and check-out dates are required" },
        { status: 400 }
      )
    }

    if (!params.destination && !params.placeId) {
      return NextResponse.json(
        { error: "Destination or placeId is required" },
        { status: 400 }
      )
    }

    const hotels = await searchHotels(params)
    return NextResponse.json({ data: hotels })
  } catch (error) {
    console.error("Hotel search error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to search hotels" },
      { status: 500 }
    )
  }
}