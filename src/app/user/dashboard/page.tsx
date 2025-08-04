"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MainNav } from "@/components/main-nav"
import { 
  Users, 
  Calendar, 
  Star, 
  MessageSquare, 
  TrendingUp, 
  AlertCircle,
  Search,
  MapPin,
  Clock
} from "lucide-react"

interface Runner {
  id: string
  name: string
  location: string
  hourlyRate: number
  totalRating: number
  reviewCount: number
  isActive: boolean
  services: string[]
}

interface Booking {
  id: string
  title: string
  startTime: string
  endTime: string
  status: string
  totalPrice: number
  runner: {
    name: string
    avatar?: string
  }
}

export default function UserDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [runners, setRunners] = useState<Runner[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === "loading") return
    
    if (!session || session.user.role !== "USER") {
      router.push("/dashboard")
      return
    }

    // Mock data for now - will be replaced with API calls
    const mockRunners: Runner[] = [
      {
        id: "1",
        name: "John Doe",
        location: "Downtown",
        hourlyRate: 25,
        totalRating: 4.8,
        reviewCount: 42,
        isActive: true,
        services: ["Shopping", "Delivery"]
      },
      {
        id: "2",
        name: "Jane Smith",
        location: "Midtown",
        hourlyRate: 30,
        totalRating: 4.9,
        reviewCount: 28,
        isActive: true,
        services: ["Transportation", "Home Help"]
      }
    ]

    const mockBookings: Booking[] = [
      {
        id: "1",
        title: "Grocery Shopping",
        startTime: "2024-01-15T10:00:00Z",
        endTime: "2024-01-15T12:00:00Z",
        status: "COMPLETED",
        totalPrice: 50,
        runner: {
          name: "John Doe"
        }
      }
    ]

    setRunners(mockRunners)
    setBookings(mockBookings)
    setLoading(false)
  }, [session, status, router])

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

  const activeBookings = bookings.filter(b => b.status === "ACCEPTED")
  const completedBookings = bookings.filter(b => b.status === "COMPLETED")

  return (
    <div className="min-h-screen">
      <MainNav />
      <main className="container mx-auto py-6">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Welcome back, {session.user.name}!</h1>
            <p className="text-muted-foreground">Manage your bookings and find local runners</p>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Bookings</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{activeBookings.length}</div>
                <p className="text-xs text-muted-foreground">Currently active</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed Tasks</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{completedBookings.length}</div>
                <p className="text-xs text-muted-foreground">Tasks completed</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Available Runners</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{runners.length}</div>
                <p className="text-xs text-muted-foreground">Ready to help</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${bookings.reduce((sum, b) => sum + b.totalPrice, 0)}
                </div>
                <p className="text-xs text-muted-foreground">Lifetime spending</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Recent Bookings */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Bookings</CardTitle>
                <CardDescription>Your latest booking activity</CardDescription>
              </CardHeader>
              <CardContent>
                {bookings.length > 0 ? (
                  <div className="space-y-4">
                    {bookings.slice(0, 3).map((booking) => (
                      <div key={booking.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{booking.title}</p>
                          <p className="text-sm text-muted-foreground">
                            with {booking.runner.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(booking.startTime).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            booking.status === "COMPLETED" ? "bg-green-100 text-green-800" :
                            booking.status === "ACCEPTED" ? "bg-blue-100 text-blue-800" :
                            booking.status === "PENDING" ? "bg-yellow-100 text-yellow-800" :
                            "bg-gray-100 text-gray-800"
                          }`}>
                            {booking.status}
                          </span>
                          <p className="text-sm font-medium mt-1">${booking.totalPrice}</p>
                        </div>
                      </div>
                    ))}
                    <Button variant="outline" className="w-full" asChild>
                      <a href="/user/bookings">View All Bookings</a>
                    </Button>
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    <AlertCircle className="mx-auto h-8 w-8 mb-2" />
                    <p>No bookings yet</p>
                    <Button className="mt-4" asChild>
                      <a href="/user/browse-runners">Find a Runner</a>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Available Runners */}
            <Card>
              <CardHeader>
                <CardTitle>Available Runners</CardTitle>
                <CardDescription>Top-rated runners in your area</CardDescription>
              </CardHeader>
              <CardContent>
                {runners.length > 0 ? (
                  <div className="space-y-4">
                    {runners.slice(0, 3).map((runner) => (
                      <div key={runner.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{runner.name}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {runner.location}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            {runner.totalRating} ({runner.reviewCount} reviews)
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            ${runner.hourlyRate}/hour
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            runner.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                          }`}>
                            {runner.isActive ? "Available" : "Busy"}
                          </span>
                          <Button size="sm" asChild>
                            <a href={`/user/browse-runners#${runner.id}`}>View</a>
                          </Button>
                        </div>
                      </div>
                    ))}
                    <Button variant="outline" className="w-full" asChild>
                      <a href="/user/browse-runners">Browse All Runners</a>
                    </Button>
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    <AlertCircle className="mx-auto h-8 w-8 mb-2" />
                    <p>No runners available</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common tasks you can perform</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-4">
                <Button className="h-20 flex-col" asChild>
                  <a href="/user/browse-runners">
                    <Search className="h-6 w-6 mb-2" />
                    Browse Runners
                  </a>
                </Button>
                <Button variant="outline" className="h-20 flex-col" asChild>
                  <a href="/user/bookings">
                    <Calendar className="h-6 w-6 mb-2" />
                    My Bookings
                  </a>
                </Button>
                <Button variant="outline" className="h-20 flex-col" asChild>
                  <a href="/user/messages">
                    <MessageSquare className="h-6 w-6 mb-2" />
                    Messages
                  </a>
                </Button>
                <Button variant="outline" className="h-20 flex-col" asChild>
                  <a href="/user/reviews">
                    <Star className="h-6 w-6 mb-2" />
                    Reviews
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}