"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, Plus, Trash2, ToggleLeft, ToggleRight } from "lucide-react"
import { Loader2 } from "lucide-react"

interface AvailabilitySlot {
  id: string
  startTime: string
  endTime: string
  isAvailable: boolean
  isRecurring: boolean
  recurringPattern?: string
  recurringEndDate?: string
}

interface AvailabilityManagerProps {
  runnerId?: string
  isOwnProfile?: boolean
}

export function AvailabilityManager({ runnerId, isOwnProfile = true }: AvailabilityManagerProps) {
  const [availabilitySlots, setAvailabilitySlots] = useState<AvailabilitySlot[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [showAddForm, setShowAddForm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    startTime: "",
    endTime: "",
    isRecurring: false,
    recurringPattern: "WEEKLY",
    recurringEndDate: "",
  })

  useEffect(() => {
    fetchAvailability()
  }, [runnerId])

  const fetchAvailability = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (runnerId) {
        params.append("runnerId", runnerId)
      }

      const response = await fetch(`/api/availability?${params}`)
      if (response.ok) {
        const data = await response.json()
        setAvailabilitySlots(data.availabilitySlots)
      } else {
        setError("Failed to fetch availability")
      }
    } catch (error) {
      setError("An error occurred while fetching availability")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError("")

    try {
      const response = await fetch("/api/availability", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok) {
        setFormData({
          startTime: "",
          endTime: "",
          isRecurring: false,
          recurringPattern: "WEEKLY",
          recurringEndDate: "",
        })
        setShowAddForm(false)
        fetchAvailability()
      } else {
        setError(data.error || "Failed to create availability slot")
      }
    } catch (error) {
      setError("An error occurred. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const toggleAvailability = async (slotId: string, isAvailable: boolean) => {
    try {
      const response = await fetch("/api/availability", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: slotId, isAvailable: !isAvailable }),
      })

      if (response.ok) {
        fetchAvailability()
      } else {
        const data = await response.json()
        setError(data.error || "Failed to update availability")
      }
    } catch (error) {
      setError("An error occurred while updating availability")
    }
  }

  const deleteSlot = async (slotId: string) => {
    if (!confirm("Are you sure you want to delete this availability slot?")) {
      return
    }

    try {
      const response = await fetch(`/api/availability?id=${slotId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        fetchAvailability()
      } else {
        const data = await response.json()
        setError(data.error || "Failed to delete availability slot")
      }
    } catch (error) {
      setError("An error occurred while deleting availability slot")
    }
  }

  const formatDateTime = (dateTimeString: string) => {
    return new Date(dateTimeString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getRecurringBadge = (slot: AvailabilitySlot) => {
    if (!slot.isRecurring) return null

    let pattern = ""
    switch (slot.recurringPattern) {
      case "DAILY":
        pattern = "Daily"
        break
      case "WEEKLY":
        pattern = "Weekly"
        break
      case "MONTHLY":
        pattern = "Monthly"
        break
    }

    return (
      <Badge variant="outline" className="ml-2">
        {pattern}
      </Badge>
    )
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Availability Management
              </CardTitle>
              <CardDescription>
                {isOwnProfile 
                  ? "Manage your availability to receive booking requests"
                  : "View this runner's availability"
                }
              </CardDescription>
            </div>
            {isOwnProfile && (
              <Button onClick={() => setShowAddForm(!showAddForm)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Time Slot
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {showAddForm && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg">Add Availability Slot</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="startTime">Start Time</Label>
                      <Input
                        id="startTime"
                        type="datetime-local"
                        value={formData.startTime}
                        onChange={(e) => handleInputChange("startTime", e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="endTime">End Time</Label>
                      <Input
                        id="endTime"
                        type="datetime-local"
                        value={formData.endTime}
                        onChange={(e) => handleInputChange("endTime", e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="isRecurring"
                      checked={formData.isRecurring}
                      onChange={(e) => handleInputChange("isRecurring", e.target.checked)}
                      className="rounded border-gray-300"
                    />
                    <Label htmlFor="isRecurring">Recurring Availability</Label>
                  </div>

                  {formData.isRecurring && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Recurring Pattern</Label>
                        <Select
                          value={formData.recurringPattern}
                          onValueChange={(value) => handleInputChange("recurringPattern", value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="DAILY">Daily</SelectItem>
                            <SelectItem value="WEEKLY">Weekly</SelectItem>
                            <SelectItem value="MONTHLY">Monthly</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="recurringEndDate">End Date</Label>
                        <Input
                          id="recurringEndDate"
                          type="date"
                          value={formData.recurringEndDate}
                          onChange={(e) => handleInputChange("recurringEndDate", e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex space-x-2">
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Create Slot
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowAddForm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {availabilitySlots.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Availability Set</h3>
              <p className="text-muted-foreground">
                {isOwnProfile 
                  ? "Add your availability slots to start receiving booking requests."
                  : "This runner hasn't set their availability yet."
                }
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {availabilitySlots.map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <div className="flex items-center">
                        <span className="font-medium">
                          {formatDateTime(slot.startTime)} - {formatDateTime(slot.endTime)}
                        </span>
                        {getRecurringBadge(slot)}
                      </div>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge variant={slot.isAvailable ? "default" : "secondary"}>
                          {slot.isAvailable ? "Available" : "Unavailable"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  {isOwnProfile && (
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleAvailability(slot.id, slot.isAvailable)}
                      >
                        {slot.isAvailable ? (
                          <ToggleRight className="h-5 w-5 text-green-600" />
                        ) : (
                          <ToggleLeft className="h-5 w-5 text-gray-400" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteSlot(slot.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}