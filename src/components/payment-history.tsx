"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { CreditCard, Calendar, DollarSign, TrendingUp, AlertCircle } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

interface Payment {
  id: string
  amount: number
  status: string
  fee: number
  netAmount: number
  createdAt: string
  stripePaymentIntentId: string
  booking: {
    id: string
    title: string
    startTime: string
    endTime: string
    status: string
    service: {
      name: string
      category: string
    }
  }
  user?: {
    id: string
    name: string
    email: string
  }
  runner?: {
    id: string
    name: string
    email: string
  }
}

interface PaymentHistoryProps {
  bookingId?: string
  userId?: string
  userRole?: "USER" | "RUNNER" | "ADMIN"
  limit?: number
}

export function PaymentHistory({ bookingId, userId, userRole, limit }: PaymentHistoryProps) {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchPayments()
  }, [bookingId, userId, userRole, limit])

  const fetchPayments = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      
      if (bookingId) {
        params.append("bookingId", bookingId)
      }

      const response = await fetch(`/api/payments?${params}`)
      if (response.ok) {
        const data = await response.json()
        let filteredPayments = data.payments

        // Apply additional filtering if needed
        if (userId && userRole) {
          filteredPayments = filteredPayments.filter((payment: Payment) => {
            if (userRole === "USER") {
              return payment.user?.id === userId
            } else if (userRole === "RUNNER") {
              return payment.runner?.id === userId
            }
            return true
          })
        }

        if (limit) {
          filteredPayments = filteredPayments.slice(0, limit)
        }

        setPayments(filteredPayments)
      } else {
        setError("Failed to fetch payments")
      }
    } catch (error) {
      setError("An error occurred while fetching payments")
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: { [key: string]: "default" | "secondary" | "destructive" | "outline" } = {
      COMPLETED: "default",
      PENDING: "secondary",
      FAILED: "destructive",
      REFUNDED: "outline",
    }

    return (
      <Badge variant={variants[status] || "secondary"}>
        {status}
      </Badge>
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getTotalEarnings = () => {
    return payments
      .filter(payment => payment.status === "COMPLETED")
      .reduce((sum, payment) => sum + payment.netAmount, 0)
  }

  const getTotalSpent = () => {
    return payments
      .filter(payment => payment.status === "COMPLETED")
      .reduce((sum, payment) => sum + payment.amount, 0)
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-8 w-20" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 mx-auto text-red-500 mb-4" />
            <p className="text-muted-foreground">{error}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (payments.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <CreditCard className="h-12 w-12 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Payments Found</h3>
            <p className="text-muted-foreground">
              {bookingId 
                ? "No payments have been made for this booking yet."
                : "You haven't made any payments yet."
              }
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      {!bookingId && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Payments</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{payments.length}</div>
              <p className="text-xs text-muted-foreground">
                {payments.filter(p => p.status === "COMPLETED").length} completed
              </p>
            </CardContent>
          </Card>

          {userRole === "RUNNER" && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${getTotalEarnings().toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">
                  After platform fees
                </p>
              </CardContent>
            </Card>
          )}

          {userRole === "USER" && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${getTotalSpent().toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">
                  Including platform fees
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Payment List */}
      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
          <CardDescription>
            {bookingId ? "Payments for this booking" : "Your payment history"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {payments.map((payment) => (
              <div key={payment.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <Avatar>
                      <AvatarFallback>
                        {userRole === "RUNNER" 
                          ? payment.user?.name?.charAt(0).toUpperCase()
                          : payment.runner?.name?.charAt(0).toUpperCase()
                        }
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <h4 className="font-medium truncate">{payment.booking.title}</h4>
                      {getStatusBadge(payment.status)}
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(payment.createdAt)}</span>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {payment.booking.service.category}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {userRole === "RUNNER" 
                        ? `From: ${payment.user?.name}`
                        : `To: ${payment.runner?.name}`
                      }
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium">
                    {userRole === "RUNNER" 
                      ? `$${payment.netAmount.toFixed(2)}`
                      : `$${payment.amount.toFixed(2)}`
                    }
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {formatDateTime(payment.booking.startTime)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}