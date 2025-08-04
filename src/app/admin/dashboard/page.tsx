"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MainNav } from "@/components/main-nav"
import { 
  Users, 
  TrendingUp, 
  DollarSign, 
  Calendar, 
  Settings,
  AlertTriangle,
  CheckCircle,
  Activity,
  BarChart3,
  PieChart,
  Server,
  CreditCard,
  Shield,
  MessageSquare,
  Star,
  Clock
} from "lucide-react"

interface PlatformStats {
  totalUsers: number
  activeUsers: number
  totalRunners: number
  totalBookings: number
  revenue: {
    today: number
    thisMonth: number
    thisYear: number
    total: number
  }
  bookings: {
    today: number
    thisWeek: number
    thisMonth: number
  }
  growth: {
    users: number
    revenue: number
    bookings: number
  }
}

interface SystemHealth {
  serverStatus: "online" | "offline" | "degraded"
  databaseStatus: "online" | "offline" | "degraded"
  paymentGateway: "online" | "offline" | "degraded"
  uptime: number
  responseTime: number
  errorRate: number
}

interface RecentActivity {
  id: string
  type: "user_signup" | "booking_created" | "payment_processed" | "report_filed" | "system_alert"
  description: string
  timestamp: string
  severity?: "low" | "medium" | "high" | "critical"
}

