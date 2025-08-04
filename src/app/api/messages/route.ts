import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { z } from "zod"

const createMessageSchema = z.object({
  bookingId: z.string(),
  content: z.string().min(1),
  receiverId: z.string(),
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
    const { bookingId, content, receiverId } = createMessageSchema.parse(body)
    const senderId = session.user.id

    // Check if booking exists and user is part of it
    const booking = await db.booking.findFirst({
      where: {
        id: bookingId,
        OR: [
          { userId: senderId },
          { runnerId: senderId }
        ]
      }
    })

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found or access denied" },
        { status: 404 }
      )
    }

    // Check if receiver is the other party in the booking
    const receiverIsParticipant = booking.userId === receiverId || booking.runnerId === receiverId
    if (!receiverIsParticipant) {
      return NextResponse.json(
        { error: "Receiver is not part of this booking" },
        { status: 400 }
      )
    }

    // Create the message
    const message = await db.message.create({
      data: {
        bookingId,
        senderId,
        receiverId,
        content,
        isRead: false,
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        receiver: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    })

    // TODO: Emit real-time event via Socket.io

    return NextResponse.json(
      { message: "Message sent successfully", data: message },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Create message error:", error)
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

    if (!bookingId) {
      return NextResponse.json(
        { error: "Booking ID is required" },
        { status: 400 }
      )
    }

    // Check if user is part of the booking
    const booking = await db.booking.findFirst({
      where: {
        id: bookingId,
        OR: [
          { userId: userId },
          { runnerId: userId }
        ]
      }
    })

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found or access denied" },
        { status: 404 }
      )
    }

    // Get messages for this booking
    const messages = await db.message.findMany({
      where: {
        bookingId,
      },
      include: {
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
    })

    // Mark messages as read for the current user
    await db.message.updateMany({
      where: {
        bookingId,
        receiverId: userId,
        isRead: false
      },
      data: {
        isRead: true
      }
    })

    return NextResponse.json({ messages })
  } catch (error) {
    console.error("Get messages error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}