import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { BookingStatus } from "@prisma/client"
import { z } from "zod"

const createBookingSchema = z.object({
  runnerId: z.string(),
  serviceId: z.string(),
  title: z.string().min(1),
  description: z.string().min(1),
  location: z.string().min(1),
  startTime: z.string(),
  endTime: z.string(),
  duration: z.number().min(1),
  totalPrice: z.number().min(0),
})

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "USER") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await req.json()
    const {
      runnerId,
      serviceId,
      title,
      description,
      location,
      startTime,
      endTime,
      duration,
      totalPrice
    } = createBookingSchema.parse(body)

    // Check if runner exists and is active
    const runner = await db.user.findUnique({
      where: { id: runnerId },
      include: { runnerProfile: true }
    })

    if (!runner || runner.role !== "RUNNER") {
      return NextResponse.json(
        { error: "Runner not found" },
        { status: 404 }
      )
    }

    if (!runner.runnerProfile?.isActive) {
      return NextResponse.json(
        { error: "Runner is not currently active" },
        { status: 400 }
      )
    }

    // Check if service exists
    const service = await db.service.findUnique({
      where: { id: serviceId }
    })

    if (!service) {
      return NextResponse.json(
        { error: "Service not found" },
        { status: 404 }
      )
    }

    // Check for booking conflicts
    const existingBooking = await db.booking.findFirst({
      where: {
        runnerId,
        status: {
          in: ["PENDING", "ACCEPTED"]
        },
        OR: [
          {
            AND: [
              { startTime: { lte: startTime } },
              { endTime: { gt: startTime } }
            ]
          },
          {
            AND: [
              { startTime: { lt: endTime } },
              { endTime: { gte: endTime } }
            ]
          },
          {
            AND: [
              { startTime: { gte: startTime } },
              { endTime: { lte: endTime } }
            ]
          }
        ]
      }
    })

    if (existingBooking) {
      return NextResponse.json(
        { error: "Runner is not available during the requested time" },
        { status: 400 }
      )
    }

    // Create the booking
    const booking = await db.booking.create({
      data: {
        userId: session.user.id,
        runnerId,
        serviceId,
        title,
        description,
        location,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        duration,
        totalPrice,
        status: BookingStatus.PENDING,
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

    // TODO: Send notification to runner about new booking request

    return NextResponse.json(
      { message: "Booking created successfully", booking },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Create booking error:", error)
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
    const status = searchParams.get("status")
    const userId = session.user.id
    const userRole = session.user.role

    let whereClause: any = {}

    if (userRole === "USER") {
      whereClause.userId = userId
    } else if (userRole === "RUNNER") {
      whereClause.runnerId = userId
    } else if (userRole === "ADMIN" || userRole === "MODERATOR") {
      // Admins and moderators can see all bookings
    } else {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    if (status && status !== "all") {
      whereClause.status = status
    }

    const bookings = await db.booking.findMany({
      where: whereClause,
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
        },
        payments: {
          select: {
            id: true,
            amount: true,
            status: true,
            createdAt: true
          }
        },
        reviews: {
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    })

    return NextResponse.json({ bookings })
  } catch (error) {
    console.error("Get bookings error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}