"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MainNav } from "@/components/main-nav"
import Chat from "@/components/chat"
import { 
  MessageSquare, 
  Calendar, 
  MapPin, 
  Star, 
  User,
  Search,
  AlertCircle
} from "lucide-react"

interface Booking {
  id: string
  title: string
  status: string
  startTime: string
  endTime: string
  location: string
  totalPrice: number
  user: {
    id: string
    name: string
    avatar?: string
  }
  runner: {
    id: string
    name: string
    avatar?: string
    totalRating?: number
    reviewCount?: number
  }
  service: {
    name: string
  }
  lastMessage?: {
    content: string
    createdAt: string
    senderId: string
    isRead: boolean
  }
  unreadCount: number
}

export default function UserMessagesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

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
        status: "ACCEPTED",
        startTime: "2024-01-20T10:00:00Z",
        endTime: "2024-01-20T12:00:00Z",
        location: "Downtown Whole Foods",
        totalPrice: 50,
        user: {
          id: "1",
          name: "Alice Johnson"
        },
        runner: {
          id: "2",
          name: "John Doe",
          totalRating: 4.8,
          reviewCount: 42
        },
        service: {
          name: "Shopping"
        },
        lastMessage: {
          content: "I'll be there in 10 minutes. Do you need anything specific from the store?",
          createdAt: "2024-01-20T09:50:00Z",
          senderId: "2",
          isRead: false
        },
        unreadCount: 1
      },
      {
        id: "2",
        title: "Airport Pickup",
        status: "COMPLETED",
        startTime: "2024-01-18T15:00:00Z",
        endTime: "2024-01-18T17:00:00Z",
        location: "JFK Airport to Downtown",
        totalPrice: 60,
        user: {
          id: "1",
          name: "Alice Johnson"
        },
        runner: {
          id: "3",
          name: "Jane Smith",
          totalRating: 4.9,
          reviewCount: 28
        },
        service: {
          name: "Transportation"
        },
        lastMessage: {
          content: "Thank you for the ride! Safe travels back home.",
          createdAt: "2024-01-18T17:30:00Z",
          senderId: "1",
          isRead: true
        },
        unreadCount: 0
      },
      {
        id: "3",
        title: "Package Delivery",
        status: "PENDING",
        startTime: "2024-01-22T14:00:00Z",
        endTime: "2024-01-22T15:00:00Z",
        location: "Office to Client Location",
        totalPrice: 25,
        user: {
          id: "1",
          name: "Alice Johnson"
        },
        runner: {
          id: "4",
          name: "Mike Johnson",
          totalRating: 4.7,
          reviewCount: 35
        },
        service: {
          name: "Delivery"
        },
        lastMessage: {
          content: "I can help with the delivery. What time works best for you?",
          createdAt: "2024-01-21T16:20:00Z",
          senderId: "4",
          isRead: true
        },
        unreadCount: 0
      }
    ]

    setBookings(mockBookings)
    setLoading(false)
  }, [session, status, router])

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
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const filteredBookings = bookings.filter(booking =>
    booking.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.runner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.service.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const activeBookings = filteredBookings.filter(b => b.status === "ACCEPTED")
  const completedBookings = filteredBookings.filter(b => b.status === "COMPLETED")
  const pendingBookings = filteredBookings.filter(b => b.status === "PENDING")

  const totalUnread = bookings.reduce((sum, booking) => sum + booking.unreadCount, 0)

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
    <Card 
      className={`cursor-pointer hover:shadow-md transition-shadow ${
        selectedBooking?.id === booking.id ? "ring-2 ring-primary" : ""
      }`}
      onClick={() => setSelectedBooking(booking)}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
              {booking.runner.avatar ? (
                <img src={booking.runner.avatar} alt={booking.runner.name} className="w-full h-full rounded-full object-cover" />
              ) : (
                <User className="h-6 w-6 text-gray-500" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-medium">{booking.runner.name}</h3>
                {booking.runner.totalRating && (
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-xs">{booking.runner.totalRating}</span>
                  </div>
                )}
              </div>
              <p className="text-sm text-muted-foreground">{booking.service.name}</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <Badge className={getStatusColor(booking.status)}>
              {booking.status}
            </Badge>
            {booking.unreadCount > 0 && (
              <Badge variant="destructive" className="text-xs">
                {booking.unreadCount}
              </Badge>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">{booking.title}</span>
            <span className="text-muted-foreground">${booking.totalPrice}</span>
          </div>
          
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            <span>{new Date(booking.startTime).toLocaleDateString()}</span>
            <MapPin className="h-3 w-3 ml-2" />
            <span className="truncate">{booking.location}</span>
          </div>

          {booking.lastMessage && (
            <div className="pt-2 border-t">
              <p className="text-sm text-muted-foreground truncate">
                {booking.lastMessage.senderId === session.user.id ? "You: " : `${booking.runner.name}: `}
                {booking.lastMessage.content}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {new Date(booking.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="min-h-screen">
      <MainNav />
      <main className="container mx-auto py-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Messages</h1>
              <p className="text-muted-foreground">Chat with your runners</p>
            </div>
            {totalUnread > 0 && (
              <Badge variant="destructive">
                {totalUnread} unread message{totalUnread !== 1 ? 's' : ''}
              </Badge>
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Conversations List */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Conversations</CardTitle>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search conversations..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Tabs defaultValue="all" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                      <TabsTrigger value="all" className="text-xs">
                        All
                      </TabsTrigger>
                      <TabsTrigger value="active" className="text-xs">
                        Active
                      </TabsTrigger>
                      <TabsTrigger value="pending" className="text-xs">
                        Pending
                      </TabsTrigger>
                      <TabsTrigger value="completed" className="text-xs">
                        Completed
                      </TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="all" className="mt-0">
                      <ScrollArea className="h-[600px]">
                        {filteredBookings.length > 0 ? (
                          <div className="space-y-2 p-4">
                            {filteredBookings.map((booking) => (
                              <BookingCard key={booking.id} booking={booking} />
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-12">
                            <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                            <p className="text-muted-foreground">No conversations found</p>
                          </div>
                        )}
                      </ScrollArea>
                    </TabsContent>
                    
                    <TabsContent value="active" className="mt-0">
                      <ScrollArea className="h-[600px]">
                        {activeBookings.length > 0 ? (
                          <div className="space-y-2 p-4">
                            {activeBookings.map((booking) => (
                              <BookingCard key={booking.id} booking={booking} />
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-12">
                            <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                            <p className="text-muted-foreground">No active conversations</p>
                          </div>
                        )}
                      </ScrollArea>
                    </TabsContent>
                    
                    <TabsContent value="pending" className="mt-0">
                      <ScrollArea className="h-[600px]">
                        {pendingBookings.length > 0 ? (
                          <div className="space-y-2 p-4">
                            {pendingBookings.map((booking) => (
                              <BookingCard key={booking.id} booking={booking} />
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-12">
                            <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                            <p className="text-muted-foreground">No pending conversations</p>
                          </div>
                        )}
                      </ScrollArea>
                    </TabsContent>
                    
                    <TabsContent value="completed" className="mt-0">
                      <ScrollArea className="h-[600px]">
                        {completedBookings.length > 0 ? (
                          <div className="space-y-2 p-4">
                            {completedBookings.map((booking) => (
                              <BookingCard key={booking.id} booking={booking} />
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-12">
                            <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                            <p className="text-muted-foreground">No completed conversations</p>
                          </div>
                        )}
                      </ScrollArea>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </div>

            {/* Chat Area */}
            <div className="lg:col-span-2">
              {selectedBooking ? (
                <Chat
                  bookingId={selectedBooking.id}
                  otherUser={{
                    id: selectedBooking.runner.id,
                    name: selectedBooking.runner.name,
                    avatar: selectedBooking.runner.avatar,
                    role: "RUNNER"
                  }}
                  currentUser={{
                    id: session.user.id,
                    name: session.user.name || "",
                    avatar: session.user.avatar
                  }}
                />
              ) : (
                <Card className="h-full">
                  <CardContent className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                      <h3 className="text-lg font-medium mb-2">Select a conversation</h3>
                      <p className="text-muted-foreground">Choose a booking to start chatting</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}