import { NextRequest, NextResponse } from "next/server"
import { getHotelDetails, getHotelRates, getHotelReviews } from "@/lib/liteapi"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ hotelId: string }> }
) {
  const { hotelId } = await params
  const searchParams = request.nextUrl.searchParams
  
  const checkIn = searchParams.get("checkIn")
  const checkOut = searchParams.get("checkOut")
  const adults = parseInt(searchParams.get("adults") || "2")
  const rooms = parseInt(searchParams.get("rooms") || "1")
  const currency = searchParams.get("currency") || "USD"
  const includeRates = searchParams.get("includeRates") !== "false"
  const includeReviews = searchParams.get("includeReviews") === "true"

  try {
    const [hotelDetails, reviews] = await Promise.all([
      getHotelDetails(hotelId),
      includeReviews ? getHotelReviews(hotelId) : Promise.resolve(null),
    ])

    let rates = null
    if (includeRates && checkIn && checkOut) {
      rates = await getHotelRates(hotelId, {
        checkIn,
        checkOut,
        adults,
        rooms,
        currency,
      })
    }

    return NextResponse.json({
      data: {
        ...hotelDetails,
        rates: rates?.roomTypes || [],
        reviews: reviews?.reviews || [],
        averageRating: reviews?.averageRating,
      },
    })
  } catch (error) {
    console.error("Hotel details error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to get hotel details" },
      { status: 500 }
    )
  }
}