"use client"

import { useSession } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { MainNav } from "@/components/main-nav"
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Star, 
  DollarSign,
  User,
  AlertCircle,
  CheckCircle,
  Loader2
} from "lucide-react"

interface Runner {
  id: string
  name: string
  email: string
  location: string
  hourlyRate: number
  totalRating: number
  reviewCount: number
  isActive: boolean
  bio?: string
  services: Array<{
    id: string
    name: string
    category: string
  }>
  completedTasks: number
  avatar?: string
}

interface Service {
  id: string
  name: string
  description?: string
  category: string
}

export default function BookRunnerPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const runnerId = searchParams.get("id")
  
  const [runner, setRunner] = useState<Runner | null>(null)
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  
  const [formData, setFormData] = useState({
    serviceId: "",
    title: "",
    description: "",
    location: "",
    startTime: "",
    duration: 60, // in minutes
  })

  useEffect(() => {
    if (status === "loading") return
    
    if (!session || session.user.role !== "USER") {
      router.push("/dashboard")
      return
    }

    if (!runnerId) {
      router.push("/user/browse-runners")
      return
    }

    // Mock data for now - will be replaced with API calls
    const mockRunner: Runner = {
      id: runnerId,
      name: "John Doe",
      email: "john@example.com",
      location: "Downtown",
      hourlyRate: 25,
      totalRating: 4.8,
      reviewCount: 42,
      isActive: true,
      bio: "Experienced runner specializing in shopping and delivery services. Reliable, punctual, and customer-focused. I have been helping people in the downtown area for over 2 years with excellent feedback from all my clients.",
      services: [
        { id: "1", name: "Shopping", category: "Errands" },
        { id: "2", name: "Delivery", category: "Transportation" }
      ],
      completedTasks: 156,
      avatar: "/avatars/john.jpg"
    }

    const mockServices: Service[] = [
      { id: "1", name: "Shopping", description: "Grocery shopping, personal shopping", category: "Errands" },
      { id: "2", name: "Delivery", description: "Package delivery, food delivery", category: "Transportation" },
      { id: "3", name: "Transportation", description: "Rides, airport pickups", category: "Travel" },
      { id: "4", name: "Home Help", description: "Cleaning, organization", category: "Household" }
    ]

    setRunner(mockRunner)
    setServices(mockServices)
    setLoading(false)
  }, [session, status, router, runnerId])

  const calculateTotalPrice = () => {
    if (!runner) return 0
    return (runner.hourlyRate * formData.duration / 60).toFixed(2)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError("")
    setSuccess("")

    if (!runner) return

    try {
      const startTime = new Date(formData.startTime)
      const endTime = new Date(startTime.getTime() + formData.duration * 60000)

      const bookingData = {
        runnerId: runner.id,
        serviceId: formData.serviceId,
        title: formData.title,
        description: formData.description,
        location: formData.location,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        duration: formData.duration,
        totalPrice: parseFloat(calculateTotalPrice()),
      }

      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bookingData),
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess("Booking request sent successfully! The runner will review your request.")
        // Reset form
        setFormData({
          serviceId: "",
          title: "",
          description: "",
          location: "",
          startTime: "",
          duration: 60,
        })
        
        // Redirect to bookings page after a delay
        setTimeout(() => {
          router.push("/user/bookings")
        }, 2000)
      } else {
        setError(data.error || "Failed to create booking")
      }
    } catch (error) {
      setError("An error occurred. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!session || session.user.role !== "USER" || !runner) {
    return null // Will redirect
  }

  return (
    <div className="min-h-screen">
      <MainNav />
      <main className="container mx-auto py-6">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Book {runner.name}</h1>
            <p className="text-muted-foreground">Schedule a service with this runner</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Runner Info */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                      {runner.avatar ? (
                        <img src={runner.avatar} alt={runner.name} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <User className="h-8 w-8 text-gray-500" />
                      )}
                    </div>
                    <div>
                      <CardTitle className="text-xl">{runner.name}</CardTitle>
                      <CardDescription className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {runner.location}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">{runner.totalRating}</span>
                      <span className="text-sm text-muted-foreground">({runner.reviewCount} reviews)</span>
                    </div>
                    <Badge variant={runner.isActive ? "default" : "secondary"}>
                      {runner.isActive ? "Available" : "Busy"}
                    </Badge>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">Hourly Rate</p>
                    <p className="text-lg font-semibold">${runner.hourlyRate}/hour</p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">Completed Tasks</p>
                    <p className="font-medium">{runner.completedTasks}</p>
                  </div>

                  <div>
                    <p className="text-sm font-medium mb-2">Services</p>
                    <div className="flex flex-wrap gap-2">
                      {runner.services.map((service) => (
                        <Badge key={service.id} variant="outline">
                          {service.name}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {runner.bio && (
                    <div>
                      <p className="text-sm font-medium mb-2">About</p>
                      <p className="text-sm text-muted-foreground">{runner.bio}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Booking Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Booking Details</CardTitle>
                  <CardDescription>Fill in the details for your booking request</CardDescription>
                </CardHeader>
                <CardContent>
                  {error && (
                    <Alert variant="destructive" className="mb-4">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  {success && (
                    <Alert className="mb-4 border-green-200 bg-green-50">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <AlertDescription className="text-green-700">{success}</AlertDescription>
                    </Alert>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="service">Service Type</Label>
                      <Select value={formData.serviceId} onValueChange={(value) => setFormData(prev => ({ ...prev, serviceId: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a service" />
                        </SelectTrigger>
                        <SelectContent>
                          {runner.services.map((service) => (
                            <SelectItem key={service.id} value={service.id}>
                              {service.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="title">Booking Title</Label>
                      <Input
                        id="title"
                        placeholder="e.g., Grocery Shopping, Airport Pickup"
                        value={formData.title}
                        onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        placeholder="Describe what you need help with..."
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        rows={3}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        placeholder="Enter the address or location"
                        value={formData.location}
                        onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="startTime">Start Date & Time</Label>
                        <Input
                          id="startTime"
                          type="datetime-local"
                          value={formData.startTime}
                          onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                          min={new Date().toISOString().slice(0, 16)}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="duration">Duration (minutes)</Label>
                        <Select value={formData.duration.toString()} onValueChange={(value) => setFormData(prev => ({ ...prev, duration: parseInt(value) }))}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="30">30 minutes</SelectItem>
                            <SelectItem value="60">1 hour</SelectItem>
                            <SelectItem value="90">1.5 hours</SelectItem>
                            <SelectItem value="120">2 hours</SelectItem>
                            <SelectItem value="180">3 hours</SelectItem>
                            <SelectItem value="240">4 hours</SelectItem>
                            <SelectItem value="300">5 hours</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Price Breakdown</span>
                      </div>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>{runner.name}'s hourly rate:</span>
                          <span>${runner.hourlyRate}/hour</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Duration:</span>
                          <span>{formData.duration} minutes ({(formData.duration / 60).toFixed(1)} hours)</span>
                        </div>
                        <div className="flex justify-between font-medium text-lg border-t pt-2">
                          <span>Total Price:</span>
                          <span>${calculateTotalPrice()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button type="submit" className="flex-1" disabled={submitting}>
                        {submitting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Creating Booking...
                          </>
                        ) : (
                          "Send Booking Request"
                        )}
                      </Button>
                      <Button type="button" variant="outline" onClick={() => router.back()}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}