"use client"

import { useState } from "react"
import { Star, ChevronDown, ChevronUp, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export interface FilterValues {
  priceMin?: number
  priceMax?: number
  starRating?: number[]
  amenities?: string[]
  sortBy?: "price_asc" | "price_desc" | "rating" | "name"
}

interface HotelFiltersProps {
  filters: FilterValues
  onChange: (filters: FilterValues) => void
  totalResults?: number
}

const amenityOptions = [
  { value: "wifi", label: "Free WiFi" },
  { value: "parking", label: "Free Parking" },
  { value: "pool", label: "Swimming Pool" },
  { value: "gym", label: "Fitness Center" },
  { value: "spa", label: "Spa" },
  { value: "restaurant", label: "Restaurant" },
  { value: "breakfast", label: "Breakfast Included" },
  { value: "pet_friendly", label: "Pet Friendly" },
]

export function HotelFilters({ filters, onChange, totalResults }: HotelFiltersProps) {
  const [expanded, setExpanded] = useState({
    price: true,
    stars: true,
    amenities: true,
  })

  const toggleExpanded = (section: keyof typeof expanded) => {
    setExpanded((prev) => ({ ...prev, [section]: !prev[section] }))
  }

  const handlePriceChange = (field: "priceMin" | "priceMax", value: string) => {
    const numValue = value ? parseInt(value) : undefined
    onChange({ ...filters, [field]: numValue })
  }

  const handleStarClick = (rating: number) => {
    const currentStars = filters.starRating || []
    const newStars = currentStars.includes(rating)
      ? currentStars.filter((r) => r !== rating)
      : [...currentStars, rating]
    onChange({ ...filters, starRating: newStars.length > 0 ? newStars : undefined })
  }

  const handleAmenityClick = (amenity: string) => {
    const currentAmenities = filters.amenities || []
    const newAmenities = currentAmenities.includes(amenity)
      ? currentAmenities.filter((a) => a !== amenity)
      : [...currentAmenities, amenity]
    onChange({
      ...filters,
      amenities: newAmenities.length > 0 ? newAmenities : undefined,
    })
  }

  const clearFilters = () => {
    onChange({})
  }

  const hasActiveFilters =
    filters.priceMin !== undefined ||
    filters.priceMax !== undefined ||
    (filters.starRating && filters.starRating.length > 0) ||
    (filters.amenities && filters.amenities.length > 0)

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 sticky top-24">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <X className="h-4 w-4 mr-1" />
            Clear all
          </Button>
        )}
      </div>

      {totalResults !== undefined && (
        <p className="text-sm text-gray-500 mb-5">
          {totalResults} {totalResults === 1 ? "property" : "properties"} found
        </p>
      )}

      <div className="space-y-6">
        <div>
          <button
            type="button"
            className="flex items-center justify-between w-full text-left"
            onClick={() => toggleExpanded("price")}
          >
            <Label className="text-sm font-medium cursor-pointer">
              Price Range
            </Label>
            {expanded.price ? (
              <ChevronUp className="h-4 w-4 text-gray-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-gray-400" />
            )}
          </button>
          {expanded.price && (
            <div className="mt-3 flex items-center gap-3">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                  $
                </span>
                <Input
                  type="number"
                  placeholder="Min"
                  value={filters.priceMin || ""}
                  onChange={(e) => handlePriceChange("priceMin", e.target.value)}
                  className="pl-7"
                />
              </div>
              <span className="text-gray-400">-</span>
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                  $
                </span>
                <Input
                  type="number"
                  placeholder="Max"
                  value={filters.priceMax || ""}
                  onChange={(e) => handlePriceChange("priceMax", e.target.value)}
                  className="pl-7"
                />
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-gray-100 pt-5">
          <button
            type="button"
            className="flex items-center justify-between w-full text-left"
            onClick={() => toggleExpanded("stars")}
          >
            <Label className="text-sm font-medium cursor-pointer">
              Star Rating
            </Label>
            {expanded.stars ? (
              <ChevronUp className="h-4 w-4 text-gray-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-gray-400" />
            )}
          </button>
          {expanded.stars && (
            <div className="mt-3 flex flex-wrap gap-2">
              {[5, 4, 3, 2, 1].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => handleStarClick(rating)}
                  className={cn(
                    "flex items-center gap-1 px-3 py-2 rounded-lg border transition-all",
                    filters.starRating?.includes(rating)
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-gray-200 hover:border-gray-300 text-gray-600"
                  )}
                >
                  <Star
                    className={cn(
                      "h-4 w-4",
                      filters.starRating?.includes(rating)
                        ? "fill-blue-500 text-blue-500"
                        : "fill-gray-300 text-gray-300"
                    )}
                  />
                  <span className="text-sm font-medium">{rating}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-gray-100 pt-5">
          <button
            type="button"
            className="flex items-center justify-between w-full text-left"
            onClick={() => toggleExpanded("amenities")}
          >
            <Label className="text-sm font-medium cursor-pointer">
              Amenities
            </Label>
            {expanded.amenities ? (
              <ChevronUp className="h-4 w-4 text-gray-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-gray-400" />
            )}
          </button>
          {expanded.amenities && (
            <div className="mt-3 flex flex-wrap gap-2">
              {amenityOptions.map((amenity) => (
                <Badge
                  key={amenity.value}
                  variant={
                    filters.amenities?.includes(amenity.value)
                      ? "default"
                      : "outline"
                  }
                  className={cn(
                    "cursor-pointer transition-all",
                    filters.amenities?.includes(amenity.value)
                      ? "bg-blue-100 text-blue-700 border-blue-200"
                      : "hover:border-gray-300"
                  )}
                  onClick={() => handleAmenityClick(amenity.value)}
                >
                  {amenity.label}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}