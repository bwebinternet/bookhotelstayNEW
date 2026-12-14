"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Image from "next/image"
import {
  Loader2,
  Check,
  CreditCard,
  User,
  Mail,
  Phone,
  AlertCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { formatCurrency } from "@/lib/utils"
import type { PrebookResponse, Hotel } from "@/types"

function BookingContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [step, setStep] = useState<"loading" | "details" | "payment" | "confirming" | "success" | "error">("loading")
  const [prebookData, setPrebookData] = useState<PrebookResponse | null>(null)
  const [hotelData, setHotelData] = useState<Hotel | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [bookingId, setBookingId] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    specialRequests: "",
  })

  const hotelId = searchParams.get("hotelId")
  const offerId = searchParams.get("offerId")
  const checkIn = searchParams.get("checkIn")
  const checkOut = searchParams.get("checkOut")

  useEffect(() => {
    async function initBooking() {
      if (!offerId || !hotelId) {
        setError("Missing booking information")
        setStep("error")
        return
      }

      try {
        const [prebookRes, hotelRes] = await Promise.all([
          fetch("/api/prebook", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ offerId }),
          }),
          fetch(`/api/hotels/${hotelId}?includeRates=false`),
        ])

        const prebookJson = await prebookRes.json()
        const hotelJson = await hotelRes.json()

        if (!prebookRes.ok) {
          throw new Error(prebookJson.error || "Prebook failed")
        }

        setPrebookData(prebookJson.data)
        setHotelData(hotelJson.data)
        setStep("details")
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to initialize booking")
        setStep("error")
      }
    }

    initBooking()
  }, [offerId, hotelId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prebookData) return

    setStep("confirming")

    try {
      const response = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prebookId: prebookData.prebookId,
          holder: {
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            phone: formData.phone,
          },
          guests: [
            {
              occupancyNumber: 1,
              firstName: formData.firstName,
              lastName: formData.lastName,
              email: formData.email,
            },
          ],
          payment: {
            method: "TRANSACTION_ID",
            transactionId: prebookData.transactionId,
          },
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Booking failed")
      }

      setBookingId(data.data.bookingId)
      setStep("success")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed")
      setStep("error")
    }
  }

  if (step === "loading") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto" />
          <p className="mt-4 text-gray-600">Preparing your booking...</p>
        </div>
      </div>
    )
  }

  if (step === "error") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-8 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Something went wrong
            </h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <Button onClick={() => router.back()}>Go Back</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (step === "success") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-8 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <Check className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Booking Confirmed!
            </h2>
            <p className="text-gray-600 mb-2">
              Your booking has been successfully confirmed.
            </p>
            {bookingId && (
              <p className="text-sm text-gray-500 mb-6">
                Booking ID: <span className="font-mono font-medium">{bookingId}</span>
              </p>
            )}
            <p className="text-sm text-gray-600 mb-6">
              A confirmation email has been sent to {formData.email}
            </p>
            <Button onClick={() => router.push("/")}>Back to Home</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (step === "confirming") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto" />
          <p className="mt-4 text-gray-600">Confirming your booking...</p>
          <p className="mt-2 text-sm text-gray-500">
            Please do not close this page
          </p>
        </div>
      </div>
    )
  }

  const rate = prebookData?.roomTypes?.[0]?.rates?.[0]

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Complete Your Booking</h1>
          <p className="text-gray-600 mt-2">
            Please fill in your details to complete the reservation
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Guest Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">First Name *</Label>
                      <Input
                        id="firstName"
                        value={formData.firstName}
                        onChange={(e) =>
                          setFormData({ ...formData, firstName: e.target.value })
                        }
                        required
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Last Name *</Label>
                      <Input
                        id="lastName"
                        value={formData.lastName}
                        onChange={(e) =>
                          setFormData({ ...formData, lastName: e.target.value })
                        }
                        required
                        className="mt-1.5"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="email">Email Address *</Label>
                    <div className="relative mt-1.5">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        required
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative mt-1.5">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="specialRequests">Special Requests</Label>
                    <textarea
                      id="specialRequests"
                      value={formData.specialRequests}
                      onChange={(e) =>
                        setFormData({ ...formData, specialRequests: e.target.value })
                      }
                      className="mt-1.5 w-full min-h-[100px] rounded-lg border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      placeholder="Any special requests for your stay?"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Payment Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
                    <p className="text-sm text-blue-800">
                      <strong>Sandbox Mode:</strong> This is a test booking. No real
                      payment will be processed. In production, the LiteAPI Payment SDK
                      would be integrated here.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Button type="submit" size="lg" className="w-full">
                Confirm Booking
              </Button>
            </form>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Booking Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {hotelData && (
                  <div className="flex gap-4">
                    {hotelData.images?.[0]?.url && (
                      <div className="relative w-24 h-24 rounded-lg overflow-hidden shrink-0">
                        <Image
                          src={hotelData.images[0].url}
                          alt={hotelData.name || "Hotel"}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {hotelData.name}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {hotelData.city}, {hotelData.country}
                      </p>
                    </div>
                  </div>
                )}

                <div className="border-t border-gray-100 pt-4 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Check-in</span>
                    <span className="font-medium">{checkIn}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Check-out</span>
                    <span className="font-medium">{checkOut}</span>
                  </div>
                  {rate && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Room</span>
                      <span className="font-medium">{rate.name}</span>
                    </div>
                  )}
                </div>

                {rate?.cancellationPolicies?.refundableTag && (
                  <div className="border-t border-gray-100 pt-4">
                    {rate.cancellationPolicies.refundableTag === "RFN" ? (
                      <Badge variant="success">Free Cancellation</Badge>
                    ) : (
                      <Badge variant="destructive">Non-refundable</Badge>
                    )}
                  </div>
                )}

                <div className="border-t border-gray-100 pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-900 font-semibold">Total</span>
                    <span className="text-2xl font-bold text-gray-900">
                      {prebookData &&
                        formatCurrency(prebookData.price, prebookData.currency)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Includes taxes and fees
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      }
    >
      <BookingContent />
    </Suspense>
  )
}