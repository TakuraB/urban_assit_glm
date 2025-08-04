import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { BookingStatus } from "@prisma/client"
import { z } from "zod"

const updateBookingSchema = z.object({
  status: z.enum(["ACCEPTED", "DECLINED", "CANCELLED", "COMPLETED"]).optional(),
  resolution: z.string().optional(),
})

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const bookingId = params.id
    const body = await req.json()
    const { status, resolution } = updateBookingSchema.parse(body)

    // Get the current booking
    const currentBooking = await db.booking.findUnique({
      where: { id: bookingId },
      include: {
        user: true,
        runner: true
      }
    })

    if (!currentBooking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      )
    }

    // Check permissions based on the action
    const userRole = session.user.role
    const userId = session.user.id

    if (status === "ACCEPTED" || status === "DECLINED") {
      // Only runners can accept or decline bookings
      if (userRole !== "RUNNER" || currentBooking.runnerId !== userId) {
        return NextResponse.json(
          { error: "Only the assigned runner can accept or decline bookings" },
          { status: 403 }
        )
      }

      if (currentBooking.status !== "PENDING") {
        return NextResponse.json(
          { error: "Booking is no longer pending" },
          { status: 400 }
        )
      }
    }

    if (status === "CANCELLED") {
      // Users can cancel their own bookings, runners can cancel assigned bookings
      if (userRole === "USER" && currentBooking.userId !== userId) {
        return NextResponse.json(
          { error: "Users can only cancel their own bookings" },
          { status: 403 }
        )
      }

      if (userRole === "RUNNER" && currentBooking.runnerId !== userId) {
        return NextResponse.json(
          { error: "Runners can only cancel their assigned bookings" },
          { status: 403 }
        )
      }

      if (currentBooking.status === "COMPLETED" || currentBooking.status === "CANCELLED") {
        return NextResponse.json(
          { error: "Booking cannot be cancelled" },
          { status: 400 }
        )
      }
    }

    if (status === "COMPLETED") {
      // Only runners can mark bookings as completed
      if (userRole !== "RUNNER" || currentBooking.runnerId !== userId) {
        return NextResponse.json(
          { error: "Only the assigned runner can mark bookings as completed" },
          { status: 403 }
        )
      }

      if (currentBooking.status !== "ACCEPTED") {
        return NextResponse.json(
          { error: "Booking must be accepted before it can be completed" },
          { status: 400 }
        )
      }
    }

    // Update the booking
    const updatedBooking = await db.booking.update({
      where: { id: bookingId },
      data: {
        ...(status && { status: status as BookingStatus }),
        ...(resolution && { 
          // Store resolution in a note field or create a separate table for booking notes
        })
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        runner: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        service: {
          select: {
            id: true,
            name: true,
            category: true
          }
        }
      }
    })

    // TODO: Send notifications based on the status change
    // TODO: Handle payment processing for completed bookings
    // TODO: Update runner stats if booking is completed

    let actionMessage = ""
    switch (status) {
      case "ACCEPTED":
        actionMessage = "Booking accepted successfully"
        break
      case "DECLINED":
        actionMessage = "Booking declined"
        break
      case "CANCELLED":
        actionMessage = "Booking cancelled successfully"
        break
      case "COMPLETED":
        actionMessage = "Booking marked as completed"
        break
      default:
        actionMessage = "Booking updated successfully"
    }

    return NextResponse.json(
      { message: actionMessage, booking: updatedBooking },
      { status: 200 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Update booking error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const bookingId = params.id
    const userRole = session.user.role
    const userId = session.user.id

    const booking = await db.booking.findUnique({
      where: { id: bookingId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            userProfile: true
          }
        },
        runner: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            runnerProfile: true
          }
        },
        service: {
          select: {
            id: true,
            name: true,
            category: true,
            description: true
          }
        },
        payments: {
          select: {
            id: true,
            amount: true,
            status: true,
            createdAt: true,
            stripePaymentIntentId: true
          }
        },
        reviews: {
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
            reviewer: {
              select: {
                id: true,
                name: true,
                avatar: true
              }
            }
          }
        },
        messages: {
          select: {
            id: true,
            content: true,
            createdAt: true,
            sender: {
              select: {
                id: true,
                name: true,
                avatar: true
              }
            }
          },
          orderBy: {
            createdAt: "asc"
          }
        }
      }
    })

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      )
    }

    // Check if user has permission to view this booking
    if (userRole === "USER" && booking.userId !== userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      )
    }

    if (userRole === "RUNNER" && booking.runnerId !== userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      )
    }

    return NextResponse.json({ booking })
  } catch (error) {
    console.error("Get booking error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const bookingId = params.id

    // Check if booking exists
    const booking = await db.booking.findUnique({
      where: { id: bookingId }
    })

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      )
    }

    // Delete related records first (messages, reviews, payments)
    await db.message.deleteMany({
      where: { bookingId }
    })

    await db.review.deleteMany({
      where: { bookingId }
    })

    await db.payment.deleteMany({
      where: { bookingId }
    })

    // Delete the booking
    await db.booking.delete({
      where: { id: bookingId }
    })

    return NextResponse.json(
      { message: "Booking deleted successfully" },
      { status: 200 }
    )
  } catch (error) {
    console.error("Delete booking error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}