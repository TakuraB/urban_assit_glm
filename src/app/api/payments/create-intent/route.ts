import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-12-18.acacia",
})

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { bookingId } = body

    if (!bookingId) {
      return NextResponse.json(
        { error: "Booking ID is required" },
        { status: 400 }
      )
    }

    // Check if booking exists and belongs to the user
    const booking = await db.booking.findUnique({
      where: { id: bookingId },
      include: {
        user: true,
        runner: true,
        service: true,
        payments: true
      }
    })

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      )
    }

    if (booking.userId !== session.user.id) {
      return NextResponse.json(
        { error: "Unauthorized - You can only pay for your own bookings" },
        { status: 403 }
      )
    }

    if (booking.status !== "ACCEPTED") {
      return NextResponse.json(
        { error: "Booking must be accepted before payment" },
        { status: 400 }
      )
    }

    // Check if payment already exists
    const existingPayment = booking.payments.find(
      payment => payment.status === "COMPLETED"
    )

    if (existingPayment) {
      return NextResponse.json(
        { error: "Payment already completed for this booking" },
        { status: 400 }
      )
    }

    // Create Stripe payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(booking.totalPrice * 100), // Convert to cents
      currency: "usd",
      payment_method_types: ["card"],
      metadata: {
        bookingId: booking.id,
        userId: booking.userId,
        runnerId: booking.runnerId,
      },
    })

    // Create pending payment record
    const payment = await db.payment.create({
      data: {
        bookingId,
        userId: session.user.id,
        runnerId: booking.runnerId,
        amount: booking.totalPrice,
        stripePaymentIntentId: paymentIntent.id,
        status: "PENDING",
        fee: booking.totalPrice * 0.1, // 10% platform fee
        netAmount: booking.totalPrice * 0.9, // 90% to runner
      },
    })

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      payment,
      amount: booking.totalPrice,
    })
  } catch (error) {
    console.error("Create payment intent error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}