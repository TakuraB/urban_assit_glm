"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MainNav } from "@/components/main-nav"
import { 
  Shield, 
  Users, 
  AlertTriangle, 
  CheckCircle, 
  Ban,
  Eye,
  MessageSquare,
  Star,
  Calendar,
  Clock,
  Flag,
  Search,
  Filter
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
    avatar?: string
  }
  reported: {
    id: string
    name: string
    email: string
    role: string
    avatar?: string
  }
  bookingId?: string
  messageId?: string
  reviewId?: string
  resolvedBy?: string
  resolvedAt?: string
  resolution?: string
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT"
}

export default function ModeratorReportsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedReport, setSelectedReport] = useState<Report | null>(null)
  const [resolutionAction, setResolutionAction] = useState("")
  const [resolutionNotes, setResolutionNotes] = useState("")
  const [processing, setProcessing] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [priorityFilter, setPriorityFilter] = useState("")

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
        reason: "Harassment in Messages",
        description: "User has been sending inappropriate and harassing messages through the booking chat system. Multiple complaints from different users.",
        status: "PENDING",
        createdAt: "2024-01-20T14:30:00Z",
        priority: "HIGH",
        reporter: {
          id: "1",
          name: "Alice Johnson",
          email: "alice@example.com",
          avatar: "/avatars/alice.jpg"
        },
        reported: {
          id: "2",
          name: "Bob Smith",
          email: "bob@example.com",
          role: "USER",
          avatar: "/avatars/bob.jpg"
        },
        messageId: "msg123"
      },
      {
        id: "2",
        reason: "Fake Review",
        description: "User left a 1-star review with false claims after a completed booking. The runner provided proof of service completion.",
        status: "PENDING",
        createdAt: "2024-01-19T10:15:00Z",
        priority: "MEDIUM",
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
        description: "Runner accepted booking and confirmed attendance but never showed up. User was left waiting and had to make alternative arrangements.",
        status: "RESOLVED",
        createdAt: "2024-01-18T16:45:00Z",
        priority: "HIGH",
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
        resolution: "Warning issued to runner, partial refund processed to user"
      },
      {
        id: "4",
        reason: "Spam Profile",
        description: "Runner profile contains spam links, fake contact information, and misleading service descriptions.",
        status: "PENDING",
        createdAt: "2024-01-21T11:20:00Z",
        priority: "MEDIUM",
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
      },
      {
        id: "5",
        reason: "Inappropriate Profile Photo",
        description: "User profile photo contains inappropriate content that violates community guidelines.",
        status: "DISMISSED",
        createdAt: "2024-01-17T09:30:00Z",
        priority: "LOW",
        reporter: {
          id: "9",
          name: "Ivy Chen",
          email: "ivy@example.com"
        },
        reported: {
          id: "10",
          name: "Jack Davis",
          email: "jack@example.com",
          role: "USER"
        },
        resolvedBy: "moderator2",
        resolvedAt: "2024-01-17T14:15:00Z",
        resolution: "Photo reviewed and found to be within guidelines"
      },
      {
        id: "6",
        reason: "Payment Fraud",
        description: "User attempting to use stolen credit card for booking payments. Multiple failed payment attempts with different cards.",
        status: "PENDING",
        createdAt: "2024-01-22T08:45:00Z",
        priority: "URGENT",
        reporter: {
          id: "11",
          name: "System Alert",
          email: "system@urbanassist.com"
        },
        reported: {
          id: "12",
          name: "Kevin Zhang",
          email: "kevin@example.com",
          role: "USER"
        }
      }
    ]

    setReports(mockReports)
    setLoading(false)
  }, [session, status, router])

  const handleResolveReport = async (reportId: string, action: string) => {
    setProcessing(reportId)
    
    // Simulate API call
    setTimeout(() => {
      setReports(prev => prev.map(report => 
        report.id === reportId 
          ? { 
              ...report, 
              status: "RESOLVED" as const,
              resolvedBy: session?.user?.email || "moderator",
              resolvedAt: new Date().toISOString(),
              resolution: resolutionNotes || `${action} action taken`
            }
          : report
      ))
      setProcessing(null)
      setSelectedReport(null)
      setResolutionAction("")
      setResolutionNotes("")
    }, 1000)
  }

  const handleDismissReport = async (reportId: string) => {
    setProcessing(reportId)
    
    // Simulate API call
    setTimeout(() => {
      setReports(prev => prev.map(report => 
        report.id === reportId 
          ? { 
              ...report, 
              status: "DISMISSED" as const,
              resolvedBy: session?.user?.email || "moderator",
              resolvedAt: new Date().toISOString(),
              resolution: resolutionNotes || "Report dismissed after review"
            }
          : report
      ))
      setProcessing(null)
      setSelectedReport(null)
      setResolutionAction("")
      setResolutionNotes("")
    }, 1000)
  }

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

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "URGENT":
        return "bg-red-100 text-red-800"
      case "HIGH":
        return "bg-orange-100 text-orange-800"
      case "MEDIUM":
        return "bg-yellow-100 text-yellow-800"
      case "LOW":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getReportType = (report: Report) => {
    if (report.messageId) return { icon: MessageSquare, name: "Message" }
    if (report.reviewId) return { icon: Star, name: "Review" }
    if (report.bookingId) return { icon: Calendar, name: "Booking" }
    return { icon: Users, name: "Profile" }
  }

  const filteredReports = reports.filter(report => {
    const matchesSearch = searchTerm === "" || 
      report.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.reporter.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.reported.name.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === "" || report.status === statusFilter
    const matchesPriority = priorityFilter === "" || report.priority === priorityFilter
    
    return matchesSearch && matchesStatus && matchesPriority
  })

  const pendingReports = filteredReports.filter(r => r.status === "PENDING")
  const resolvedReports = filteredReports.filter(r => r.status === "RESOLVED")
  const dismissedReports = filteredReports.filter(r => r.status === "DISMISSED")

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

  const ReportCard = ({ report }: { report: Report }) => {
    const reportType = getReportType(report)
    const Icon = reportType.icon

    return (
      <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedReport(report)}>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Badge className={getStatusColor(report.status)}>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(report.status)}
                    {report.status}
                  </div>
                </Badge>
                <Badge className={getPriorityColor(report.priority)}>
                  {report.priority}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  <Icon className="h-3 w-3 mr-1" />
                  {reportType.name}
                </Badge>
              </div>
              <CardTitle className="text-lg">{report.reason}</CardTitle>
              <CardDescription className="mt-1 line-clamp-2">
                {report.description}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Reported by</p>
              <p className="font-medium">{report.reporter.name}</p>
              <p className="text-xs text-muted-foreground">{report.reporter.email}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Reported user</p>
              <p className="font-medium">{report.reported.name}</p>
              <p className="text-xs text-muted-foreground">{report.reported.role} • {report.reported.email}</p>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t">
            <p className="text-xs text-muted-foreground">
              Reported on {new Date(report.createdAt).toLocaleDateString()} at {new Date(report.createdAt).toLocaleTimeString()}
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="min-h-screen">
      <MainNav />
      <main className="container mx-auto py-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Reports Management</h1>
              <p className="text-muted-foreground">Review and manage platform reports</p>
            </div>
          </div>

          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className="text-sm font-medium mb-2 block">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      placeholder="Search reports..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border rounded-md"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Status</label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All statuses</SelectItem>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="RESOLVED">Resolved</SelectItem>
                      <SelectItem value="DISMISSED">Dismissed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Priority</label>
                  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All priorities" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All priorities</SelectItem>
                      <SelectItem value="URGENT">Urgent</SelectItem>
                      <SelectItem value="HIGH">High</SelectItem>
                      <SelectItem value="MEDIUM">Medium</SelectItem>
                      <SelectItem value="LOW">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Reports List */}
          <Tabs defaultValue="all" className="space-y-4">
            <TabsList>
              <TabsTrigger value="all">
                All ({filteredReports.length})
              </TabsTrigger>
              <TabsTrigger value="pending">
                Pending ({pendingReports.length})
              </TabsTrigger>
              <TabsTrigger value="resolved">
                Resolved ({resolvedReports.length})
              </TabsTrigger>
              <TabsTrigger value="dismissed">
                Dismissed ({dismissedReports.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-4">
              {filteredReports.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {filteredReports.map((report) => (
                    <ReportCard key={report.id} report={report} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <AlertTriangle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No reports found</h3>
                    <p className="text-muted-foreground">Try adjusting your filters</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="pending" className="space-y-4">
              {pendingReports.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {pendingReports.map((report) => (
                    <ReportCard key={report.id} report={report} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <CheckCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No pending reports</h3>
                    <p className="text-muted-foreground">Great job! All reports have been reviewed.</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="resolved" className="space-y-4">
              {resolvedReports.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {resolvedReports.map((report) => (
                    <ReportCard key={report.id} report={report} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <CheckCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No resolved reports</h3>
                    <p className="text-muted-foreground">Resolved reports will appear here</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="dismissed" className="space-y-4">
              {dismissedReports.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {dismissedReports.map((report) => (
                    <ReportCard key={report.id} report={report} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <Ban className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No dismissed reports</h3>
                    <p className="text-muted-foreground">Dismissed reports will appear here</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>

          {/* Report Detail Modal */}
          {selectedReport && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-xl">{selectedReport.reason}</CardTitle>
                      <CardDescription>Report ID: {selectedReport.id}</CardDescription>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => setSelectedReport(null)}
                    >
                      ×
                    </Button>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge className={getStatusColor(selectedReport.status)}>
                      {selectedReport.status}
                    </Badge>
                    <Badge className={getPriorityColor(selectedReport.priority)}>
                      {selectedReport.priority} Priority
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-2">Description</h4>
                    <p className="text-sm text-muted-foreground">{selectedReport.description}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium mb-2">Reported By</h4>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="font-medium">{selectedReport.reporter.name}</p>
                        <p className="text-sm text-muted-foreground">{selectedReport.reporter.email}</p>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Reported User</h4>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="font-medium">{selectedReport.reported.name}</p>
                        <p className="text-sm text-muted-foreground">{selectedReport.reported.role}</p>
                        <p className="text-sm text-muted-foreground">{selectedReport.reported.email}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Report Details</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Created:</span>
                        <p className="font-medium">
                          {new Date(selectedReport.createdAt).toLocaleDateString()} at {new Date(selectedReport.createdAt).toLocaleTimeString()}
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Report Type:</span>
                        <p className="font-medium">{getReportType(selectedReport).name}</p>
                      </div>
                    </div>
                  </div>

                  {selectedReport.status === "PENDING" && (
                    <div>
                      <h4 className="font-medium mb-2">Resolution Action</h4>
                      <Select value={resolutionAction} onValueChange={setResolutionAction}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select action" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="warning">Issue Warning</SelectItem>
                          <SelectItem value="suspend">Suspend User</SelectItem>
                          <SelectItem value="ban">Ban User</SelectItem>
                          <SelectItem value="remove_content">Remove Content</SelectItem>
                          <SelectItem value="other">Other Action</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      <div className="mt-4">
                        <label className="text-sm font-medium mb-2 block">Resolution Notes</label>
                        <Textarea
                          placeholder="Describe the action taken and any additional notes..."
                          value={resolutionNotes}
                          onChange={(e) => setResolutionNotes(e.target.value)}
                          rows={3}
                        />
                      </div>

                      <div className="flex gap-2 mt-4">
                        <Button 
                          onClick={() => handleResolveReport(selectedReport.id, resolutionAction)}
                          disabled={!resolutionAction || processing === selectedReport.id}
                        >
                          {processing === selectedReport.id ? "Processing..." : "Resolve Report"}
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => handleDismissReport(selectedReport.id)}
                          disabled={processing === selectedReport.id}
                        >
                          {processing === selectedReport.id ? "Processing..." : "Dismiss Report"}
                        </Button>
                        <Button variant="ghost" onClick={() => setSelectedReport(null)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}

                  {selectedReport.status !== "PENDING" && (
                    <div>
                      <h4 className="font-medium mb-2">Resolution Information</h4>
                      <div className="bg-green-50 p-3 rounded-lg">
                        <p className="font-medium text-green-800">{selectedReport.resolution}</p>
                        {selectedReport.resolvedBy && (
                          <p className="text-sm text-green-600 mt-1">
                            Resolved by {selectedReport.resolvedBy} on {selectedReport.resolvedAt ? new Date(selectedReport.resolvedAt).toLocaleDateString() : ''}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}