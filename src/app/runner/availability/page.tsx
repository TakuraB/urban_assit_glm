"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { MainNav } from "@/components/main-nav"
import { 
  Calendar, 
  Clock, 
  Plus, 
  Trash2, 
  Edit,
  Save,
  X,
  AlertCircle,
  CheckCircle
} from "lucide-react"

interface AvailabilitySlot {
  id: string
  startTime: string
  endTime: string
  isAvailable: boolean
  isRecurring: boolean
  recurringPattern?: string
}

interface Service {
  id: string
  name: string
  description?: string
  category: string
}

export default function RunnerAvailabilityPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [availabilitySlots, setAvailabilitySlots] = useState<AvailabilitySlot[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [editingSlot, setEditingSlot] = useState<string | null>(null)
  const [newSlot, setNewSlot] = useState({
    startTime: "",
    endTime: "",
    isRecurring: false,
    recurringPattern: "weekly"
  })
  const [showAddForm, setShowAddForm] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (status === "loading") return
    
    if (!session || session.user.role !== "RUNNER") {
      router.push("/dashboard")
      return
    }

    // Mock data for now - will be replaced with API calls
    const mockSlots: AvailabilitySlot[] = [
      {
        id: "1",
        startTime: "2024-01-22T09:00:00Z",
        endTime: "2024-01-22T17:00:00Z",
        isAvailable: true,
        isRecurring: true,
        recurringPattern: "weekly"
      },
      {
        id: "2",
        startTime: "2024-01-23T09:00:00Z",
        endTime: "2024-01-23T17:00:00Z",
        isAvailable: true,
        isRecurring: true,
        recurringPattern: "weekly"
      },
      {
        id: "3",
        startTime: "2024-01-24T09:00:00Z",
        endTime: "2024-01-24T17:00:00Z",
        isAvailable: true,
        isRecurring: true,
        recurringPattern: "weekly"
      },
      {
        id: "4",
        startTime: "2024-01-25T09:00:00Z",
        endTime: "2024-01-25T17:00:00Z",
        isAvailable: true,
        isRecurring: true,
        recurringPattern: "weekly"
      },
      {
        id: "5",
        startTime: "2024-01-26T09:00:00Z",
        endTime: "2024-01-26T17:00:00Z",
        isAvailable: true,
        isRecurring: true,
        recurringPattern: "weekly"
      },
      {
        id: "6",
        startTime: "2024-01-20T14:00:00Z",
        endTime: "2024-01-20T18:00:00Z",
        isAvailable: false,
        isRecurring: false
      }
    ]

    const mockServices: Service[] = [
      {
        id: "1",
        name: "Shopping",
        description: "Grocery shopping, personal shopping",
        category: "Errands"
      },
      {
        id: "2",
        name: "Transportation",
        description: "Airport pickups, rides, errands",
        category: "Travel"
      },
      {
        id: "3",
        name: "Delivery",
        description: "Package pickup, food delivery",
        category: "Logistics"
      },
      {
        id: "4",
        name: "Home Help",
        description: "Cleaning, organization, minor repairs",
        category: "Household"
      }
    ]

    setAvailabilitySlots(mockSlots)
    setServices(mockServices)
    setLoading(false)
  }, [session, status, router])

  const handleAddSlot = async () => {
    if (!newSlot.startTime || !newSlot.endTime) return

    setSaving(true)
    
    // Simulate API call
    setTimeout(() => {
      const slot: AvailabilitySlot = {
        id: Date.now().toString(),
        startTime: newSlot.startTime,
        endTime: newSlot.endTime,
        isAvailable: true,
        isRecurring: newSlot.isRecurring,
        recurringPattern: newSlot.isRecurring ? newSlot.recurringPattern : undefined
      }

      setAvailabilitySlots(prev => [...prev, slot])
      setNewSlot({
        startTime: "",
        endTime: "",
        isRecurring: false,
        recurringPattern: "weekly"
      })
      setShowAddForm(false)
      setSaving(false)
    }, 1000)
  }

  const handleToggleAvailability = (slotId: string) => {
    setAvailabilitySlots(prev => prev.map(slot => 
      slot.id === slotId ? { ...slot, isAvailable: !slot.isAvailable } : slot
    ))
  }

  const handleDeleteSlot = (slotId: string) => {
    setAvailabilitySlots(prev => prev.filter(slot => slot.id !== slotId))
  }

  const formatDateTime = (dateTimeString: string) => {
    const date = new Date(dateTimeString)
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  }

  const getDayOfWeek = (dateTimeString: string) => {
    const date = new Date(dateTimeString)
    return date.toLocaleDateString('en-US', { weekday: 'long' })
  }

  const groupedSlots = availabilitySlots.reduce((acc, slot) => {
    const day = getDayOfWeek(slot.startTime)
    if (!acc[day]) {
      acc[day] = []
    }
    acc[day].push(slot)
    return acc
  }, {} as Record<string, AvailabilitySlot[]>)

  const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!session || session.user.role !== "RUNNER") {
    return null // Will redirect
  }

  return (
    <div className="min-h-screen">
      <MainNav />
      <main className="container mx-auto py-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Availability</h1>
              <p className="text-muted-foreground">Manage your working hours and schedule</p>
            </div>
            <Button onClick={() => setShowAddForm(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Time Slot
            </Button>
          </div>

          {/* Add New Slot Form */}
          {showAddForm && (
            <Card>
              <CardHeader>
                <CardTitle>Add New Time Slot</CardTitle>
                <CardDescription>Set your availability for users to book your services</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startTime">Start Time</Label>
                    <Input
                      id="startTime"
                      type="datetime-local"
                      value={newSlot.startTime}
                      onChange={(e) => setNewSlot(prev => ({ ...prev, startTime: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="endTime">End Time</Label>
                    <Input
                      id="endTime"
                      type="datetime-local"
                      value={newSlot.endTime}
                      onChange={(e) => setNewSlot(prev => ({ ...prev, endTime: e.target.value }))}
                    />
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Switch
                    id="recurring"
                    checked={newSlot.isRecurring}
                    onCheckedChange={(checked) => setNewSlot(prev => ({ ...prev, isRecurring: checked }))}
                  />
                  <Label htmlFor="recurring">Recurring slot</Label>
                </div>

                {newSlot.isRecurring && (
                  <div>
                    <Label htmlFor="recurringPattern">Recurring Pattern</Label>
                    <select
                      id="recurringPattern"
                      className="w-full p-2 border rounded-md"
                      value={newSlot.recurringPattern}
                      onChange={(e) => setNewSlot(prev => ({ ...prev, recurringPattern: e.target.value }))}
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button onClick={handleAddSlot} disabled={saving}>
                    {saving ? "Adding..." : "Add Slot"}
                  </Button>
                  <Button variant="outline" onClick={() => setShowAddForm(false)}>
                    <X className="mr-2 h-4 w-4" />
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Weekly Availability Overview */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Slots</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{availabilitySlots.length}</div>
                <p className="text-xs text-muted-foreground">Time slots configured</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Available Slots</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {availabilitySlots.filter(s => s.isAvailable).length}
                </div>
                <p className="text-xs text-muted-foreground">Currently available</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Recurring Slots</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {availabilitySlots.filter(s => s.isRecurring).length}
                </div>
                <p className="text-xs text-muted-foreground">Recurring patterns</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Days Covered</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Object.keys(groupedSlots).length}</div>
                <p className="text-xs text-muted-foreground">Days with availability</p>
              </CardContent>
            </Card>
          </div>

          {/* Weekly Schedule */}
          <Card>
            <CardHeader>
              <CardTitle>Weekly Schedule</CardTitle>
              <CardDescription>Your availability for each day of the week</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {weekDays.map(day => {
                  const daySlots = groupedSlots[day] || []
                  const availableSlots = daySlots.filter(s => s.isAvailable)
                  
                  return (
                    <div key={day} className="border rounded-lg p-4">
                      <h3 className="font-semibold mb-3">{day}</h3>
                      {daySlots.length > 0 ? (
                        <div className="space-y-2">
                          {daySlots.map(slot => (
                            <div
                              key={slot.id}
                              className={`p-3 rounded-lg border ${
                                slot.isAvailable 
                                  ? 'bg-green-50 border-green-200' 
                                  : 'bg-gray-50 border-gray-200'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium">
                                  {formatDateTime(slot.startTime).time} - {formatDateTime(slot.endTime).time}
                                </span>
                                <Switch
                                  checked={slot.isAvailable}
                                  onCheckedChange={() => handleToggleAvailability(slot.id)}
                                  size="sm"
                                />
                              </div>
                              <div className="flex items-center justify-between">
                                <Badge variant={slot.isRecurring ? "default" : "secondary"} className="text-xs">
                                  {slot.isRecurring ? "Recurring" : "One-time"}
                                </Badge>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteSlot(slot.id)}
                                  className="h-6 w-6 p-0"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center text-muted-foreground py-4">
                          <AlertCircle className="mx-auto h-6 w-6 mb-2" />
                          <p className="text-sm">No availability set</p>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Services Offered */}
          <Card>
            <CardHeader>
              <CardTitle>Services You Offer</CardTitle>
              <CardDescription>Services users can book you for</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-4">
                {services.map(service => (
                  <Badge key={service.id} variant="outline" className="p-2 justify-center">
                    {service.name}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Tips */}
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-blue-800">Tips for Setting Availability</CardTitle>
            </CardHeader>
            <CardContent className="text-blue-700">
              <ul className="space-y-2 text-sm">
                <li>• Set realistic working hours that you can commit to</li>
                <li>• Use recurring slots for regular weekly availability</li>
                <li>• Block out time for breaks and personal activities</li>
                <li>• Update your availability regularly to reflect changes</li>
                <li>• Consider travel time between bookings when setting slots</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}