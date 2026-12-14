"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
import { format, addDays } from "date-fns"
import { CalendarIcon, MapPin, Users, Search, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn, formatDateForAPI } from "@/lib/utils"
import type { Place } from "@/types"

interface SearchFormProps {
  variant?: "hero" | "compact"
  initialValues?: {
    destination?: string
    checkIn?: Date
    checkOut?: Date
    guests?: number
    rooms?: number
  }
}

export function SearchForm({ variant = "hero", initialValues }: SearchFormProps) {
  const router = useRouter()
  const [destination, setDestination] = useState(initialValues?.destination || "")
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)
  const [places, setPlaces] = useState<Place[]>([])
  const [showPlaces, setShowPlaces] = useState(false)
  const [loadingPlaces, setLoadingPlaces] = useState(false)
  const [checkIn, setCheckIn] = useState<Date | undefined>(
    initialValues?.checkIn || addDays(new Date(), 1)
  )
  const [checkOut, setCheckOut] = useState<Date | undefined>(
    initialValues?.checkOut || addDays(new Date(), 3)
  )
  const [guests, setGuests] = useState(initialValues?.guests?.toString() || "2")
  const [rooms, setRooms] = useState(initialValues?.rooms?.toString() || "1")
  const [isSearching, setIsSearching] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<NodeJS.Timeout | null>(null)

  const searchPlaces = useCallback(async (query: string) => {
    if (query.length < 2) {
      setPlaces([])
      setShowPlaces(false)
      return
    }

    setLoadingPlaces(true)
    try {
      const response = await fetch(`/api/places?q=${encodeURIComponent(query)}`)
      const data = await response.json()
      setPlaces(data.data || [])
      setShowPlaces(true)
    } catch {
      console.error("Failed to search places")
    } finally {
      setLoadingPlaces(false)
    }
  }, [])

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }
    debounceRef.current = setTimeout(() => {
      searchPlaces(destination)
    }, 300)

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [destination, searchPlaces])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowPlaces(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handlePlaceSelect = (place: Place) => {
    setDestination(place.displayName)
    setSelectedPlace(place)
    setShowPlaces(false)
  }

  const handleSearch = () => {
    if (!destination || !checkIn || !checkOut) return

    setIsSearching(true)
    const params = new URLSearchParams({
      destination: destination,
      ...(selectedPlace?.placeId && { placeId: selectedPlace.placeId }),
      checkIn: formatDateForAPI(checkIn),
      checkOut: formatDateForAPI(checkOut),
      adults: guests,
      rooms: rooms,
    })

    router.push(`/hotels?${params.toString()}`)
  }

  const isCompact = variant === "compact"

  return (
    <div
      className={cn(
        "bg-white rounded-2xl shadow-2xl shadow-gray-200/50",
        isCompact ? "p-4" : "p-6 md:p-8"
      )}
    >
      <div
        className={cn(
          "grid gap-4",
          isCompact
            ? "grid-cols-1 md:grid-cols-5"
            : "grid-cols-1 md:grid-cols-2 lg:grid-cols-4"
        )}
      >
        <div className={cn("relative", !isCompact && "md:col-span-2 lg:col-span-1")} ref={searchRef}>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Destination
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              placeholder="Where are you going?"
              value={destination}
              onChange={(e) => {
                setDestination(e.target.value)
                setSelectedPlace(null)
              }}
              className="pl-10"
            />
            {loadingPlaces && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-gray-400" />
            )}
          </div>
          {showPlaces && places.length > 0 && (
            <div className="absolute z-50 mt-1 w-full bg-white rounded-xl border border-gray-100 shadow-xl max-h-64 overflow-auto">
              {places.map((place) => (
                <button
                  key={place.placeId}
                  type="button"
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors flex items-start gap-3 border-b border-gray-50 last:border-0"
                  onClick={() => handlePlaceSelect(place)}
                >
                  <MapPin className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-gray-900">{place.displayName}</p>
                    {place.formattedAddress && (
                      <p className="text-sm text-gray-500 mt-0.5">
                        {place.formattedAddress}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Check In
          </label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal h-11",
                  !checkIn && "text-gray-400"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4 text-gray-400" />
                {checkIn ? format(checkIn, "MMM d, yyyy") : "Select date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={checkIn}
                onSelect={(date) => {
                  setCheckIn(date)
                  if (date && checkOut && date >= checkOut) {
                    setCheckOut(addDays(date, 1))
                  }
                }}
                disabled={(date) => date < new Date()}
              />
            </PopoverContent>
          </Popover>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Check Out
          </label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal h-11",
                  !checkOut && "text-gray-400"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4 text-gray-400" />
                {checkOut ? format(checkOut, "MMM d, yyyy") : "Select date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={checkOut}
                onSelect={setCheckOut}
                disabled={(date) => date <= (checkIn || new Date())}
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className={cn(!isCompact && "grid grid-cols-2 gap-4")}>
          {!isCompact && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Guests
              </label>
              <Select value={guests} onValueChange={setGuests}>
                <SelectTrigger>
                  <Users className="mr-2 h-4 w-4 text-gray-400" />
                  <SelectValue placeholder="Guests" />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6].map((num) => (
                    <SelectItem key={num} value={num.toString()}>
                      {num} {num === 1 ? "Guest" : "Guests"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className={isCompact ? "hidden md:block" : ""}>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {isCompact ? "Guests / Rooms" : "Rooms"}
            </label>
            {isCompact ? (
              <div className="flex gap-2">
                <Select value={guests} onValueChange={setGuests}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Guests" />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6].map((num) => (
                      <SelectItem key={num} value={num.toString()}>
                        {num} Guest{num > 1 && "s"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={rooms} onValueChange={setRooms}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Rooms" />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map((num) => (
                      <SelectItem key={num} value={num.toString()}>
                        {num} Room{num > 1 && "s"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <Select value={rooms} onValueChange={setRooms}>
                <SelectTrigger>
                  <SelectValue placeholder="Rooms" />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5].map((num) => (
                    <SelectItem key={num} value={num.toString()}>
                      {num} {num === 1 ? "Room" : "Rooms"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>
      </div>

      <div className={cn("mt-6", isCompact && "mt-4")}>
        <Button
          size={isCompact ? "default" : "xl"}
          className="w-full md:w-auto"
          onClick={handleSearch}
          disabled={!destination || !checkIn || !checkOut || isSearching}
        >
          {isSearching ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Searching...
            </>
          ) : (
            <>
              <Search className="mr-2 h-5 w-5" />
              Search Hotels
            </>
          )}
        </Button>
      </div>
    </div>
  )
}