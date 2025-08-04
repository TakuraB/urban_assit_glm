"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MainNav } from "@/components/main-nav"
import { 
  Calendar, 
  TrendingUp, 
  Star, 
  Clock, 
  AlertCircle,
  CheckCircle,
  Users,
  DollarSign,
  MessageSquare,
  Settings
} from "lucide-react"

interface Booking {
  id: string
  title: string
  startTime: string
  endTime: string
  status: "PENDING" | "ACCEPTED" | "DECLINED" | "CANCELLED" | "COMPLETED"
  totalPrice: number
  user: {
    name: string
    avatar?: string
  }
  service: {
    name: string
  }
}

interface EarningsData {
  thisMonth: number
  lastMonth: number
  totalEarnings: number
  completedTasks: number
  averageRating: number
  totalReviews: number
}

export default function RunnerDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [earnings, setEarnings] = useState<EarningsData>({
    thisMonth: 0,
    lastMonth: 0,
    totalEarnings: 0,
    completedTasks: 0,
    averageRating: 0,
    totalReviews: 0
  })
  const [loading, setLoading] = useState(true)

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
        startTime: "2024-01-20T10:00:00Z",
        endTime: "2024-01-20T12:00:00Z",
        status: "PENDING",
        totalPrice: 50,
        user: {
          name: "Alice Johnson"
        },
        service: {
          name: "Shopping"
        }
      },
      {
        id: "2",
        title: "Airport Pickup",
        startTime: "2024-01-18T15:00:00Z",
        endTime: "2024-01-18T17:00:00Z",
        status: "ACCEPTED",
        totalPrice: 60,
        user: {
          name: "Bob Smith"
        },
        service: {
          name: "Transportation"
        }
      },
      {
        id: "3",
        title: "Package Delivery",
        startTime: "2024-01-22T14:00:00Z",
        endTime: "2024-01-22T15:00:00Z",
        status: "COMPLETED",
        totalPrice: 25,
        user: {
          name: "Carol Davis"
        },
        service: {
          name: "Delivery"
        }
      }
    ]

    const mockEarnings: EarningsData = {
      thisMonth: 1250,
      lastMonth: 980,
      totalEarnings: 8750,
      completedTasks: 156,
      averageRating: 4.8,
      totalReviews: 42
    }

    setBookings(mockBookings)
    setEarnings(mockEarnings)
    setLoading(false)
  }, [session, status, router])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Clock className="h-4 w-4" />
      case "ACCEPTED":
        return <Calendar className="h-4 w-4" />
      case "COMPLETED":
        return <CheckCircle className="h-4 w-4" />
      case "CANCELLED":
      case "DECLINED":
        return <AlertCircle className="h-4 w-4" />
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
      case "DECLINED":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const pendingBookings = bookings.filter(b => b.status === "PENDING")
  const acceptedBookings = bookings.filter(b => b.status === "ACCEPTED")
  const completedBookings = bookings.filter(b => b.status === "COMPLETED")

  const earningsGrowth = earnings.lastMonth > 0 
    ? ((earnings.thisMonth - earnings.lastMonth) / earnings.lastMonth * 100).toFixed(1)
    : "0"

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

  return (
    <div className="min-h-screen">
      <MainNav />
      <main className="container mx-auto py-6">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Runner Dashboard</h1>
            <p className="text-muted-foreground">Manage your bookings and track your earnings</p>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{pendingBookings.length}</div>
                <p className="text-xs text-muted-foreground">Awaiting response</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">This Month's Earnings</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${earnings.thisMonth}</div>
                <p className="text-xs text-muted-foreground">
                  {earningsGrowth > 0 ? '+' : ''}{earningsGrowth}% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed Tasks</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{earnings.completedTasks}</div>
                <p className="text-xs text-muted-foreground">Tasks completed</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Rating</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{earnings.averageRating}</div>
                <p className="text-xs text-muted-foreground">{earnings.totalReviews} reviews</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Recent Bookings */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Booking Requests</CardTitle>
                <CardDescription>Latest booking requests from users</CardDescription>
              </CardHeader>
              <CardContent>
                {bookings.length > 0 ? (
                  <div className="space-y-4">
                    {bookings.slice(0, 4).map((booking) => (
                      <div key={booking.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium">{booking.title}</p>
                          <p className="text-sm text-muted-foreground">
                            with {booking.user.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(booking.startTime).toLocaleDateString()} • {booking.service.name}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <Badge className={getStatusColor(booking.status)}>
                            <div className="flex items-center gap-1">
                              {getStatusIcon(booking.status)}
                              {booking.status}
                            </div>
                          </Badge>
                          <p className="text-sm font-medium">${booking.totalPrice}</p>
                        </div>
                      </div>
                    ))}
                    <Button variant="outline" className="w-full" asChild>
                      <a href="/runner/bookings">View All Bookings</a>
                    </Button>
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    <AlertCircle className="mx-auto h-8 w-8 mb-2" />
                    <p>No booking requests yet</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Earnings Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Earnings Overview</CardTitle>
                <CardDescription>Your earnings summary</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-muted-foreground">This Month</p>
                    <p className="text-2xl font-bold text-blue-600">${earnings.thisMonth}</p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Total Earnings</p>
                    <p className="text-2xl font-bold text-green-600">${earnings.totalEarnings}</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Completed Tasks</span>
                    <span className="font-medium">{earnings.completedTasks}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Average Rating</span>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">{earnings.averageRating}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total Reviews</span>
                    <span className="font-medium">{earnings.totalReviews}</span>
                  </div>
                </div>

                <Button className="w-full" asChild>
                  <a href="/runner/earnings">View Detailed Earnings</a>
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Manage your runner activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-4">
                <Button className="h-20 flex-col" asChild>
                  <a href="/runner/bookings">
                    <Calendar className="h-6 w-6 mb-2" />
                    View Bookings
                  </a>
                </Button>
                <Button variant="outline" className="h-20 flex-col" asChild>
                  <a href="/runner/availability">
                    <Clock className="h-6 w-6 mb-2" />
                    Set Availability
                  </a>
                </Button>
                <Button variant="outline" className="h-20 flex-col" asChild>
                  <a href="/runner/earnings">
                    <DollarSign className="h-6 w-6 mb-2" />
                    View Earnings
                  </a>
                </Button>
                <Button variant="outline" className="h-20 flex-col" asChild>
                  <a href="/runner/profile">
                    <Settings className="h-6 w-6 mb-2" />
                    Edit Profile
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Pending Requests Alert */}
          {pendingBookings.length > 0 && (
            <Card className="border-yellow-200 bg-yellow-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-yellow-800">
                  <Clock className="h-5 w-5" />
                  You have {pendingBookings.length} pending request{pendingBookings.length !== 1 ? 's' : ''}
                </CardTitle>
                <CardDescription className="text-yellow-700">
                  Users are waiting for your response. Accept or decline these requests soon.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Button className="bg-yellow-600 hover:bg-yellow-700" asChild>
                    <a href="/runner/bookings?filter=pending">View Requests</a>
                  </Button>
                  <Button variant="outline" className="border-yellow-600 text-yellow-600 hover:bg-yellow-100" asChild>
                    <a href="/runner/availability">Update Availability</a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}