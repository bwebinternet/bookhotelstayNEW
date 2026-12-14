"use client"

import { useEffect, useState, useCallback, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { ArrowUpDown, LayoutGrid, List } from "lucide-react"
import { SearchForm } from "@/components/search/search-form"
import { HotelCard } from "@/components/hotels/hotel-card"
import { HotelFilters, type FilterValues } from "@/components/hotels/hotel-filters"
import { HotelListSkeleton } from "@/components/hotels/hotel-skeleton"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { HotelSearchResult } from "@/types"

function HotelsContent() {
  const searchParams = useSearchParams()
  const [hotels, setHotels] = useState<HotelSearchResult[]>([])
  const [filteredHotels, setFilteredHotels] = useState<HotelSearchResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState<FilterValues>({})
  const [sortBy, setSortBy] = useState<string>("price_asc")
  const [viewMode, setViewMode] = useState<"list" | "grid">("list")

  const destination = searchParams.get("destination") || ""
  const placeId = searchParams.get("placeId") || ""
  const checkIn = searchParams.get("checkIn") || ""
  const checkOut = searchParams.get("checkOut") || ""
  const adults = searchParams.get("adults") || "2"
  const rooms = searchParams.get("rooms") || "1"

  const searchHotels = useCallback(async () => {
    if (!checkIn || !checkOut || (!destination && !placeId)) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/hotels/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination,
          placeId,
          checkIn,
          checkOut,
          adults: parseInt(adults),
          rooms: parseInt(rooms),
          currency: "USD",
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to search hotels")
      }

      setHotels(data.data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }, [destination, placeId, checkIn, checkOut, adults, rooms])

  useEffect(() => {
    searchHotels()
  }, [searchHotels])

  useEffect(() => {
    let result = [...hotels]

    if (filters.priceMin !== undefined) {
      result = result.filter(
        (h) => h.lowestPrice !== undefined && h.lowestPrice >= filters.priceMin!
      )
    }
    if (filters.priceMax !== undefined) {
      result = result.filter(
        (h) => h.lowestPrice !== undefined && h.lowestPrice <= filters.priceMax!
      )
    }
    if (filters.starRating && filters.starRating.length > 0) {
      result = result.filter(
        (h) => h.starRating !== undefined && filters.starRating!.includes(h.starRating)
      )
    }

    switch (sortBy) {
      case "price_asc":
        result.sort((a, b) => (a.lowestPrice || 0) - (b.lowestPrice || 0))
        break
      case "price_desc":
        result.sort((a, b) => (b.lowestPrice || 0) - (a.lowestPrice || 0))
        break
      case "rating":
        result.sort((a, b) => (b.reviewScore || 0) - (a.reviewScore || 0))
        break
      case "name":
        result.sort((a, b) => (a.name || "").localeCompare(b.name || ""))
        break
    }

    setFilteredHotels(result)
  }, [hotels, filters, sortBy])

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SearchForm
            variant="compact"
            initialValues={{
              destination,
              checkIn: checkIn ? new Date(checkIn) : undefined,
              checkOut: checkOut ? new Date(checkOut) : undefined,
              guests: parseInt(adults),
              rooms: parseInt(rooms),
            }}
          />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="w-full lg:w-72 shrink-0">
            <HotelFilters
              filters={filters}
              onChange={setFilters}
              totalResults={filteredHotels.length}
            />
          </aside>

          <main className="flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Hotels in {destination || "Selected Location"}
                </h1>
                <p className="text-gray-500 mt-1">
                  {filteredHotels.length}{" "}
                  {filteredHotels.length === 1 ? "property" : "properties"} found
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <ArrowUpDown className="h-4 w-4 text-gray-400" />
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="price_asc">Price: Low to High</SelectItem>
                      <SelectItem value="price_desc">Price: High to Low</SelectItem>
                      <SelectItem value="rating">Guest Rating</SelectItem>
                      <SelectItem value="name">Name</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="hidden sm:flex items-center gap-1 border border-gray-200 rounded-lg p-1">
                  <Button
                    variant={viewMode === "list" ? "secondary" : "ghost"}
                    size="sm"
                    className="px-2"
                    onClick={() => setViewMode("list")}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "grid" ? "secondary" : "ghost"}
                    size="sm"
                    className="px-2"
                    onClick={() => setViewMode("grid")}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {loading ? (
              <HotelListSkeleton />
            ) : error ? (
              <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
                <p className="text-red-600 font-medium">{error}</p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={searchHotels}
                >
                  Try Again
                </Button>
              </div>
            ) : filteredHotels.length === 0 ? (
              <div className="bg-gray-100 rounded-xl p-12 text-center">
                <p className="text-gray-600 text-lg">No hotels found</p>
                <p className="text-gray-500 mt-2">
                  Try adjusting your filters or search criteria
                </p>
              </div>
            ) : (
              <div
                className={cn(
                  viewMode === "grid"
                    ? "grid grid-cols-1 md:grid-cols-2 gap-6"
                    : "space-y-6"
                )}
              >
                {filteredHotels.map((hotel) => (
                  <HotelCard
                    key={hotel.hotelId}
                    hotel={hotel}
                    searchParams={{ checkIn, checkOut, adults, rooms }}
                  />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}

export default function HotelsPage() {
  return (
    <Suspense fallback={<HotelListSkeleton />}>
      <HotelsContent />
    </Suspense>
  )
}