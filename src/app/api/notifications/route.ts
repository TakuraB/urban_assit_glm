import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { NotificationType } from "@prisma/client"
import { z } from "zod"

const createNotificationSchema = z.object({
  userId: z.string(),
  type: z.enum(["BOOKING_REQUEST", "BOOKING_ACCEPTED", "BOOKING_DECLINED", "BOOKING_CANCELLED", "BOOKING_COMPLETED", "PAYMENT_RECEIVED", "MESSAGE_RECEIVED", "REVIEW_RECEIVED", "SYSTEM_ALERT"]),
  title: z.string().min(1),
  message: z.string().min(1),
  relatedId: z.string().optional(),
  relatedType: z.string().optional(),
})

const markAsReadSchema = z.object({
  notificationIds: z.array(z.string()),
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
    const { userId, type, title, message, relatedId, relatedType } = createNotificationSchema.parse(body)

    // Check if user has permission to create notifications
    if (session.user.role !== "ADMIN" && session.user.role !== "MODERATOR" && session.user.id !== userId) {
      return NextResponse.json(
        { error: "Unauthorized to create notifications for this user" },
        { status: 403 }
      )
    }

    // Create notification
    const notification = await db.notification.create({
      data: {
        userId,
        type: type as NotificationType,
        title,
        message,
        relatedId,
        relatedType,
        isRead: false,
      },
    })

    // TODO: Send real-time notification via Socket.io if user is online
    // TODO: Send email notification if enabled

    return NextResponse.json(
      { message: "Notification created successfully", notification },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Create notification error:", error)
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
    const unreadOnly = searchParams.get("unreadOnly") === "true"
    const type = searchParams.get("type")
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : undefined
    const userId = session.user.id

    let whereClause: any = { userId }

    if (unreadOnly) {
      whereClause.isRead = false
    }

    if (type && type !== "all") {
      whereClause.type = type
    }

    const notifications = await db.notification.findMany({
      where: whereClause,
      orderBy: {
        createdAt: "desc"
      },
      take: limit,
    })

    // Count unread notifications
    const unreadCount = await db.notification.count({
      where: {
        userId,
        isRead: false,
      },
    })

    return NextResponse.json({ 
      notifications, 
      unreadCount,
      totalCount: notifications.length 
    })
  } catch (error) {
    console.error("Get notifications error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { notificationIds } = markAsReadSchema.parse(body)
    const userId = session.user.id

    // Mark notifications as read
    const result = await db.notification.updateMany({
      where: {
        id: {
          in: notificationIds,
        },
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    })

    return NextResponse.json(
      { 
        message: `${result.count} notifications marked as read`,
        updatedCount: result.count 
      },
      { status: 200 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Mark notifications as read error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(req.url)
    const notificationId = searchParams.get("id")
    const userId = session.user.id

    if (!notificationId) {
      return NextResponse.json(
        { error: "Notification ID is required" },
        { status: 400 }
      )
    }

    // Delete notification
    const result = await db.notification.deleteMany({
      where: {
        id: notificationId,
        userId,
      },
    })

    if (result.count === 0) {
      return NextResponse.json(
        { error: "Notification not found or access denied" },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { message: "Notification deleted successfully" },
      { status: 200 }
    )
  } catch (error) {
    console.error("Delete notification error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}