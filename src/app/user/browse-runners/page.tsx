"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { MainNav } from "@/components/main-nav"
import { 
  Search, 
  MapPin, 
  Star, 
  Clock, 
  Filter,
  ShoppingCart,
  Car,
  Package,
  Home,
  User
} from "lucide-react"

interface Runner {
  id: string
  name: string
  location: string
  hourlyRate: number
  totalRating: number
  reviewCount: number
  isActive: boolean
  bio?: string
  services: Array<{
    name: string
    category: string
  }>
  completedTasks: number
}

export default function BrowseRunnersPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [runners, setRunners] = useState<Runner[]>([])
  const [filteredRunners, setFilteredRunners] = useState<Runner[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [locationFilter, setLocationFilter] = useState("")
  const [serviceFilter, setServiceFilter] = useState("")
  const [minRating, setMinRating] = useState("")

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
        bio: "Experienced runner specializing in shopping and delivery services. Reliable and punctual.",
        services: [
          { name: "Shopping", category: "Errands" },
          { name: "Delivery", category: "Transportation" }
        ],
        completedTasks: 156
      },
      {
        id: "2",
        name: "Jane Smith",
        location: "Midtown",
        hourlyRate: 30,
        totalRating: 4.9,
        reviewCount: 28,
        isActive: true,
        bio: "Professional driver and home helper. Great with transportation and household tasks.",
        services: [
          { name: "Transportation", category: "Travel" },
          { name: "Home Help", category: "Household" }
        ],
        completedTasks: 89
      },
      {
        id: "3",
        name: "Mike Johnson",
        location: "Uptown",
        hourlyRate: 35,
        totalRating: 4.7,
        reviewCount: 35,
        isActive: false,
        bio: "Specialized in package delivery and courier services. Fast and secure.",
        services: [
          { name: "Delivery", category: "Transportation" },
          { name: "Shopping", category: "Errands" }
        ],
        completedTasks: 203
      },
      {
        id: "4",
        name: "Sarah Wilson",
        location: "Downtown",
        hourlyRate: 28,
        totalRating: 4.6,
        reviewCount: 19,
        isActive: true,
        bio: "Organized and detail-oriented helper for shopping and household tasks.",
        services: [
          { name: "Shopping", category: "Errands" },
          { name: "Home Help", category: "Household" }
        ],
        completedTasks: 67
      }
    ]

    setRunners(mockRunners)
    setFilteredRunners(mockRunners)
    setLoading(false)
  }, [session, status, router])

  useEffect(() => {
    let filtered = runners

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(runner => 
        runner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        runner.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        runner.bio?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        runner.services.some(service => 
          service.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    }

    // Location filter
    if (locationFilter) {
      filtered = filtered.filter(runner => 
        runner.location.toLowerCase().includes(locationFilter.toLowerCase())
      )
    }

    // Service filter
    if (serviceFilter) {
      filtered = filtered.filter(runner => 
        runner.services.some(service => 
          service.name.toLowerCase().includes(serviceFilter.toLowerCase())
        )
      )
    }

    // Rating filter
    if (minRating) {
      const rating = parseFloat(minRating)
      filtered = filtered.filter(runner => runner.totalRating >= rating)
    }

    setFilteredRunners(filtered)
  }, [runners, searchTerm, locationFilter, serviceFilter, minRating])

  const getServiceIcon = (serviceName: string) => {
    switch (serviceName.toLowerCase()) {
      case "shopping":
        return <ShoppingCart className="h-4 w-4" />
      case "transportation":
        return <Car className="h-4 w-4" />
      case "delivery":
        return <Package className="h-4 w-4" />
      case "home help":
        return <Home className="h-4 w-4" />
      default:
        return <User className="h-4 w-4" />
    }
  }

  const uniqueLocations = Array.from(new Set(runners.map(r => r.location)))
  const uniqueServices = Array.from(new Set(runners.flatMap(r => r.services.map(s => s.name))))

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

  return (
    <div className="min-h-screen">
      <MainNav />
      <main className="container mx-auto py-6">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Browse Runners</h1>
            <p className="text-muted-foreground">Find trusted local runners for your needs</p>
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
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <div>
                  <label className="text-sm font-medium mb-2 block">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search runners..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Location</label>
                  <Select value={locationFilter} onValueChange={setLocationFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All locations" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All locations</SelectItem>
                      {uniqueLocations.map(location => (
                        <SelectItem key={location} value={location}>{location}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Service</label>
                  <Select value={serviceFilter} onValueChange={setServiceFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All services" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All services</SelectItem>
                      {uniqueServices.map(service => (
                        <SelectItem key={service} value={service}>{service}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Min Rating</label>
                  <Select value={minRating} onValueChange={setMinRating}>
                    <SelectTrigger>
                      <SelectValue placeholder="Any rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Any rating</SelectItem>
                      <SelectItem value="4.5">4.5+ stars</SelectItem>
                      <SelectItem value="4.0">4.0+ stars</SelectItem>
                      <SelectItem value="3.5">3.5+ stars</SelectItem>
                      <SelectItem value="3.0">3.0+ stars</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setSearchTerm("")
                      setLocationFilter("")
                      setServiceFilter("")
                      setMinRating("")
                    }}
                    className="w-full"
                  >
                    Clear Filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          <div>
            <p className="text-sm text-muted-foreground mb-4">
              {filteredRunners.length} runner{filteredRunners.length !== 1 ? 's' : ''} found
            </p>
            
            {filteredRunners.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredRunners.map((runner) => (
                  <Card key={runner.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-xl">{runner.name}</CardTitle>
                          <CardDescription className="flex items-center gap-1 mt-1">
                            <MapPin className="h-3 w-3" />
                            {runner.location}
                          </CardDescription>
                        </div>
                        <Badge variant={runner.isActive ? "default" : "secondary"}>
                          {runner.isActive ? "Available" : "Busy"}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {runner.bio && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {runner.bio}
                        </p>
                      )}
                      
                      <div>
                        <p className="text-sm font-medium mb-2">Services</p>
                        <div className="flex flex-wrap gap-2">
                          {runner.services.map((service, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {getServiceIcon(service.name)}
                              <span className="ml-1">{service.name}</span>
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium">{runner.totalRating}</span>
                          <span className="text-muted-foreground">({runner.reviewCount})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          <span className="font-medium">${runner.hourlyRate}/hr</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{runner.completedTasks}</span>
                          <span className="text-muted-foreground">tasks</span>
                        </div>
                      </div>

                      <div className="flex gap-2 pt-2">
                        <Button className="flex-1" asChild>
                          <a href={`/user/book-runner/${runner.id}`}>Book Now</a>
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                          <a href={`/runner/profile/${runner.id}`}>View Profile</a>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <p className="text-muted-foreground">No runners found matching your criteria.</p>
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={() => {
                      setSearchTerm("")
                      setLocationFilter("")
                      setServiceFilter("")
                      setMinRating("")
                    }}
                  >
                    Clear Filters
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}