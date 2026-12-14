"use client"

import Image from "next/image"
import Link from "next/link"
import { Star, MapPin, Wifi, Car, Coffee, Dumbbell } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatCurrency, cn } from "@/lib/utils"
import type { HotelSearchResult } from "@/types"

interface HotelCardProps {
  hotel: HotelSearchResult
  searchParams: {
    checkIn: string
    checkOut: string
    adults: string
    rooms: string
  }
}

const amenityIcons: Record<string, React.ReactNode> = {
  wifi: <Wifi className="h-4 w-4" />,
  parking: <Car className="h-4 w-4" />,
  breakfast: <Coffee className="h-4 w-4" />,
  gym: <Dumbbell className="h-4 w-4" />,
}

export function HotelCard({ hotel, searchParams }: HotelCardProps) {
  const imageUrl = hotel.images?.[0]?.url || "/placeholder-hotel.jpg"
  const lowestRate = hotel.roomTypes?.[0]?.rates?.[0]
  const isRefundable = lowestRate?.cancellationPolicies?.refundableTag === "RFN"

  const detailUrl = `/hotels/${hotel.hotelId}?checkIn=${searchParams.checkIn}&checkOut=${searchParams.checkOut}&adults=${searchParams.adults}&rooms=${searchParams.rooms}`

  return (
    <Card className="overflow-hidden hover:shadow-xl hover:shadow-gray-200/60 transition-all duration-300 group">
      <div className="flex flex-col md:flex-row">
        <div className="relative w-full md:w-80 h-56 md:h-auto shrink-0">
          <Image
            src={imageUrl}
            alt={hotel.name || "Hotel"}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, 320px"
          />
          {isRefundable && (
            <Badge variant="success" className="absolute top-3 left-3">
              Free Cancellation
            </Badge>
          )}
        </div>

        <div className="flex-1 p-5 flex flex-col">
          <div className="flex-1">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                  {hotel.name || "Hotel"}
                </h3>
                {(hotel.city || hotel.address) && (
                  <div className="flex items-center gap-1 mt-1 text-sm text-gray-500">
                    <MapPin className="h-4 w-4" />
                    <span className="line-clamp-1">
                      {[hotel.address, hotel.city, hotel.country]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </div>
                )}
              </div>
              {hotel.starRating && (
                <div className="flex items-center gap-0.5 shrink-0">
                  {Array.from({ length: hotel.starRating }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-yellow-400 text-yellow-400"
                    />
                  ))}
                </div>
              )}
            </div>

            {hotel.reviewScore !== undefined && (
              <div className="flex items-center gap-2 mt-3">
                <div
                  className={cn(
                    "px-2 py-1 rounded-lg text-sm font-semibold text-white",
                    hotel.reviewScore >= 8
                      ? "bg-green-500"
                      : hotel.reviewScore >= 6
                        ? "bg-yellow-500"
                        : "bg-gray-500"
                  )}
                >
                  {hotel.reviewScore.toFixed(1)}
                </div>
                <span className="text-sm text-gray-500">
                  {hotel.reviewScore >= 9
                    ? "Exceptional"
                    : hotel.reviewScore >= 8
                      ? "Excellent"
                      : hotel.reviewScore >= 7
                        ? "Very Good"
                        : hotel.reviewScore >= 6
                          ? "Good"
                          : "Fair"}
                </span>
                {hotel.reviewCount !== undefined && (
                  <span className="text-sm text-gray-400">
                    ({hotel.reviewCount} reviews)
                  </span>
                )}
              </div>
            )}

            <div className="flex items-center gap-3 mt-4">
              {Object.entries(amenityIcons)
                .slice(0, 4)
                .map(([key, icon]) => (
                  <div
                    key={key}
                    className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-600"
                    title={key.charAt(0).toUpperCase() + key.slice(1)}
                  >
                    {icon}
                  </div>
                ))}
            </div>

            {lowestRate && (
              <div className="mt-4 p-3 rounded-lg bg-gray-50">
                <p className="text-sm text-gray-600">
                  {lowestRate.name || "Standard Room"}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {lowestRate.boardName || "Room Only"}
                </p>
              </div>
            )}
          </div>

          <div className="flex items-end justify-between mt-4 pt-4 border-t border-gray-100">
            <div>
              {hotel.lowestPrice !== undefined && (
                <>
                  <p className="text-sm text-gray-500">From</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(hotel.lowestPrice, hotel.currency)}
                  </p>
                  <p className="text-xs text-gray-500">per night</p>
                </>
              )}
            </div>
            <Link href={detailUrl}>
              <Button>View Details</Button>
            </Link>
          </div>
        </div>
      </div>
    </Card>
  )
}