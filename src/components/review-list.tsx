"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Star } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"

interface Review {
  id: string
  rating: number
  comment: string
  createdAt: string
  reviewer: {
    id: string
    name: string
    avatar: string | null
  }
  booking: {
    id: string
    title: string
    service: {
      name: string
      category: string
    }
    createdAt: string
  }
}

interface ReviewListProps {
  userId: string
  reviewType?: "USER_TO_RUNNER" | "RUNNER_TO_USER" | "all"
  limit?: number
}

export function ReviewList({ userId, reviewType = "all", limit }: ReviewListProps) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const params = new URLSearchParams({
          userId,
          reviewType,
        })
        
        if (limit) {
          params.append("limit", limit.toString())
        }

        const response = await fetch(`/api/reviews?${params}`)
        if (response.ok) {
          const data = await response.json()
          setReviews(data.reviews)
        } else {
          setError("Failed to fetch reviews")
        }
      } catch (error) {
        setError("An error occurred while fetching reviews")
      } finally {
        setLoading(false)
      }
    }

    fetchReviews()
  }, [userId, reviewType, limit])

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            }`}
          />
        ))}
        <span className="ml-1 text-sm font-medium">{rating.toFixed(1)}</span>
      </div>
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-3/4" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">{error}</p>
        </CardContent>
      </Card>
    )
  }

  if (reviews.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <Star className="h-12 w-12 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Reviews Yet</h3>
            <p className="text-muted-foreground">
              {reviewType === "all" 
                ? "This user hasn't received any reviews yet." 
                : `No ${reviewType === "USER_TO_RUNNER" ? "runner" : "user"} reviews yet.`
              }
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <Card key={review.id}>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarImage src={review.reviewer.avatar || undefined} />
                  <AvatarFallback>
                    {review.reviewer.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-semibold">{review.reviewer.name}</h4>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(review.createdAt)}
                  </p>
                </div>
              </div>
              {renderStars(review.rating)}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Badge variant="secondary">
                  {review.booking.service.category}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  • {review.booking.service.name}
                </span>
              </div>
              <p className="text-sm leading-relaxed">{review.comment}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}