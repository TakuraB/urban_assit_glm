import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { z } from "zod"

const createAvailabilitySchema = z.object({
  startTime: z.string(),
  endTime: z.string(),
  isRecurring: z.boolean().optional().default(false),
  recurringPattern: z.enum(["DAILY", "WEEKLY", "MONTHLY"]).optional(),
  recurringEndDate: z.string().optional(),
})

const updateAvailabilitySchema = z.object({
  id: z.string(),
  isAvailable: z.boolean(),
})

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "RUNNER") {
      return NextResponse.json(
        { error: "Unauthorized - Only runners can manage availability" },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { startTime, endTime, isRecurring, recurringPattern, recurringEndDate } = createAvailabilitySchema.parse(body)
    const runnerId = session.user.id

    // Validate time range
    const start = new Date(startTime)
    const end = new Date(endTime)

    if (start >= end) {
      return NextResponse.json(
        { error: "End time must be after start time" },
        { status: 400 }
      )
    }

    if (start < new Date()) {
      return NextResponse.json(
        { error: "Cannot create availability slots in the past" },
        { status: 400 }
      )
    }

    // Check for overlapping availability slots
    const overlappingSlot = await db.availabilitySlot.findFirst({
      where: {
        runnerId,
        OR: [
          {
            AND: [
              { startTime: { lte: start } },
              { endTime: { gt: start } }
            ]
          },
          {
            AND: [
              { startTime: { lt: end } },
              { endTime: { gte: end } }
            ]
          },
          {
            AND: [
              { startTime: { gte: start } },
              { endTime: { lte: end } }
            ]
          }
        ]
      }
    })

    if (overlappingSlot) {
      return NextResponse.json(
        { error: "This time slot overlaps with an existing availability slot" },
        { status: 400 }
      )
    }

    // Create availability slot(s)
    if (isRecurring && recurringPattern && recurringEndDate) {
      // Handle recurring availability
      const slots = []
      const recurringEnd = new Date(recurringEndDate)
      let currentStart = new Date(start)
      let currentEnd = new Date(end)

      while (currentStart <= recurringEnd) {
        slots.push({
          runnerId,
          startTime: new Date(currentStart),
          endTime: new Date(currentEnd),
          isAvailable: true,
          isRecurring: true,
          recurringPattern,
          recurringEndDate: new Date(recurringEndDate),
        })

        // Move to next occurrence based on pattern
        switch (recurringPattern) {
          case "DAILY":
            currentStart.setDate(currentStart.getDate() + 1)
            currentEnd.setDate(currentEnd.getDate() + 1)
            break
          case "WEEKLY":
            currentStart.setDate(currentStart.getDate() + 7)
            currentEnd.setDate(currentEnd.getDate() + 7)
            break
          case "MONTHLY":
            currentStart.setMonth(currentStart.getMonth() + 1)
            currentEnd.setMonth(currentEnd.getMonth() + 1)
            break
        }
      }

      const createdSlots = await db.availabilitySlot.createMany({
        data: slots,
      })

      return NextResponse.json(
        { 
          message: `${createdSlots.count} recurring availability slots created successfully`,
          count: createdSlots.count 
        },
        { status: 201 }
      )
    } else {
      // Create single availability slot
      const availabilitySlot = await db.availabilitySlot.create({
        data: {
          runnerId,
          startTime: start,
          endTime: end,
          isAvailable: true,
          isRecurring: false,
        },
      })

      return NextResponse.json(
        { message: "Availability slot created successfully", availabilitySlot },
        { status: 201 }
      )
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Create availability error:", error)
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
    const runnerId = searchParams.get("runnerId")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const currentUserId = session.user.id

    let whereClause: any = {}

    // If runnerId is provided, check if user has permission to view
    if (runnerId) {
      if (runnerId === currentUserId || session.user.role === "ADMIN" || session.user.role === "MODERATOR") {
        whereClause.runnerId = runnerId
      } else {
        // Other users can only see available slots
        whereClause.runnerId = runnerId
        whereClause.isAvailable = true
      }
    } else {
      // If no runnerId specified, show current user's slots (if runner)
      if (session.user.role === "RUNNER") {
        whereClause.runnerId = currentUserId
      } else {
        return NextResponse.json(
          { error: "Runner ID is required" },
          { status: 400 }
        )
      }
    }

    // Filter by date range if provided
    if (startDate && endDate) {
      whereClause.startTime = {
        gte: new Date(startDate)
      }
      whereClause.endTime = {
        lte: new Date(endDate)
      }
    }

    const availabilitySlots = await db.availabilitySlot.findMany({
      where: whereClause,
      include: {
        runner: {
          select: {
            id: true,
            name: true,
            avatar: true,
            runnerProfile: {
              select: {
                averageRating: true,
                totalCompletedBookings: true,
              }
            }
          }
        }
      },
      orderBy: {
        startTime: "asc"
      }
    })

    return NextResponse.json({ availabilitySlots })
  } catch (error) {
    console.error("Get availability error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "RUNNER") {
      return NextResponse.json(
        { error: "Unauthorized - Only runners can update availability" },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { id, isAvailable } = updateAvailabilitySchema.parse(body)
    const runnerId = session.user.id

    // Check if the availability slot belongs to the current runner
    const existingSlot = await db.availabilitySlot.findFirst({
      where: {
        id,
        runnerId,
      }
    })

    if (!existingSlot) {
      return NextResponse.json(
        { error: "Availability slot not found or access denied" },
        { status: 404 }
      )
    }

    // Update the availability slot
    const updatedSlot = await db.availabilitySlot.update({
      where: { id },
      data: { isAvailable },
    })

    return NextResponse.json(
      { message: "Availability updated successfully", availabilitySlot: updatedSlot },
      { status: 200 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Update availability error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "RUNNER") {
      return NextResponse.json(
        { error: "Unauthorized - Only runners can delete availability" },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(req.url)
    const slotId = searchParams.get("id")
    const runnerId = session.user.id

    if (!slotId) {
      return NextResponse.json(
        { error: "Slot ID is required" },
        { status: 400 }
      )
    }

    // Check if the availability slot belongs to the current runner
    const existingSlot = await db.availabilitySlot.findFirst({
      where: {
        id: slotId,
        runnerId,
      }
    })

    if (!existingSlot) {
      return NextResponse.json(
        { error: "Availability slot not found or access denied" },
        { status: 404 }
      )
    }

    // Check if there are any bookings during this time
    const conflictingBooking = await db.booking.findFirst({
      where: {
        runnerId,
        status: {
          in: ["PENDING", "ACCEPTED"]
        },
        OR: [
          {
            AND: [
              { startTime: { lte: existingSlot.startTime } },
              { endTime: { gt: existingSlot.startTime } }
            ]
          },
          {
            AND: [
              { startTime: { lt: existingSlot.endTime } },
              { endTime: { gte: existingSlot.endTime } }
            ]
          },
          {
            AND: [
              { startTime: { gte: existingSlot.startTime } },
              { endTime: { lte: existingSlot.endTime } }
            ]
          }
        ]
      }
    })

    if (conflictingBooking) {
      return NextResponse.json(
        { error: "Cannot delete availability slot with existing bookings" },
        { status: 400 }
      )
    }

    // Delete the availability slot
    await db.availabilitySlot.delete({
      where: { id: slotId },
    })

    return NextResponse.json(
      { message: "Availability slot deleted successfully" },
      { status: 200 }
    )
  } catch (error) {
    console.error("Delete availability error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}