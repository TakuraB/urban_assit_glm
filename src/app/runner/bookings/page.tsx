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
  Hourglass,
  Phone,
  DollarSign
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
  user: {
    id: string
    name: string
    avatar?: string
    totalRating?: number
    reviewCount?: number
    phone?: string
  }
  service: {
    name: string
    category: string
  }
  createdAt: string
  distance?: number // in miles
}

export default function RunnerBookingsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState<string | null>(null)

  useEffect(() => {
    if (status === "loading") return
    
    if (!session || session.user.role !== "RUNNER") {
      router.push("/dashboard")
      return
    }

    // Mock data for now - will be replaced with API calls
    const mockBookings: Booking[] = [
      {
        id: "1",
        title: "Grocery Shopping",
        description: "Weekly grocery shopping at Whole Foods. Need help with carrying bags and transportation.",
        location: "Downtown Whole Foods, 123 Main St",
        startTime: "2024-01-20T10:00:00Z",
        endTime: "2024-01-20T12:00:00Z",
        duration: 120,
        status: "PENDING",
        totalPrice: 50,
        user: {
          id: "1",
          name: "Alice Johnson",
          totalRating: 4.5,
          reviewCount: 8,
          phone: "+1-555-0123"
        },
        service: {
          name: "Shopping",
          category: "Errands"
        },
        createdAt: "2024-01-15T14:30:00Z",
        distance: 2.5
      },
      {
        id: "2",
        title: "Airport Pickup",
        description: "Need pickup from JFK Airport Terminal 4. Flight arrives at 3:00 PM.",
        location: "JFK Airport Terminal 4 to 456 Oak Ave",
        startTime: "2024-01-18T15:00:00Z",
        endTime: "2024-01-18T17:00:00Z",
        duration: 120,
        status: "ACCEPTED",
        totalPrice: 60,
        user: {
          id: "2",
          name: "Bob Smith",
          totalRating: 4.8,
          reviewCount: 15,
          phone: "+1-555-0456"
        },
        service: {
          name: "Transportation",
          category: "Travel"
        },
        createdAt: "2024-01-10T09:15:00Z",
        distance: 15.2
      },
      {
        id: "3",
        title: "Package Delivery",
        description: "Deliver important documents from office to client location. Documents are confidential.",
        location: "123 Business District to 789 Corporate Plaza",
        startTime: "2024-01-22T14:00:00Z",
        endTime: "2024-01-22T15:00:00Z",
        duration: 60,
        status: "COMPLETED",
        totalPrice: 25,
        user: {
          id: "3",
          name: "Carol Davis",
          totalRating: 4.9,
          reviewCount: 22,
          phone: "+1-555-0789"
        },
        service: {
          name: "Delivery",
          category: "Transportation"
        },
        createdAt: "2024-01-16T11:20:00Z",
        distance: 8.7
      },
      {
        id: "4",
        title: "Home Cleaning Help",
        description: "Need help with deep cleaning apartment. 2 bedrooms, 1 bathroom.",
        location: "789 Pine Street, Apt 4B",
        startTime: "2024-01-25T09:00:00Z",
        endTime: "2024-01-25T13:00:00Z",
        duration: 240,
        status: "DECLINED",
        totalPrice: 100,
        user: {
          id: "4",
          name: "David Wilson",
          totalRating: 4.2,
          reviewCount: 5,
          phone: "+1-555-0321"
        },
        service: {
          name: "Home Help",
          category: "Household"
        },
        createdAt: "2024-01-12T16:45:00Z",
        distance: 1.8
      }
    ]

    setBookings(mockBookings)
    setLoading(false)
  }, [session, status, router])

  const handleBookingAction = async (bookingId: string, action: 'accept' | 'decline') => {
    setProcessing(bookingId)
    
    // Simulate API call
    setTimeout(() => {
      setBookings(prev => prev.map(booking => 
        booking.id === bookingId 
          ? { ...booking, status: action === 'accept' ? 'ACCEPTED' : 'DECLINED' }
          : booking
      ))
      setProcessing(null)
    }, 1000)
  }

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
  const acceptedBookings = bookings.filter(b => b.status === "ACCEPTED")
  const completedBookings = bookings.filter(b => b.status === "COMPLETED")
  const declinedBookings = bookings.filter(b => b.status === "DECLINED")

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!session || session.user.role !== "RUNNER") {
    return null // Will redirect
  }

  const BookingCard = ({ booking, showActions = false }: { booking: Booking; showActions?: boolean }) => (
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-2">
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
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <div>
                <span>{booking.user.name}</span>
                {booking.user.totalRating && (
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-xs">{booking.user.totalRating} ({booking.user.reviewCount})</span>
                  </div>
                )}
              </div>
            </div>
            {booking.user.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{booking.user.phone}</span>
              </div>
            )}
            {booking.distance && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{booking.distance} miles away</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t">
          <div>
            <p className="text-sm text-muted-foreground">Service</p>
            <p className="font-medium">{booking.service.name}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Earnings</p>
            <p className="font-medium">${booking.totalPrice}</p>
          </div>
        </div>

        {showActions && booking.status === "PENDING" && (
          <div className="flex gap-2 pt-2">
            <Button 
              className="flex-1" 
              onClick={() => handleBookingAction(booking.id, 'accept')}
              disabled={processing === booking.id}
            >
              {processing === booking.id ? "Processing..." : "Accept"}
            </Button>
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => handleBookingAction(booking.id, 'decline')}
              disabled={processing === booking.id}
            >
              {processing === booking.id ? "Processing..." : "Decline"}
            </Button>
          </div>
        )}

        {booking.status === "ACCEPTED" && (
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" asChild>
              <a href={`/runner/messages/${booking.id}`}>
                <MessageSquare className="mr-2 h-4 w-4" />
                Message User
              </a>
            </Button>
            <Button variant="outline" asChild>
              <a href={`/runner/booking/${booking.id}`}>View Details</a>
            </Button>
          </div>
        )}

        {booking.status === "COMPLETED" && (
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" asChild>
              <a href={`/runner/review/${booking.id}`}>Rate User</a>
            </Button>
            <Button variant="outline" asChild>
              <a href={`/runner/booking/${booking.id}`}>View Details</a>
            </Button>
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
            <p className="text-muted-foreground">Manage your booking requests and schedule</p>
          </div>

          <Tabs defaultValue="all" className="space-y-4">
            <TabsList>
              <TabsTrigger value="all">
                All ({bookings.length})
              </TabsTrigger>
              <TabsTrigger value="pending">
                Pending ({pendingBookings.length})
              </TabsTrigger>
              <TabsTrigger value="accepted">
                Accepted ({acceptedBookings.length})
              </TabsTrigger>
              <TabsTrigger value="completed">
                Completed ({completedBookings.length})
              </TabsTrigger>
              <TabsTrigger value="declined">
                Declined ({declinedBookings.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-4">
              {bookings.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {bookings.map((booking) => (
                    <BookingCard 
                      key={booking.id} 
                      booking={booking} 
                      showActions={booking.status === "PENDING"}
                    />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No bookings yet</h3>
                    <p className="text-muted-foreground mb-4">Your booking requests will appear here</p>
                    <Button asChild>
                      <a href="/runner/availability">Set Your Availability</a>
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="pending" className="space-y-4">
              {pendingBookings.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {pendingBookings.map((booking) => (
                    <BookingCard 
                      key={booking.id} 
                      booking={booking} 
                      showActions={true}
                    />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <Hourglass className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No pending requests</h3>
                    <p className="text-muted-foreground">New booking requests will appear here</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="accepted" className="space-y-4">
              {acceptedBookings.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {acceptedBookings.map((booking) => (
                    <BookingCard key={booking.id} booking={booking} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <Clock className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No accepted bookings</h3>
                    <p className="text-muted-foreground">Your accepted bookings will appear here</p>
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

            <TabsContent value="declined" className="space-y-4">
              {declinedBookings.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {declinedBookings.map((booking) => (
                    <BookingCard key={booking.id} booking={booking} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <XCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No declined bookings</h3>
                    <p className="text-muted-foreground">Your declined bookings will appear here</p>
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