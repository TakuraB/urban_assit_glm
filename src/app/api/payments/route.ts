import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { PaymentStatus } from "@prisma/client"
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-12-18.acacia",
})

const createPaymentSchema = {
  bookingId: "",
  amount: 0,
  paymentMethodId: "",
}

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
    const { bookingId, amount, paymentMethodId } = body

    if (!bookingId || !amount || !paymentMethodId) {
      return NextResponse.json(
        { error: "Missing required fields" },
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
      amount: Math.round(amount * 100), // Convert to cents
      currency: "usd",
      payment_method: paymentMethodId,
      confirm: true,
      return_url: `${process.env.NEXT_PUBLIC_BASE_URL}/bookings/${bookingId}`,
      metadata: {
        bookingId: booking.id,
        userId: booking.userId,
        runnerId: booking.runnerId,
      },
    })

    if (paymentIntent.status !== "succeeded") {
      return NextResponse.json(
        { error: "Payment failed", details: paymentIntent.last_payment_error?.message },
        { status: 400 }
      )
    }

    // Create payment record
    const payment = await db.payment.create({
      data: {
        bookingId,
        userId: session.user.id,
        runnerId: booking.runnerId,
        amount,
        stripePaymentIntentId: paymentIntent.id,
        status: PaymentStatus.COMPLETED,
        fee: amount * 0.1, // 10% platform fee
        netAmount: amount * 0.9, // 90% to runner
      },
    })

    // Update booking status to PAID
    await db.booking.update({
      where: { id: bookingId },
      data: { status: "PAID" },
    })

    return NextResponse.json(
      { 
        message: "Payment successful", 
        payment,
        paymentIntent 
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Create payment error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(req.url)
    const bookingId = searchParams.get("bookingId")
    const userId = session.user.id
    const userRole = session.user.role

    let whereClause: any = {}

    if (bookingId) {
      whereClause.bookingId = bookingId
      // Check if user has access to this booking's payments
      const booking = await db.booking.findUnique({
        where: { id: bookingId },
        select: { userId: true, runnerId: true }
      })

      if (!booking || (booking.userId !== userId && booking.runnerId !== userId && userRole !== "ADMIN")) {
        return NextResponse.json(
          { error: "Unauthorized" },
          { status: 403 }
        )
      }
    } else {
      // Filter by user role
      if (userRole === "USER") {
        whereClause.userId = userId
      } else if (userRole === "RUNNER") {
        whereClause.runnerId = userId
      } else if (userRole === "ADMIN") {
        // Admin can see all payments
      } else {
        return NextResponse.json(
          { error: "Unauthorized" },
          { status: 403 }
        )
      }
    }

    const payments = await db.payment.findMany({
      where: whereClause,
      include: {
        booking: {
          select: {
            id: true,
            title: true,
            startTime: true,
            endTime: true,
            status: true,
            service: {
              select: {
                name: true,
                category: true
              }
            }
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        runner: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    })

    return NextResponse.json({ payments })
  } catch (error) {
    console.error("Get payments error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}