export default function AdminDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<PlatformStats>({
    totalUsers: 0,
    activeUsers: 0,
    totalRunners: 0,
    totalBookings: 0,
    revenue: {
      today: 0,
      thisMonth: 0,
      thisYear: 0,
      total: 0
    },
    bookings: {
      today: 0,
      thisWeek: 0,
      thisMonth: 0
    },
    growth: {
      users: 0,
      revenue: 0,
      bookings: 0
    }
  })
  const [systemHealth, setSystemHealth] = useState<SystemHealth>({
    serverStatus: "online",
    databaseStatus: "online",
    paymentGateway: "online",
    uptime: 99.9,
    responseTime: 150,
    errorRate: 0.1
  })
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === "loading") return
    
    if (!session || session.user.role !== "ADMIN") {
      router.push("/dashboard")
      return
    }

    // Mock data for now - will be replaced with API calls
    const mockStats: PlatformStats = {
      totalUsers: 1542,
      activeUsers: 1245,
      totalRunners: 342,
      totalBookings: 2847,
      revenue: {
        today: 1250,
        thisMonth: 28500,
        thisYear: 342000,
        total: 1250000
      },
      bookings: {
        today: 45,
        thisWeek: 287,
        thisMonth: 1145
      },
      growth: {
        users: 12.5,
        revenue: 18.3,
        bookings: 15.7
      }
    }

    const mockSystemHealth: SystemHealth = {
      serverStatus: "online",
      databaseStatus: "online",
      paymentGateway: "online",
      uptime: 99.9,
      responseTime: 150,
      errorRate: 0.1
    }

    const mockRecentActivity: RecentActivity[] = [
      {
        id: "1",
        type: "user_signup",
        description: "New user registration: Alice Johnson",
        timestamp: "2024-01-22T14:30:00Z",
        severity: "low"
      },
      {
        id: "2",
        type: "booking_created",
        description: "New booking created: Grocery Shopping - $50",
        timestamp: "2024-01-22T14:25:00Z",
        severity: "low"
      },
      {
        id: "3",
        type: "payment_processed",
        description: "Payment processed successfully: $125.00",
        timestamp: "2024-01-22T14:20:00Z",
        severity: "low"
      },
      {
        id: "4",
        type: "report_filed",
        description: "New report filed: Inappropriate messages",
        timestamp: "2024-01-22T14:15:00Z",
        severity: "medium"
      },
      {
        id: "5",
        type: "system_alert",
        description: "High memory usage detected on server",
        timestamp: "2024-01-22T14:10:00Z",
        severity: "high"
      }
    ]

    setStats(mockStats)
    setSystemHealth(mockSystemHealth)
    setRecentActivity(mockRecentActivity)
    setLoading(false)
  }, [session, status, router])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "text-green-600"
      case "degraded":
        return "text-yellow-600"
      case "offline":
        return "text-red-600"
      default:
        return "text-gray-600"
    }
  }

  const getSeverityColor = (severity?: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-100 text-red-800"
      case "high":
        return "bg-orange-100 text-orange-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "low":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "user_signup":
        return <Users className="h-4 w-4" />
      case "booking_created":
        return <Calendar className="h-4 w-4" />
      case "payment_processed":
        return <CreditCard className="h-4 w-4" />
      case "report_filed":
        return <Shield className="h-4 w-4" />
      case "system_alert":
        return <AlertTriangle className="h-4 w-4" />
      default:
        return <Activity className="h-4 w-4" />
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!session || session.user.role !== "ADMIN") {
    return null // Will redirect
  }

  return (
    <div className="min-h-screen">
      <MainNav />
      <main className="container mx-auto py-6">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground">Platform analytics and administration</p>
          </div>

          {/* Key Metrics */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  +{stats.growth.users}% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${(stats.revenue.total / 1000000).toFixed(1)}M</div>
                <p className="text-xs text-muted-foreground">
                  +{stats.growth.revenue}% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Bookings</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.bookings.today}</div>
                <p className="text-xs text-muted-foreground">
                  +{stats.growth.bookings}% from last week
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Platform Health</CardTitle>
                <Server className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{systemHealth.uptime}%</div>
                <p className="text-xs text-muted-foreground">
                  Uptime this month
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Revenue Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Revenue Overview
                </CardTitle>
                <CardDescription>Platform revenue breakdown</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Today</p>
                    <p className="text-2xl font-bold text-green-600">${stats.revenue.today}</p>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-muted-foreground">This Month</p>
                    <p className="text-2xl font-bold text-blue-600">${stats.revenue.thisMonth.toLocaleString()}</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">This Year</span>
                    <span className="font-medium">${stats.revenue.thisYear.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total Revenue</span>
                    <span className="font-medium">${stats.revenue.total.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Avg. per Booking</span>
                    <span className="font-medium">
                      ${Math.round(stats.revenue.total / stats.totalBookings)}
                    </span>
                  </div>
                </div>

                <Button className="w-full" asChild>
                  <a href="/admin/analytics">
                    <BarChart3 className="mr-2 h-4 w-4" />
                    View Detailed Analytics
                  </a>
                </Button>
              </CardContent>
            </Card>

            {/* System Health */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Server className="h-5 w-5" />
                  System Health
                </CardTitle>
                <CardDescription>Platform status and performance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Server Status</span>
                    <span className={`font-medium ${getStatusColor(systemHealth.serverStatus)}`}>
                      {systemHealth.serverStatus.charAt(0).toUpperCase() + systemHealth.serverStatus.slice(1)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Database</span>
                    <span className={`font-medium ${getStatusColor(systemHealth.databaseStatus)}`}>
                      {systemHealth.databaseStatus.charAt(0).toUpperCase() + systemHealth.databaseStatus.slice(1)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Payment Gateway</span>
                    <span className={`font-medium ${getStatusColor(systemHealth.paymentGateway)}`}>
                      {systemHealth.paymentGateway.charAt(0).toUpperCase() + systemHealth.paymentGateway.slice(1)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Response Time</span>
                    <span className="font-medium">{systemHealth.responseTime}ms</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Error Rate</span>
                    <span className="font-medium">{systemHealth.errorRate}%</span>
                  </div>
                </div>

                <div className="pt-2 border-t">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">System Status</span>
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="mr-1 h-3 w-3" />
                      All Systems Operational
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* User Statistics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                User Statistics
              </CardTitle>
              <CardDescription>Platform user metrics and demographics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Total Users</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.totalUsers}</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Active Users</p>
                  <p className="text-2xl font-bold text-green-600">{stats.activeUsers}</p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Total Runners</p>
                  <p className="text-2xl font-bold text-purple-600">{stats.totalRunners}</p>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Active Today</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {Math.round(stats.activeUsers * 0.3)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Recent Activity
              </CardTitle>
              <CardDescription>Latest system and user activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getActivityIcon(activity.type)}
                      <div>
                        <p className="font-medium text-sm">{activity.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(activity.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    {activity.severity && (
                      <Badge className={getSeverityColor(activity.severity)}>
                        {activity.severity}
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Admin Actions</CardTitle>
              <CardDescription>Platform management tools</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-4">
                <Button className="h-20 flex-col" asChild>
                  <a href="/admin/analytics">
                    <BarChart3 className="h-6 w-6 mb-2" />
                    Analytics
                  </a>
                </Button>
                <Button variant="outline" className="h-20 flex-col" asChild>
                  <a href="/admin/users">
                    <Users className="h-6 w-6 mb-2" />
                    Manage Users
                  </a>
                </Button>
                <Button variant="outline" className="h-20 flex-col" asChild>
                  <a href="/admin/settings">
                    <Settings className="h-6 w-6 mb-2" />
                    Settings
                  </a>
                </Button>
                <Button variant="outline" className="h-20 flex-col" asChild>
                  <a href="/moderator/reports">
                    <Shield className="h-6 w-6 mb-2" />
                    Moderation
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* System Alerts */}
          {recentActivity.some(a => a.severity === "high" || a.severity === "critical") && (
            <Card className="border-red-200 bg-red-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-800">
                  <AlertTriangle className="h-5 w-5" />
                  System Alerts
                </CardTitle>
                <CardDescription className="text-red-700">
                  Attention required for the following system issues
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {recentActivity
                    .filter(a => a.severity === "high" || a.severity === "critical")
                    .map((activity) => (
                      <div key={activity.id} className="flex items-center justify-between p-2 bg-white rounded border">
                        <div className="flex items-center gap-2">
                          {getActivityIcon(activity.type)}
                          <span className="text-sm">{activity.description}</span>
                        </div>
                        <Badge className={getSeverityColor(activity.severity)}>
                          {activity.severity}
                        </Badge>
                      </div>
                    ))}
                </div>
                <Button className="mt-4 bg-red-600 hover:bg-red-700" asChild>
                  <a href="/admin/system">View System Logs</a>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}