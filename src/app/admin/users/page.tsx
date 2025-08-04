"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MainNav } from "@/components/main-nav"
import { 
  Users, 
  Search, 
  Filter, 
  MoreHorizontal,
  Ban,
  Check,
  Shield,
  Star,
  Calendar,
  Mail,
  Phone,
  MapPin,
  Activity,
  UserPlus,
  Edit
} from "lucide-react"

interface User {
  id: string
  name: string
  email: string
  role: "USER" | "RUNNER" | "MODERATOR" | "ADMIN"
  status: "ACTIVE" | "SUSPENDED" | "BANNED"
  emailVerified: boolean
  avatar?: string
  phone?: string
  location?: string
  createdAt: string
  lastLogin?: string
  stats: {
    totalBookings: number
    completedBookings: number
    totalSpent: number
    totalEarnings?: number
    averageRating?: number
    reviewCount?: number
  }
}

export default function AdminUsersPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [roleFilter, setRoleFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [selectedUser, setSelectedUser] = useState<User | null>(null)

  useEffect(() => {
    if (status === "loading") return
    
    if (!session || session.user.role !== "ADMIN") {
      router.push("/dashboard")
      return
    }

    // Mock data for now - will be replaced with API calls
    const mockUsers: User[] = [
      {
        id: "1",
        name: "Alice Johnson",
        email: "alice@example.com",
        role: "USER",
        status: "ACTIVE",
        emailVerified: true,
        phone: "+1-555-0123",
        location: "Downtown",
        createdAt: "2024-01-15T10:00:00Z",
        lastLogin: "2024-01-22T14:30:00Z",
        stats: {
          totalBookings: 12,
          completedBookings: 10,
          totalSpent: 650,
          averageRating: 4.2,
          reviewCount: 8
        }
      },
      {
        id: "2",
        name: "Bob Smith",
        email: "bob@example.com",
        role: "RUNNER",
        status: "ACTIVE",
        emailVerified: true,
        phone: "+1-555-0456",
        location: "Midtown",
        createdAt: "2024-01-10T09:00:00Z",
        lastLogin: "2024-01-22T13:15:00Z",
        stats: {
          totalBookings: 25,
          completedBookings: 23,
          totalSpent: 0,
          totalEarnings: 1250,
          averageRating: 4.8,
          reviewCount: 15
        }
      },
      {
        id: "3",
        name: "Carol Davis",
        email: "carol@example.com",
        role: "USER",
        status: "SUSPENDED",
        emailVerified: true,
        phone: "+1-555-0789",
        location: "Uptown",
        createdAt: "2024-01-05T14:00:00Z",
        lastLogin: "2024-01-20T16:45:00Z",
        stats: {
          totalBookings: 8,
          completedBookings: 6,
          totalSpent: 320,
          averageRating: 3.8,
          reviewCount: 5
        }
      },
      {
        id: "4",
        name: "David Wilson",
        email: "david@example.com",
        role: "RUNNER",
        status: "ACTIVE",
        emailVerified: false,
        phone: "+1-555-0321",
        location: "Downtown",
        createdAt: "2024-01-12T11:00:00Z",
        lastLogin: "2024-01-22T12:20:00Z",
        stats: {
          totalBookings: 15,
          completedBookings: 14,
          totalSpent: 0,
          totalEarnings: 750,
          averageRating: 4.5,
          reviewCount: 12
        }
      },
      {
        id: "5",
        name: "Eve Brown",
        email: "eve@example.com",
        role: "MODERATOR",
        status: "ACTIVE",
        emailVerified: true,
        phone: "+1-555-0654",
        location: "Midtown",
        createdAt: "2023-12-01T09:00:00Z",
        lastLogin: "2024-01-22T15:30:00Z",
        stats: {
          totalBookings: 0,
          completedBookings: 0,
          totalSpent: 0
        }
      },
      {
        id: "6",
        name: "Frank Miller",
        email: "frank@example.com",
        role: "RUNNER",
        status: "BANNED",
        emailVerified: true,
        phone: "+1-555-0987",
        location: "Uptown",
        createdAt: "2024-01-08T16:00:00Z",
        lastLogin: "2024-01-18T10:15:00Z",
        stats: {
          totalBookings: 5,
          completedBookings: 3,
          totalSpent: 0,
          totalEarnings: 150,
          averageRating: 2.1,
          reviewCount: 3
        }
      }
    ]

    setUsers(mockUsers)
    setLoading(false)
  }, [session, status, router])

  const handleUserAction = (userId: string, action: "suspend" | "activate" | "ban") => {
    setUsers(prev => prev.map(user => 
      user.id === userId 
        ? { 
            ...user, 
            status: action === "suspend" ? "SUSPENDED" : 
                   action === "activate" ? "ACTIVE" : "BANNED"
          }
        : user
    ))
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "bg-red-100 text-red-800"
      case "MODERATOR":
        return "bg-purple-100 text-purple-800"
      case "RUNNER":
        return "bg-blue-100 text-blue-800"
      case "USER":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "bg-green-100 text-green-800"
      case "SUSPENDED":
        return "bg-yellow-100 text-yellow-800"
      case "BANNED":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return <Check className="h-4 w-4" />
      case "SUSPENDED":
        return <Ban className="h-4 w-4" />
      case "BANNED":
        return <Ban className="h-4 w-4" />
      default:
        return <Activity className="h-4 w-4" />
    }
  }

  const filteredUsers = users.filter(user => {
    const matchesSearch = searchTerm === "" || 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.location?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesRole = roleFilter === "" || user.role === roleFilter
    const matchesStatus = statusFilter === "" || user.status === statusFilter
    
    return matchesSearch && matchesRole && matchesStatus
  })

  const totalUsers = users.length
  const activeUsers = users.filter(u => u.status === "ACTIVE").length
  const suspendedUsers = users.filter(u => u.status === "SUSPENDED").length
  const bannedUsers = users.filter(u => u.status === "BANNED").length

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
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">User Management</h1>
              <p className="text-muted-foreground">Manage all users on the platform</p>
            </div>
            <Button>
              <UserPlus className="mr-2 h-4 w-4" />
              Add User
            </Button>
          </div>

          {/* User Statistics */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalUsers}</div>
                <p className="text-xs text-muted-foreground">Registered users</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                <Check className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{activeUsers}</div>
                <p className="text-xs text-muted-foreground">Currently active</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Suspended</CardTitle>
                <Ban className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{suspendedUsers}</div>
                <p className="text-xs text-muted-foreground">Temporarily suspended</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Banned</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{bannedUsers}</div>
                <p className="text-xs text-muted-foreground">Permanently banned</p>
              </CardContent>
            </Card>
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
                  <label className="text-sm font-medium mb-2 block">Search Users</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by name, email, location..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Role</label>
                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All roles" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All roles</SelectItem>
                      <SelectItem value="USER">User</SelectItem>
                      <SelectItem value="RUNNER">Runner</SelectItem>
                      <SelectItem value="MODERATOR">Moderator</SelectItem>
                      <SelectItem value="ADMIN">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Status</label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All statuses</SelectItem>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                      <SelectItem value="SUSPENDED">Suspended</SelectItem>
                      <SelectItem value="BANNED">Banned</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Users List */}
          <Card>
            <CardHeader>
              <CardTitle>Users ({filteredUsers.length})</CardTitle>
              <CardDescription>Manage user accounts and permissions</CardDescription>
            </CardHeader>
            <CardContent>
              {filteredUsers.length > 0 ? (
                <div className="space-y-4">
                  {filteredUsers.map((user) => (
                    <div key={user.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4 flex-1">
                          <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                            {user.avatar ? (
                              <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
                            ) : (
                              <User className="h-6 w-6 text-gray-500" />
                            )}
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-medium">{user.name}</h3>
                              <Badge className={getRoleColor(user.role)}>
                                {user.role}
                              </Badge>
                              <Badge className={getStatusColor(user.status)}>
                                <div className="flex items-center gap-1">
                                  {getStatusIcon(user.status)}
                                  {user.status}
                                </div>
                              </Badge>
                              {!user.emailVerified && (
                                <Badge variant="outline">Email not verified</Badge>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                              <div className="flex items-center gap-1">
                                <Mail className="h-3 w-3" />
                                {user.email}
                              </div>
                              {user.phone && (
                                <div className="flex items-center gap-1">
                                  <Phone className="h-3 w-3" />
                                  {user.phone}
                                </div>
                              )}
                              {user.location && (
                                <div className="flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />
                                  {user.location}
                                </div>
                              )}
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                              <div>
                                <span className="text-muted-foreground">Joined:</span>
                                <p className="font-medium">
                                  {new Date(user.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Last Login:</span>
                                <p className="font-medium">
                                  {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : "Never"}
                                </p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">
                                  {user.role === "RUNNER" ? "Earnings" : "Spent"}:
                                </span>
                                <p className="font-medium">
                                  ${user.role === "RUNNER" ? user.stats.totalEarnings || 0 : user.stats.totalSpent}
                                </p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Bookings:</span>
                                <p className="font-medium">
                                  {user.stats.totalBookings} ({user.stats.completedBookings} completed)
                                </p>
                              </div>
                            </div>

                            {user.stats.averageRating && (
                              <div className="flex items-center gap-2 mt-2">
                                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                <span className="text-sm font-medium">{user.stats.averageRating}</span>
                                <span className="text-sm text-muted-foreground">
                                  ({user.stats.reviewCount} reviews)
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 ml-4">
                          <Button variant="outline" size="sm" asChild>
                            <a href={`/admin/user/${user.id}`}>
                              <Edit className="h-3 w-3 mr-1" />
                              Edit
                            </a>
                          </Button>
                          
                          {user.status === "ACTIVE" && (
                            <>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleUserAction(user.id, "suspend")}
                              >
                                <Ban className="h-3 w-3 mr-1" />
                                Suspend
                              </Button>
                              <Button 
                                variant="destructive" 
                                size="sm"
                                onClick={() => handleUserAction(user.id, "ban")}
                              >
                                <Shield className="h-3 w-3 mr-1" />
                                Ban
                              </Button>
                            </>
                          )}
                          
                          {user.status === "SUSPENDED" && (
                            <>
                              <Button 
                                size="sm"
                                onClick={() => handleUserAction(user.id, "activate")}
                              >
                                <Check className="h-3 w-3 mr-1" />
                                Activate
                              </Button>
                              <Button 
                                variant="destructive" 
                                size="sm"
                                onClick={() => handleUserAction(user.id, "ban")}
                              >
                                <Shield className="h-3 w-3 mr-1" />
                                Ban
                              </Button>
                            </>
                          )}
                          
                          {user.status === "BANNED" && (
                            <Button 
                              size="sm"
                              onClick={() => handleUserAction(user.id, "activate")}
                            >
                              <Check className="h-3 w-3 mr-1" />
                              Unban
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No users found</h3>
                  <p className="text-muted-foreground mb-4">Try adjusting your filters</p>
                  <Button 
                    variant="outline"
                    onClick={() => {
                      setSearchTerm("")
                      setRoleFilter("")
                      setStatusFilter("")
                    }}
                  >
                    Clear Filters
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}