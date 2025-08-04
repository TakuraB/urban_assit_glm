"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MainNav } from "@/components/main-nav"
import { 
  Shield, 
  Users, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  MessageSquare,
  Eye,
  Ban,
  Check,
  Clock,
  Flag
} from "lucide-react"

interface Report {
  id: string
  reason: string
  description: string
  status: "PENDING" | "RESOLVED" | "DISMISSED"
  createdAt: string
  reporter: {
    id: string
    name: string
    email: string
  }
  reported: {
    id: string
    name: string
    email: string
    role: string
  }
  bookingId?: string
  messageId?: string
  reviewId?: string
  resolvedBy?: string
  resolvedAt?: string
  resolution?: string
}

interface UserStats {
  totalUsers: number
  activeUsers: number
  suspendedUsers: number
  newUsersToday: number
}

interface ModerationStats {
  totalReports: number
  pendingReports: number
  resolvedToday: number
  averageResolutionTime: number
}

export default function ModeratorDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [reports, setReports] = useState<Report[]>([])
  const [userStats, setUserStats] = useState<UserStats>({
    totalUsers: 0,
    activeUsers: 0,
    suspendedUsers: 0,
    newUsersToday: 0
  })
  const [modStats, setModStats] = useState<ModerationStats>({
    totalReports: 0,
    pendingReports: 0,
    resolvedToday: 0,
    averageResolutionTime: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === "loading") return
    
    if (!session || (session.user.role !== "MODERATOR" && session.user.role !== "ADMIN")) {
      router.push("/dashboard")
      return
    }

    // Mock data for now - will be replaced with API calls
    const mockReports: Report[] = [
      {
        id: "1",
        reason: "Inappropriate Message",
        description: "User sent harassing messages in booking chat",
        status: "PENDING",
        createdAt: "2024-01-20T14:30:00Z",
        reporter: {
          id: "1",
          name: "Alice Johnson",
          email: "alice@example.com"
        },
        reported: {
          id: "2",
          name: "Bob Smith",
          email: "bob@example.com",
          role: "USER"
        },
        messageId: "msg123"
      },
      {
        id: "2",
        reason: "Fake Review",
        description: "User left fake 1-star review after completed booking",
        status: "PENDING",
        createdAt: "2024-01-19T10:15:00Z",
        reporter: {
          id: "3",
          name: "Carol Davis",
          email: "carol@example.com"
        },
        reported: {
          id: "4",
          name: "David Wilson",
          email: "david@example.com",
          role: "USER"
        },
        reviewId: "rev456"
      },
      {
        id: "3",
        reason: "No-show Runner",
        description: "Runner accepted booking but never showed up",
        status: "RESOLVED",
        createdAt: "2024-01-18T16:45:00Z",
        reporter: {
          id: "5",
          name: "Eve Brown",
          email: "eve@example.com"
        },
        reported: {
          id: "6",
          name: "Frank Miller",
          email: "frank@example.com",
          role: "RUNNER"
        },
        bookingId: "book789",
        resolvedBy: "moderator1",
        resolvedAt: "2024-01-19T09:30:00Z",
        resolution: "Warning issued to runner, partial refund processed"
      },
      {
        id: "4",
        reason: "Spam Profile",
        description: "Runner profile contains spam links and fake information",
        status: "PENDING",
        createdAt: "2024-01-21T11:20:00Z",
        reporter: {
          id: "7",
          name: "Grace Lee",
          email: "grace@example.com"
        },
        reported: {
          id: "8",
          name: "Henry Clark",
          email: "henry@example.com",
          role: "RUNNER"
        }
      }
    ]

    const mockUserStats: UserStats = {
      totalUsers: 1542,
      activeUsers: 1245,
      suspendedUsers: 23,
      newUsersToday: 15
    }

    const mockModStats: ModerationStats = {
      totalReports: 342,
      pendingReports: 12,
      resolvedToday: 8,
      averageResolutionTime: 4.2 // hours
    }

    setReports(mockReports)
    setUserStats(mockUserStats)
    setModStats(mockModStats)
    setLoading(false)
  }, [session, status, router])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Clock className="h-4 w-4" />
      case "RESOLVED":
        return <CheckCircle className="h-4 w-4" />
      case "DISMISSED":
        return <Ban className="h-4 w-4" />
      default:
        return <AlertTriangle className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800"
      case "RESOLVED":
        return "bg-green-100 text-green-800"
      case "DISMISSED":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getReportType = (report: Report) => {
    if (report.messageId) return "Message"
    if (report.reviewId) return "Review"
    if (report.bookingId) return "Booking"
    return "Profile"
  }

  const pendingReports = reports.filter(r => r.status === "PENDING")
  const resolvedReports = reports.filter(r => r.status === "RESOLVED")
  const dismissedReports = reports.filter(r => r.status === "DISMISSED")

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!session || (session.user.role !== "MODERATOR" && session.user.role !== "ADMIN")) {
    return null // Will redirect
  }

  return (
    <div className="min-h-screen">
      <MainNav />
      <main className="container mx-auto py-6">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Moderator Dashboard</h1>
            <p className="text-muted-foreground">Review reports and manage platform content</p>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Reports</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{modStats.pendingReports}</div>
                <p className="text-xs text-muted-foreground">Awaiting review</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userStats.activeUsers}</div>
                <p className="text-xs text-muted-foreground">Currently active</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Resolved Today</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{modStats.resolvedToday}</div>
                <p className="text-xs text-muted-foreground">Reports resolved</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Resolution Time</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{modStats.averageResolutionTime}h</div>
                <p className="text-xs text-muted-foreground">Average time</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Recent Reports */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Reports</CardTitle>
                <CardDescription>Latest reports requiring attention</CardDescription>
              </CardHeader>
              <CardContent>
                {reports.length > 0 ? (
                  <div className="space-y-4">
                    {reports.slice(0, 4).map((report) => (
                      <div key={report.id} className="flex items-start justify-between p-3 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge className={getStatusColor(report.status)}>
                              <div className="flex items-center gap-1">
                                {getStatusIcon(report.status)}
                                {report.status}
                              </div>
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {getReportType(report)}
                            </Badge>
                          </div>
                          <p className="font-medium text-sm">{report.reason}</p>
                          <p className="text-xs text-muted-foreground mb-1">
                            Reported by {report.reporter.name} • {new Date(report.createdAt).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Against {report.reported.name} ({report.reported.role})
                          </p>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                          <a href={`/moderator/reports/${report.id}`}>
                            <Eye className="h-3 w-3 mr-1" />
                            Review
                          </a>
                        </Button>
                      </div>
                    ))}
                    <Button variant="outline" className="w-full" asChild>
                      <a href="/moderator/reports">View All Reports</a>
                    </Button>
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    <CheckCircle className="mx-auto h-8 w-8 mb-2" />
                    <p>No reports to review</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* User Management Overview */}
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>Platform user statistics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Total Users</p>
                    <p className="text-2xl font-bold text-blue-600">{userStats.totalUsers}</p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Active Users</p>
                    <p className="text-2xl font-bold text-green-600">{userStats.activeUsers}</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Suspended Users</span>
                    <Badge variant="destructive">{userStats.suspendedUsers}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">New Users Today</span>
                    <Badge variant="secondary">{userStats.newUsersToday}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total Reports</span>
                    <Badge variant="outline">{modStats.totalReports}</Badge>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button className="flex-1" asChild>
                    <a href="/moderator/users">
                      <Users className="mr-2 h-4 w-4" />
                      Manage Users
                    </a>
                  </Button>
                  <Button variant="outline" className="flex-1" asChild>
                    <a href="/moderator/reports">
                      <Flag className="mr-2 h-4 w-4" />
                      View Reports
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Moderation Actions</CardTitle>
              <CardDescription>Quick access to moderation tools</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-4">
                <Button className="h-20 flex-col" asChild>
                  <a href="/moderator/reports?filter=pending">
                    <Shield className="h-6 w-6 mb-2" />
                    Pending Reports
                  </a>
                </Button>
                <Button variant="outline" className="h-20 flex-col" asChild>
                  <a href="/moderator/users">
                    <Users className="h-6 w-6 mb-2" />
                    Manage Users
                  </a>
                </Button>
                <Button variant="outline" className="h-20 flex-col" asChild>
                  <a href="/moderator/reports?filter=resolved">
                    <CheckCircle className="h-6 w-6 mb-2" />
                    Resolved Reports
                  </a>
                </Button>
                <Button variant="outline" className="h-20 flex-col" asChild>
                  <a href="/moderator/analytics">
                    <TrendingUp className="h-6 w-6 mb-2" />
                    Analytics
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Urgent Reports Alert */}
          {pendingReports.length > 0 && (
            <Card className="border-red-200 bg-red-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-800">
                  <AlertTriangle className="h-5 w-5" />
                  Urgent: {pendingReports.length} pending report{pendingReports.length !== 1 ? 's' : ''} require attention
                </CardTitle>
                <CardDescription className="text-red-700">
                  Some reports have been pending for over 24 hours. Please review them promptly.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Button className="bg-red-600 hover:bg-red-700" asChild>
                    <a href="/moderator/reports?filter=pending">Review Pending Reports</a>
                  </Button>
                  <Button variant="outline" className="border-red-600 text-red-600 hover:bg-red-100" asChild>
                    <a href="/moderator/reports">View All Reports</a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Moderation Activity</CardTitle>
              <CardDescription>Latest actions taken by moderators</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="font-medium text-sm">Report #3 resolved</p>
                      <p className="text-xs text-muted-foreground">Warning issued to runner • 2 hours ago</p>
                    </div>
                  </div>
                  <Badge variant="outline">Resolved</Badge>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="font-medium text-sm">User suspended</p>
                      <p className="text-xs text-muted-foreground">Policy violation • 5 hours ago</p>
                    </div>
                  </div>
                  <Badge variant="destructive">Suspended</Badge>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="h-5 w-5 text-yellow-600" />
                    <div>
                      <p className="font-medium text-sm">Message flagged</p>
                      <p className="text-xs text-muted-foreground">Inappropriate content • 1 day ago</p>
                    </div>
                  </div>
                  <Badge variant="outline">Flagged</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}