import { NextRequest, NextResponse } from "next/server"
import { createBooking } from "@/lib/liteapi"
import type { BookingRequest } from "@/types"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const bookingRequest: BookingRequest = {
      prebookId: body.prebookId,
      holder: {
        firstName: body.holder.firstName,
        lastName: body.holder.lastName,
        email: body.holder.email,
        phone: body.holder.phone,
      },
      guests: body.guests.map((guest: { occupancyNumber: number; firstName: string; lastName: string; email: string }) => ({
        occupancyNumber: guest.occupancyNumber,
        firstName: guest.firstName,
        lastName: guest.lastName,
        email: guest.email,
      })),
      payment: {
        method: body.payment.method,
        transactionId: body.payment.transactionId,
      },
      clientReference: body.clientReference,
    }

    if (!bookingRequest.prebookId) {
      return NextResponse.json(
        { error: "prebookId is required" },
        { status: 400 }
      )
    }

    const booking = await createBooking(bookingRequest)
    return NextResponse.json({ data: booking })
  } catch (error) {
    console.error("Booking error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create booking" },
      { status: 500 }
    )
  }
}