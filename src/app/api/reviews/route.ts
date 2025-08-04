import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { ReviewType } from "@prisma/client"
import { z } from "zod"

const createReviewSchema = z.object({
  bookingId: z.string(),
  rating: z.number().min(1).max(5),
  comment: z.string().min(1).max(1000),
  reviewType: z.enum(["USER_TO_RUNNER", "RUNNER_TO_USER"]).optional().default("USER_TO_RUNNER"),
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
    const { bookingId, rating, comment, reviewType } = createReviewSchema.parse(body)
    const reviewerId = session.user.id

    // Check if booking exists and is completed
    const booking = await db.booking.findUnique({
      where: { id: bookingId },
      include: {
        user: true,
        runner: true,
        reviews: true
      }
    })

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      )
    }

    if (booking.status !== "COMPLETED") {
      return NextResponse.json(
        { error: "Can only review completed bookings" },
        { status: 400 }
      )
    }

    // Check if user is part of the booking
    const isUserInBooking = booking.userId === reviewerId || booking.runnerId === reviewerId
    if (!isUserInBooking) {
      return NextResponse.json(
        { error: "You are not part of this booking" },
        { status: 403 }
      )
    }

    // Check if review type matches user role
    if (reviewType === "USER_TO_RUNNER" && booking.userId !== reviewerId) {
      return NextResponse.json(
        { error: "Only users can review runners" },
        { status: 403 }
      )
    }

    if (reviewType === "RUNNER_TO_USER" && booking.runnerId !== reviewerId) {
      return NextResponse.json(
        { error: "Only runners can review users" },
        { status: 403 }
      )
    }

    // Check if review already exists for this booking and type
    const existingReview = booking.reviews.find(
      review => review.reviewType === reviewType && review.reviewerId === reviewerId
    )

    if (existingReview) {
      return NextResponse.json(
        { error: "You have already reviewed this booking" },
        { status: 400 }
      )
    }

    // Determine the reviewee ID
    const revieweeId = reviewType === "USER_TO_RUNNER" ? booking.runnerId : booking.userId

    // Create the review
    const review = await db.review.create({
      data: {
        bookingId,
        reviewerId,
        revieweeId,
        rating,
        comment,
        reviewType: reviewType as ReviewType,
      },
      include: {
        reviewer: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        reviewee: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        booking: {
          select: {
            id: true,
            title: true,
            service: {
              select: {
                name: true,
                category: true
              }
            }
          }
        }
      }
    })

    // Update the average rating for the reviewee
    const allReviews = await db.review.findMany({
      where: {
        revieweeId,
        reviewType
      }
    })

    const averageRating = allReviews.reduce((sum, review) => sum + review.rating, 0) / allReviews.length

    // Update the appropriate profile with the new average rating
    if (reviewType === "USER_TO_RUNNER") {
      await db.runnerProfile.update({
        where: { userId: revieweeId },
        data: { averageRating }
      })
    } else {
      await db.userProfile.update({
        where: { userId: revieweeId },
        data: { averageRating }
      })
    }

    return NextResponse.json(
      { message: "Review created successfully", review },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Create review error:", error)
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
    const userId = searchParams.get("userId")
    const reviewType = searchParams.get("reviewType")
    const bookingId = searchParams.get("bookingId")

    let whereClause: any = {}

    if (userId) {
      whereClause.revieweeId = userId
    }

    if (reviewType && reviewType !== "all") {
      whereClause.reviewType = reviewType
    }

    if (bookingId) {
      whereClause.bookingId = bookingId
    }

    const reviews = await db.review.findMany({
      where: whereClause,
      include: {
        reviewer: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        reviewee: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        booking: {
          select: {
            id: true,
            title: true,
            service: {
              select: {
                name: true,
                category: true
              }
            },
            createdAt: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    })

    return NextResponse.json({ reviews })
  } catch (error) {
    console.error("Get reviews error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}