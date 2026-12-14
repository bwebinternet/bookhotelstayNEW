import type {
  SearchParams,
  Place,
  Hotel,
  HotelSearchResult,
  PrebookResponse,
  BookingRequest,
  Booking,
  ApiResponse,
} from "@/types"

const API_BASE = "https://api.liteapi.travel/v3.0"
const BOOK_API_BASE = "https://book.liteapi.travel/v3.0"

function getHeaders(): HeadersInit {
  const apiKey = process.env.LITEAPI_API_KEY
  if (!apiKey) {
    throw new Error("LITEAPI_API_KEY environment variable is not set")
  }
  return {
    "X-API-Key": apiKey,
    "Content-Type": "application/json",
    Accept: "application/json",
  }
}

export async function searchPlaces(query: string): Promise<Place[]> {
  const response = await fetch(
    `${API_BASE}/data/places?textQuery=${encodeURIComponent(query)}`,
    { headers: getHeaders(), next: { revalidate: 3600 } }
  )

  if (!response.ok) {
    throw new Error(`Places search failed: ${response.statusText}`)
  }

  const result = await response.json()
  return result.data || []
}

export async function searchHotels(
  params: SearchParams
): Promise<HotelSearchResult[]> {
  const occupancies = Array.from({ length: params.rooms || 1 }, () => ({
    adults: params.adults || 2,
    children: params.children ? [params.children] : [],
  }))

  const body: Record<string, unknown> = {
    checkin: params.checkIn,
    checkout: params.checkOut,
    currency: params.currency || "USD",
    guestNationality: "US",
    occupancies,
    limit: 100,
    includeHotelData: true,
    timeout: 10,
  }

  // LiteAPI requires specific location parameters
  // Priority: lat/long > countryCode > fallback to countryCode CZ for testing
  if (params.latitude && params.longitude) {
    body.latitude = params.latitude
    body.longitude = params.longitude
    body.radius = 50 // 50km radius
  } else if (params.countryCode) {
    body.countryCode = params.countryCode
  } else {
    // Fallback: use a default country code for the destination
    // In production, you'd want to geocode the destination
    body.countryCode = "CZ" // Czech Republic for Prague
  }

  console.log("Search request:", JSON.stringify(body, null, 2))

  const response = await fetch(`${API_BASE}/hotels/rates`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    console.error("API Error:", errorData)
    throw new Error(
      errorData.error?.message || `Hotel search failed: ${response.statusText}`
    )
  }

  const result: ApiResponse<HotelSearchResult[]> = await response.json()
  
  console.log("API Response sample:", JSON.stringify(result.data?.[0], null, 2))
  
  return (result.data || []).map((hotel) => ({
    ...hotel,
    lowestPrice: getLowestPrice(hotel.roomTypes),
    currency: params.currency || "USD",
  }))
}

export async function getHotelDetails(hotelId: string): Promise<Hotel> {
  const response = await fetch(
    `${API_BASE}/data/hotel?hotelId=${encodeURIComponent(hotelId)}`,
    { headers: getHeaders(), next: { revalidate: 86400 } }
  )

  if (!response.ok) {
    throw new Error(`Failed to get hotel details: ${response.statusText}`)
  }

  const result = await response.json()
  return result.data
}

export async function getHotelRates(
  hotelId: string,
  params: Omit<SearchParams, "destination" | "placeId">
): Promise<HotelSearchResult | null> {
  const occupancies = Array.from({ length: params.rooms || 1 }, () => ({
    adults: params.adults || 2,
    children: params.children ? [params.children] : [],
  }))

  const body = {
    hotelIds: [hotelId],
    checkin: params.checkIn,
    checkout: params.checkOut,
    currency: params.currency || "USD",
    guestNationality: "US",
    occupancies,
  }

  const response = await fetch(`${API_BASE}/hotels/rates`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    throw new Error(`Failed to get hotel rates: ${response.statusText}`)
  }

  const result: ApiResponse<HotelSearchResult[]> = await response.json()
  return result.data?.[0] || null
}

export async function getHotelReviews(
  hotelId: string,
  limit: number = 10
): Promise<{ reviews: Array<{ rating: number; text: string; date: string; author: string }>; averageRating: number }> {
  const response = await fetch(
    `${API_BASE}/data/reviews?hotelId=${encodeURIComponent(hotelId)}&limit=${limit}`,
    { headers: getHeaders(), next: { revalidate: 86400 } }
  )

  if (!response.ok) {
    return { reviews: [], averageRating: 0 }
  }

  const result = await response.json()
  return result.data || { reviews: [], averageRating: 0 }
}

export async function prebookRate(offerId: string): Promise<PrebookResponse> {
  const response = await fetch(`${BOOK_API_BASE}/rates/prebook`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      offerId,
      usePaymentSdk: true,
    }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(
      errorData.error?.message || `Prebook failed: ${response.statusText}`
    )
  }

  const result = await response.json()
  return result.data
}

export async function createBooking(
  request: BookingRequest
): Promise<Booking> {
  const response = await fetch(`${BOOK_API_BASE}/rates/book`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(
      errorData.error?.message || `Booking failed: ${response.statusText}`
    )
  }

  const result = await response.json()
  return result.data
}

export async function getBooking(bookingId: string): Promise<Booking> {
  const response = await fetch(
    `${BOOK_API_BASE}/bookings/${encodeURIComponent(bookingId)}`,
    { headers: getHeaders() }
  )

  if (!response.ok) {
    throw new Error(`Failed to get booking: ${response.statusText}`)
  }

  const result = await response.json()
  return result.data
}

function getLowestPrice(roomTypes?: Array<{ rates: Array<{ retailRate: { total: Array<{ amount: number }> } }> }>): number | undefined {
  if (!roomTypes?.length) return undefined

  let lowest: number | undefined

  for (const roomType of roomTypes) {
    for (const rate of roomType.rates) {
      const price = rate.retailRate?.total?.[0]?.amount
      if (price !== undefined && (lowest === undefined || price < lowest)) {
        lowest = price
      }
    }
  }

  return lowest
}