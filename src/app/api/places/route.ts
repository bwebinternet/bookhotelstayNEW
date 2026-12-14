import { NextRequest, NextResponse } from "next/server"
import { searchPlaces } from "@/lib/liteapi"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get("q")

  if (!query || query.length < 2) {
    return NextResponse.json({ data: [] })
  }

  try {
    const places = await searchPlaces(query)
    return NextResponse.json({ data: places })
  } catch (error) {
    console.error("Places search error:", error)
    return NextResponse.json(
      { error: "Failed to search places" },
      { status: 500 }
    )
  }
}