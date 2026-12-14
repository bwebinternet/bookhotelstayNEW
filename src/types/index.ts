export interface SearchParams {
  destination: string
  placeId?: string
  latitude?: number
  longitude?: number
  countryCode?: string
  checkIn: string
  checkOut: string
  adults: number
  children?: number
  rooms: number
  currency?: string
}

export interface Place {
  placeId: string
  displayName: string
  formattedAddress?: string
  types?: string[]
  latitude?: number
  longitude?: number
  countryCode?: string
}

export interface HotelImage {
  url: string
  caption?: string
  category?: string
}

export interface HotelAmenity {
  code: string
  name: string
}

export interface Hotel {
  hotelId: string
  name: string
  starRating?: number
  address?: string
  city?: string
  country?: string
  latitude?: number
  longitude?: number
  description?: string
  images?: HotelImage[]
  amenities?: HotelAmenity[]
  reviewScore?: number
  reviewCount?: number
  chainName?: string
  hotelType?: string
}

export interface Rate {
  rateId: string
  name: string
  boardName: string
  boardCode?: string
  mappedRoomId?: number
  retailRate: {
    total: Array<{ amount: number; currency: string }>
    taxesAndFees?: Array<{ included: boolean; amount?: number }>
  }
  cancellationPolicies?: {
    refundableTag: "RFN" | "NRF" | "PNRF"
    cancelPolicyInfos?: Array<{
      cancelTime: string
      amount?: number
      percent?: number
    }>
  }
  roomDescription?: string
  maxOccupancy?: number
}

export interface RoomType {
  offerId: string
  rates: Rate[]
}

export interface HotelSearchResult {
  hotelId: string
  name?: string
  starRating?: number
  address?: string
  city?: string
  country?: string
  latitude?: number
  longitude?: number
  images?: HotelImage[]
  reviewScore?: number
  reviewCount?: number
  roomTypes: RoomType[]
  lowestPrice?: number
  currency?: string
}

export interface PrebookResponse {
  prebookId: string
  offerId: string
  hotelId: string
  price: number
  commission?: number
  currency: string
  transactionId: string
  secretKey: string
  paymentTypes: string[]
  roomTypes: RoomType[]
  hotel?: Hotel
}

export interface BookingRequest {
  prebookId: string
  holder: {
    firstName: string
    lastName: string
    email: string
    phone?: string
  }
  guests: Array<{
    occupancyNumber: number
    firstName: string
    lastName: string
    email: string
  }>
  payment: {
    method: string
    transactionId: string
  }
  clientReference?: string
}

export interface Booking {
  bookingId: string
  status: string
  hotelConfirmationCode?: string
  holder: {
    firstName: string
    lastName: string
    email: string
  }
  hotel: {
    hotelId: string
    name: string
    address?: string
    city?: string
  }
  checkIn: string
  checkOut: string
  rooms: number
  guests: number
  totalPrice: number
  currency: string
  createdAt: string
}

export interface ApiError {
  code: number
  description: string
  message: string
}

export interface ApiResponse<T> {
  data: T
  error?: ApiError
  guestLevel?: number
  sandbox?: boolean
}