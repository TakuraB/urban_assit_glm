"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bell, Check, CheckCheck, Trash2, Settings, Calendar, MessageSquare, Star, CreditCard, AlertTriangle, Filter } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Notification {
  id: string
  type: string
  title: string
  message: string
  isRead: boolean
  createdAt: string
  relatedId?: string
  relatedType?: string
}

export default function NotificationsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [filterType, setFilterType] = useState("all")

  useEffect(() => {
    if (status === "loading") return
    
    if (!session) {
      router.push("/auth/signin")
      return
    }

    fetchNotifications()
  }, [session, status, router, activeTab, filterType])

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      
      if (activeTab === "unread") {
        params.append("unreadOnly", "true")
      }
      
      if (filterType !== "all") {
        params.append("type", filterType)
      }

      const response = await fetch(`/api/notifications?${params}`)
      if (response.ok) {
        const data = await response.json()
        setNotifications(data.notifications)
        setUnreadCount(data.unreadCount)
      } else {
        setError("Failed to fetch notifications")
      }
    } catch (error) {
      setError("An error occurred while fetching notifications")
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (notificationIds: string[]) => {
    try {
      const response = await fetch("/api/notifications", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ notificationIds }),
      })

      if (response.ok) {
        setNotifications(prev =>
          prev.map(notification =>
            notificationIds.includes(notification.id)
              ? { ...notification, isRead: true }
              : notification
          )
        )
        setUnreadCount(prev => Math.max(0, prev - notificationIds.length))
      }
    } catch (error) {
      console.error("Failed to mark notifications as read:", error)
    }
  }

  const markAllAsRead = async () => {
    const unreadIds = notifications.filter(n => !n.isRead).map(n => n.id)
    if (unreadIds.length > 0) {
      await markAsRead(unreadIds)
    }
  }

  const deleteNotification = async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications?id=${notificationId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setNotifications(prev => prev.filter(n => n.id !== notificationId))
        const deleted = notifications.find(n => n.id === notificationId)
        if (deleted && !deleted.isRead) {
          setUnreadCount(prev => Math.max(0, prev - 1))
        }
      }
    } catch (error) {
      console.error("Failed to delete notification:", error)
    }
  }

  const getNotificationIcon = (type: string) => {
    const icons: { [key: string]: React.ReactNode } = {
      BOOKING_REQUEST: <Calendar className="h-5 w-5" />,
      BOOKING_ACCEPTED: <Check className="h-5 w-5" />,
      BOOKING_DECLINED: <AlertTriangle className="h-5 w-5" />,
      BOOKING_CANCELLED: <AlertTriangle className="h-5 w-5" />,
      BOOKING_COMPLETED: <CheckCheck className="h-5 w-5" />,
      PAYMENT_RECEIVED: <CreditCard className="h-5 w-5" />,
      MESSAGE_RECEIVED: <MessageSquare className="h-5 w-5" />,
      REVIEW_RECEIVED: <Star className="h-5 w-5" />,
      SYSTEM_ALERT: <AlertTriangle className="h-5 w-5" />,
    }
    return icons[type] || <Bell className="h-5 w-5" />
  }

  const getNotificationColor = (type: string) => {
    const colors: { [key: string]: string } = {
      BOOKING_REQUEST: "bg-blue-50 border-blue-200",
      BOOKING_ACCEPTED: "bg-green-50 border-green-200",
      BOOKING_DECLINED: "bg-red-50 border-red-200",
      BOOKING_CANCELLED: "bg-red-50 border-red-200",
      BOOKING_COMPLETED: "bg-green-50 border-green-200",
      PAYMENT_RECEIVED: "bg-green-50 border-green-200",
      MESSAGE_RECEIVED: "bg-blue-50 border-blue-200",
      REVIEW_RECEIVED: "bg-yellow-50 border-yellow-200",
      SYSTEM_ALERT: "bg-red-50 border-red-200",
    }
    return colors[type] || "bg-gray-50 border-gray-200"
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) {
      return "Just now"
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`
    } else if (diffInHours < 48) {
      return "Yesterday"
    } else {
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    }
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!session) {
    return null // Will redirect
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Notifications</h1>
            <p className="text-muted-foreground mt-2">
              Stay updated with your booking requests, messages, and account activity
            </p>
          </div>
          <div className="flex items-center space-x-2">
            {unreadCount > 0 && (
              <Button onClick={markAllAsRead}>
                <Check className="h-4 w-4 mr-2" />
                Mark all as read
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Filters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Notification Type</label>
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="BOOKING_REQUEST">Booking Requests</SelectItem>
                      <SelectItem value="BOOKING_ACCEPTED">Booking Accepted</SelectItem>
                      <SelectItem value="BOOKING_DECLINED">Booking Declined</SelectItem>
                      <SelectItem value="BOOKING_CANCELLED">Booking Cancelled</SelectItem>
                      <SelectItem value="BOOKING_COMPLETED">Booking Completed</SelectItem>
                      <SelectItem value="PAYMENT_RECEIVED">Payments</SelectItem>
                      <SelectItem value="MESSAGE_RECEIVED">Messages</SelectItem>
                      <SelectItem value="REVIEW_RECEIVED">Reviews</SelectItem>
                      <SelectItem value="SYSTEM_ALERT">System Alerts</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="text-lg">Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Total Notifications</span>
                    <span className="font-medium">{notifications.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Unread</span>
                    <Badge variant="destructive">{unreadCount}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Read</span>
                    <span className="text-muted-foreground">
                      {notifications.length - unreadCount}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList>
                    <TabsTrigger value="all">All Notifications</TabsTrigger>
                    <TabsTrigger value="unread">
                      Unread
                      {unreadCount > 0 && (
                        <Badge variant="destructive" className="ml-2 h-5 w-5 text-xs">
                          {unreadCount}
                        </Badge>
                      )}
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="flex items-center space-x-4 p-4 border rounded-lg">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="space-y-2 flex-1">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                        <Skeleton className="h-8 w-20" />
                      </div>
                    ))}
                  </div>
                ) : error ? (
                  <div className="text-center py-8">
                    <AlertTriangle className="h-12 w-12 mx-auto text-red-500 mb-4" />
                    <p className="text-muted-foreground">{error}</p>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="text-center py-8">
                    <Bell className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Notifications</h3>
                    <p className="text-muted-foreground">
                      {activeTab === "unread" 
                        ? "You have no unread notifications."
                        : "You don't have any notifications yet."
                      }
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`p-4 border rounded-lg ${getNotificationColor(notification.type)} ${
                          !notification.isRead ? "bg-opacity-100" : "bg-opacity-50"
                        }`}
                      >
                        <div className="flex items-start space-x-4">
                          <div className="flex-shrink-0 mt-1">
                            {getNotificationIcon(notification.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className={`font-medium ${!notification.isRead ? "font-semibold" : ""}`}>
                                {notification.title}
                              </h4>
                              <div className="flex items-center space-x-2">
                                {!notification.isRead && (
                                  <div className="h-2 w-2 bg-blue-500 rounded-full" />
                                )}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => deleteNotification(notification.id)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                            <p className="text-muted-foreground mt-1">
                              {notification.message}
                            </p>
                            <div className="flex items-center justify-between mt-3">
                              <span className="text-sm text-muted-foreground">
                                {formatDate(notification.createdAt)}
                              </span>
                              {!notification.isRead && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => markAsRead([notification.id])}
                                >
                                  <Check className="h-4 w-4 mr-1" />
                                  Mark read
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}