"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MainNav } from "@/components/main-nav"
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Star, 
  User,
  MessageSquare,
  AlertCircle,
  CheckCircle,
  XCircle,
  Hourglass
} from "lucide-react"

interface Booking {
  id: string
  title: string
  description: string
  location: string
  startTime: string
  endTime: string
  duration: number
  status: "PENDING" | "ACCEPTED" | "DECLINED" | "CANCELLED" | "COMPLETED"
  totalPrice: number
  runner: {
    id: string
    name: string
    avatar?: string
    totalRating: number
    reviewCount: number
  }
  service: {
    name: string
    category: string
  }
  createdAt: string
  review?: {
    id: string
    rating: number
    comment?: string
  }
}

export default function UserBookingsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === "loading") return
    
    if (!session || session.user.role !== "USER") {
      router.push("/dashboard")
      return
    }

    // Mock data for now - will be replaced with API calls
    const mockBookings: Booking[] = [
      {
        id: "1",
        title: "Grocery Shopping",
        description: "Weekly grocery shopping at Whole Foods",
        location: "Downtown Whole Foods",
        startTime: "2024-01-20T10:00:00Z",
        endTime: "2024-01-20T12:00:00Z",
        duration: 120,
        status: "ACCEPTED",
        totalPrice: 50,
        runner: {
          id: "1",
          name: "John Doe",
          totalRating: 4.8,
          reviewCount: 42
        },
        service: {
          name: "Shopping",
          category: "Errands"
        },
        createdAt: "2024-01-15T14:30:00Z"
      },
      {
        id: "2",
        title: "Airport Pickup",
        description: "Pick up from JFK Airport",
        location: "JFK Airport Terminal 4",
        startTime: "2024-01-18T15:00:00Z",
        endTime: "2024-01-18T17:00:00Z",
        duration: 120,
        status: "COMPLETED",
        totalPrice: 60,
        runner: {
          id: "2",
          name: "Jane Smith",
          totalRating: 4.9,
          reviewCount: 28
        },
        service: {
          name: "Transportation",
          category: "Travel"
        },
        createdAt: "2024-01-10T09:15:00Z",
        review: {
          id: "1",
          rating: 5,
          comment: "Excellent service! Very punctual and helpful."
        }
      },
      {
        id: "3",
        title: "Package Delivery",
        description: "Deliver important documents to office",
        location: "123 Main St to 456 Business Ave",
        startTime: "2024-01-22T14:00:00Z",
        endTime: "2024-01-22T15:00:00Z",
        duration: 60,
        status: "PENDING",
        totalPrice: 25,
        runner: {
          id: "3",
          name: "Mike Johnson",
          totalRating: 4.7,
          reviewCount: 35
        },
        service: {
          name: "Delivery",
          category: "Transportation"
        },
        createdAt: "2024-01-16T11:20:00Z"
      }
    ]

    setBookings(mockBookings)
    setLoading(false)
  }, [session, status, router])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Hourglass className="h-4 w-4" />
      case "ACCEPTED":
        return <Clock className="h-4 w-4" />
      case "COMPLETED":
        return <CheckCircle className="h-4 w-4" />
      case "CANCELLED":
        return <XCircle className="h-4 w-4" />
      case "DECLINED":
        return <XCircle className="h-4 w-4" />
      default:
        return <AlertCircle className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800"
      case "ACCEPTED":
        return "bg-blue-100 text-blue-800"
      case "COMPLETED":
        return "bg-green-100 text-green-800"
      case "CANCELLED":
        return "bg-gray-100 text-gray-800"
      case "DECLINED":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const pendingBookings = bookings.filter(b => b.status === "PENDING")
  const activeBookings = bookings.filter(b => b.status === "ACCEPTED")
  const completedBookings = bookings.filter(b => b.status === "COMPLETED")
  const cancelledBookings = bookings.filter(b => b.status === "CANCELLED" || b.status === "DECLINED")

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!session || session.user.role !== "USER") {
    return null // Will redirect
  }

  const BookingCard = ({ booking }: { booking: Booking }) => (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{booking.title}</CardTitle>
            <CardDescription className="mt-1">{booking.description}</CardDescription>
          </div>
          <Badge className={getStatusColor(booking.status)}>
            <div className="flex items-center gap-1">
              {getStatusIcon(booking.status)}
              {booking.status}
            </div>
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>{new Date(booking.startTime).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>
              {new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
              {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="truncate">{booking.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <span>{booking.runner.name}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t">
          <div>
            <p className="text-sm text-muted-foreground">Service</p>
            <p className="font-medium">{booking.service.name}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Total Price</p>
            <p className="font-medium">${booking.totalPrice}</p>
          </div>
        </div>

        {booking.status === "COMPLETED" && !booking.review && (
          <Button className="w-full" asChild>
            <a href={`/user/review/${booking.id}`}>Leave a Review</a>
          </Button>
        )}

        {booking.status === "ACCEPTED" && (
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" asChild>
              <a href={`/user/messages/${booking.id}`}>
                <MessageSquare className="mr-2 h-4 w-4" />
                Message Runner
              </a>
            </Button>
            <Button variant="outline" asChild>
              <a href={`/user/booking/${booking.id}`}>View Details</a>
            </Button>
          </div>
        )}

        {booking.status === "PENDING" && (
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <a href={`/user/booking/${booking.id}`}>View Details</a>
            </Button>
            <Button variant="destructive" size="sm">Cancel Booking</Button>
          </div>
        )}
      </CardContent>
    </Card>
  )

  return (
    <div className="min-h-screen">
      <MainNav />
      <main className="container mx-auto py-6">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">My Bookings</h1>
            <p className="text-muted-foreground">Manage your bookings and track their status</p>
          </div>

          <Tabs defaultValue="all" className="space-y-4">
            <TabsList>
              <TabsTrigger value="all">
                All ({bookings.length})
              </TabsTrigger>
              <TabsTrigger value="pending">
                Pending ({pendingBookings.length})
              </TabsTrigger>
              <TabsTrigger value="active">
                Active ({activeBookings.length})
              </TabsTrigger>
              <TabsTrigger value="completed">
                Completed ({completedBookings.length})
              </TabsTrigger>
              <TabsTrigger value="cancelled">
                Cancelled ({cancelledBookings.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-4">
              {bookings.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {bookings.map((booking) => (
                    <BookingCard key={booking.id} booking={booking} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No bookings yet</h3>
                    <p className="text-muted-foreground mb-4">Book a runner to get started</p>
                    <Button asChild>
                      <a href="/user/browse-runners">Browse Runners</a>
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="pending" className="space-y-4">
              {pendingBookings.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {pendingBookings.map((booking) => (
                    <BookingCard key={booking.id} booking={booking} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <Hourglass className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No pending bookings</h3>
                    <p className="text-muted-foreground">Your pending bookings will appear here</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="active" className="space-y-4">
              {activeBookings.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {activeBookings.map((booking) => (
                    <BookingCard key={booking.id} booking={booking} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <Clock className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No active bookings</h3>
                    <p className="text-muted-foreground">Your active bookings will appear here</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="completed" className="space-y-4">
              {completedBookings.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {completedBookings.map((booking) => (
                    <BookingCard key={booking.id} booking={booking} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <CheckCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No completed bookings</h3>
                    <p className="text-muted-foreground">Your completed bookings will appear here</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="cancelled" className="space-y-4">
              {cancelledBookings.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {cancelledBookings.map((booking) => (
                    <BookingCard key={booking.id} booking={booking} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <XCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No cancelled bookings</h3>
                    <p className="text-muted-foreground">Your cancelled bookings will appear here</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}