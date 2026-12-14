"use client"

import { useEffect, useState, use, Suspense } from "react"
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  Star,
  MapPin,
  Wifi,
  Car,
  Coffee,
  Dumbbell,
  Wind,
  Utensils,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { formatCurrency, cn } from "@/lib/utils"
import type { Hotel, RoomType } from "@/types"

interface HotelDetailData extends Hotel {
  rates?: RoomType[]
  reviews?: Array<{ rating: number; text: string; date: string; author: string }>
  averageRating?: number
}

const amenityIcons: Record<string, React.ReactNode> = {
  wifi: <Wifi className="h-5 w-5" />,
  parking: <Car className="h-5 w-5" />,
  breakfast: <Coffee className="h-5 w-5" />,
  gym: <Dumbbell className="h-5 w-5" />,
  airconditioning: <Wind className="h-5 w-5" />,
  restaurant: <Utensils className="h-5 w-5" />,
}

function HotelDetailContent({ hotelId }: { hotelId: string }) {
  const searchParams = useSearchParams()
  const [hotel, setHotel] = useState<HotelDetailData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [selectedRoom, setSelectedRoom] = useState<{ offerId: string; rate: RoomType["rates"][0] } | null>(null)

  const checkIn = searchParams.get("checkIn") || ""
  const checkOut = searchParams.get("checkOut") || ""
  const adults = searchParams.get("adults") || "2"
  const rooms = searchParams.get("rooms") || "1"

  useEffect(() => {
    async function fetchHotel() {
      try {
        const params = new URLSearchParams({
          checkIn,
          checkOut,
          adults,
          rooms,
          includeReviews: "true",
        })
        const response = await fetch(`/api/hotels/${hotelId}?${params}`)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch hotel details")
        }

        setHotel(data.data)
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred")
      } finally {
        setLoading(false)
      }
    }

    if (hotelId) {
      fetchHotel()
    }
  }, [hotelId, checkIn, checkOut, adults, rooms])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-96 w-full rounded-2xl mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-48 w-full rounded-xl" />
              <Skeleton className="h-64 w-full rounded-xl" />
            </div>
            <div>
              <Skeleton className="h-96 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !hotel) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg font-medium">{error || "Hotel not found"}</p>
          <Link href="/hotels">
            <Button variant="outline" className="mt-4">
              Back to Search
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const images = hotel.images || []
  const nextImage = () => setCurrentImageIndex((i) => (i + 1) % images.length)
  const prevImage = () => setCurrentImageIndex((i) => (i - 1 + images.length) % images.length)

  return (
    <div className="min-h-screen bg-gray-50">
      {images.length > 0 && (
        <div className="relative h-[50vh] md:h-[60vh]">
          <Image
            src={images[currentImageIndex]?.url || "/placeholder-hotel.jpg"}
            alt={hotel.name || "Hotel"}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent" />
          
          {images.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 hover:bg-white transition-colors shadow-lg"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 hover:bg-white transition-colors shadow-lg"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {images.slice(0, 5).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentImageIndex(i)}
                    className={cn(
                      "w-2 h-2 rounded-full transition-all",
                      i === currentImageIndex ? "bg-white w-6" : "bg-white/50"
                    )}
                  />
                ))}
              </div>
            </>
          )}

          <div className="absolute bottom-8 left-8 right-8">
            <div className="flex items-center gap-2 mb-2">
              {hotel.starRating && (
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: hotel.starRating }).map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
              )}
              {hotel.reviewScore !== undefined && (
                <Badge variant="success" className="bg-green-500 text-white">
                  {hotel.reviewScore.toFixed(1)}
                </Badge>
              )}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              {hotel.name}
            </h1>
            <div className="flex items-center gap-1 text-white/90">
              <MapPin className="h-5 w-5" />
              <span>
                {[hotel.address, hotel.city, hotel.country].filter(Boolean).join(", ")}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {hotel.description && (
              <Card>
                <CardHeader>
                  <CardTitle>About This Hotel</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 leading-relaxed">{hotel.description}</p>
                </CardContent>
              </Card>
            )}

            {hotel.amenities && hotel.amenities.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Amenities</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {hotel.amenities.slice(0, 12).map((amenity) => (
                      <div
                        key={amenity.code}
                        className="flex items-center gap-3 p-3 rounded-lg bg-gray-50"
                      >
                        {amenityIcons[amenity.code.toLowerCase()] || (
                          <Check className="h-5 w-5 text-green-500" />
                        )}
                        <span className="text-sm text-gray-700">{amenity.name}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {hotel.rates && hotel.rates.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Available Rooms</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {hotel.rates.map((roomType) =>
                    roomType.rates.map((rate, rateIndex) => (
                      <div
                        key={`${roomType.offerId}-${rateIndex}`}
                        className={cn(
                          "p-4 rounded-xl border-2 transition-all cursor-pointer",
                          selectedRoom?.offerId === roomType.offerId &&
                            selectedRoom?.rate === rate
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-100 hover:border-gray-200"
                        )}
                        onClick={() => setSelectedRoom({ offerId: roomType.offerId, rate })}
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900">
                              {rate.name || "Standard Room"}
                            </h4>
                            <p className="text-sm text-gray-500 mt-1">
                              {rate.boardName || "Room Only"}
                            </p>
                            <div className="flex items-center gap-4 mt-2">
                              {rate.cancellationPolicies?.refundableTag === "RFN" ? (
                                <Badge variant="success">Free Cancellation</Badge>
                              ) : (
                                <Badge variant="destructive">Non-refundable</Badge>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-gray-900">
                              {formatCurrency(
                                rate.retailRate?.total?.[0]?.amount || 0,
                                rate.retailRate?.total?.[0]?.currency || "USD"
                              )}
                            </p>
                            <p className="text-sm text-gray-500">total</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            )}

            {hotel.reviews && hotel.reviews.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Guest Reviews</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {hotel.reviews.map((review, i) => (
                    <div key={i} className="p-4 rounded-lg bg-gray-50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-900">
                          {review.author || "Guest"}
                        </span>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-medium">{review.rating}</span>
                        </div>
                      </div>
                      <p className="text-gray-600 text-sm">{review.text}</p>
                      {review.date && (
                        <p className="text-xs text-gray-400 mt-2">{review.date}</p>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Book This Hotel</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-lg bg-gray-50 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Check-in</span>
                    <span className="font-medium">{checkIn || "Select dates"}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Check-out</span>
                    <span className="font-medium">{checkOut || "Select dates"}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Guests</span>
                    <span className="font-medium">{adults} Adults</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Rooms</span>
                    <span className="font-medium">{rooms} Room(s)</span>
                  </div>
                </div>

                {selectedRoom ? (
                  <>
                    <div className="p-4 rounded-lg border border-blue-200 bg-blue-50">
                      <p className="font-medium text-gray-900">
                        {selectedRoom.rate.name || "Selected Room"}
                      </p>
                      <p className="text-sm text-gray-500">
                        {selectedRoom.rate.boardName}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 mt-2">
                        {formatCurrency(
                          selectedRoom.rate.retailRate?.total?.[0]?.amount || 0,
                          selectedRoom.rate.retailRate?.total?.[0]?.currency || "USD"
                        )}
                      </p>
                    </div>
                    <Link
                      href={`/booking?hotelId=${hotelId}&offerId=${selectedRoom.offerId}&checkIn=${checkIn}&checkOut=${checkOut}&adults=${adults}&rooms=${rooms}`}
                    >
                      <Button className="w-full" size="lg">
                        Continue to Booking
                      </Button>
                    </Link>
                  </>
                ) : (
                  <div className="p-4 rounded-lg bg-gray-100 text-center">
                    <p className="text-gray-500 text-sm">
                      Select a room above to continue
                    </p>
                  </div>
                )}

                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Check className="h-4 w-4 text-green-500" />
                  <span>Instant confirmation</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <X className="h-4 w-4 text-red-500" />
                  <span>No booking fees</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function HotelDetailPage({
  params,
}: {
  params: Promise<{ hotelId: string }>
}) {
  const { hotelId } = use(params)
  
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      }
    >
      <HotelDetailContent hotelId={hotelId} />
    </Suspense>
  )
}