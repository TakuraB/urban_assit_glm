"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Bell, Check, CheckCheck, Trash2, Settings, Calendar, MessageSquare, Star, CreditCard, AlertTriangle } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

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

interface NotificationCenterProps {
  maxItems?: number
  showUnreadOnly?: boolean
}

export function NotificationCenter({ maxItems = 10, showUnreadOnly = false }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    fetchNotifications()
    
    // Set up periodic refresh for unread count
    const interval = setInterval(() => {
      fetchUnreadCount()
    }, 30000) // Every 30 seconds

    return () => clearInterval(interval)
  }, [showUnreadOnly, maxItems])

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (showUnreadOnly) {
        params.append("unreadOnly", "true")
      }
      if (maxItems) {
        params.append("limit", maxItems.toString())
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

  const fetchUnreadCount = async () => {
    try {
      const response = await fetch("/api/notifications?unreadOnly=true&limit=1")
      if (response.ok) {
        const data = await response.json()
        setUnreadCount(data.unreadCount)
      }
    } catch (error) {
      console.error("Failed to fetch unread count:", error)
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
      BOOKING_REQUEST: <Calendar className="h-4 w-4" />,
      BOOKING_ACCEPTED: <Check className="h-4 w-4" />,
      BOOKING_DECLINED: <AlertTriangle className="h-4 w-4" />,
      BOOKING_CANCELLED: <AlertTriangle className="h-4 w-4" />,
      BOOKING_COMPLETED: <CheckCheck className="h-4 w-4" />,
      PAYMENT_RECEIVED: <CreditCard className="h-4 w-4" />,
      MESSAGE_RECEIVED: <MessageSquare className="h-4 w-4" />,
      REVIEW_RECEIVED: <Star className="h-4 w-4" />,
      SYSTEM_ALERT: <AlertTriangle className="h-4 w-4" />,
    }
    return icons[type] || <Bell className="h-4 w-4" />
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
        month: "short",
        day: "numeric",
      })
    }
  }

  const NotificationDropdown = () => (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 max-h-96">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold">Notifications</h3>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={markAllAsRead}>
              Mark all as read
            </Button>
          )}
        </div>
        <div className="max-h-80 overflow-y-auto">
          {loading ? (
            <div className="p-4 space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center space-x-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="p-4 text-center text-muted-foreground">
              {error}
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground">
              <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No notifications</p>
            </div>
          ) : (
            notifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-4 border-b ${getNotificationColor(notification.type)} ${
                  !notification.isRead ? "bg-opacity-100" : "bg-opacity-50"
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-1">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className={`text-sm font-medium ${!notification.isRead ? "font-semibold" : ""}`}>
                        {notification.title}
                      </h4>
                      <div className="flex items-center space-x-1">
                        {!notification.isRead && (
                          <div className="h-2 w-2 bg-blue-500 rounded-full" />
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteNotification(notification.id)}
                          className="h-6 w-6 p-0"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {notification.message}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-muted-foreground">
                        {formatDate(notification.createdAt)}
                      </span>
                      {!notification.isRead && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => markAsRead([notification.id])}
                          className="h-6 text-xs"
                        >
                          Mark read
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="p-2 border-t">
          <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
            <a href="/notifications">
              <Settings className="h-4 w-4 mr-2" />
              Notification Settings
            </a>
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return <NotificationDropdown />
}