"use client"

import { useState, useEffect, useRef } from "react"
import { useSession } from "next-auth/react"
import { io, Socket } from "socket.io-client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Send, 
  MoreHorizontal, 
  Phone, 
  Video, 
  Info,
  Check,
  CheckCheck,
  Clock
} from "lucide-react"

interface Message {
  id: string
  bookingId: string
  content: string
  senderId: string
  receiverId: string
  isRead: boolean
  createdAt: string
  sender: {
    id: string
    name: string
    avatar?: string
  }
}

interface ChatProps {
  bookingId: string
  otherUser: {
    id: string
    name: string
    avatar?: string
    role?: string
  }
  currentUser: {
    id: string
    name: string
    avatar?: string
  }
  onClose?: () => void
}

export default function Chat({ bookingId, otherUser, currentUser, onClose }: ChatProps) {
  const { data: session } = useSession()
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [otherUserTyping, setOtherUserTyping] = useState(false)
  const [socket, setSocket] = useState<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!session) return

    // Initialize socket connection
    const newSocket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001")
    setSocket(newSocket)

    newSocket.on("connect", () => {
      console.log("Connected to socket server")
      setIsConnected(true)
      
      // Authenticate with socket server
      newSocket.emit("authenticate", {
        userId: session.user.id,
        token: session.accessToken
      })

      // Join booking room
      newSocket.emit("join_booking", bookingId)
    })

    newSocket.on("authenticated", (data) => {
      if (data.success) {
        console.log("Socket authenticated successfully")
      } else {
        console.error("Socket authentication failed:", data.error)
      }
    })

    newSocket.on("new_message", (message: Message) => {
      setMessages(prev => [...prev, message])
      
      // Mark as read if current user is the receiver
      if (message.receiverId === currentUser.id) {
        newSocket.emit("mark_read", {
          messageIds: [message.id],
          userId: currentUser.id
        })
      }
    })

    newSocket.on("user_typing", ({ userId, isTyping: typing }) => {
      if (userId === otherUser.id) {
        setOtherUserTyping(typing)
      }
    })

    newSocket.on("messages_marked_read", ({ messageIds }) => {
      setMessages(prev => prev.map(msg => 
        messageIds.includes(msg.id) ? { ...msg, isRead: true } : msg
      ))
    })

    newSocket.on("disconnect", () => {
      console.log("Disconnected from socket server")
      setIsConnected(false)
    })

    // Load initial messages
    loadMessages()

    return () => {
      newSocket.disconnect()
    }
  }, [bookingId, session, currentUser.id, otherUser.id])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const loadMessages = async () => {
    try {
      const response = await fetch(`/api/messages?bookingId=${bookingId}`)
      const data = await response.json()
      if (response.ok) {
        setMessages(data.messages)
      }
    } catch (error) {
      console.error("Failed to load messages:", error)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !socket) return

    const messageData = {
      bookingId,
      content: newMessage.trim(),
      senderId: currentUser.id,
      receiverId: otherUser.id
    }

    try {
      // Send via socket for real-time delivery
      socket.emit("send_message", messageData)

      // Also send via HTTP for persistence
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(messageData),
      })

      if (response.ok) {
        setNewMessage("")
        setIsTyping(false)
      }
    } catch (error) {
      console.error("Failed to send message:", error)
    }
  }

  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setNewMessage(value)
    
    if (socket && value.trim()) {
      if (!isTyping) {
        setIsTyping(true)
        socket.emit("typing", {
          bookingId,
          userId: currentUser.id,
          isTyping: true
        })
      }
    } else if (isTyping) {
      setIsTyping(false)
      socket.emit("typing", {
        bookingId,
        userId: currentUser.id,
        isTyping: false
      })
    }
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) {
      return "Today"
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday"
    } else {
      return date.toLocaleDateString()
    }
  }

  const groupMessagesByDate = (messages: Message[]) => {
    const groups: { [date: string]: Message[] } = {}
    
    messages.forEach(message => {
      const date = new Date(message.createdAt).toDateString()
      if (!groups[date]) {
        groups[date] = []
      }
      groups[date].push(message)
    })
    
    return groups
  }

  const messageGroups = groupMessagesByDate(messages)

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={otherUser.avatar} alt={otherUser.name} />
              <AvatarFallback>
                {otherUser.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-lg">{otherUser.name}</CardTitle>
              <CardDescription className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  {otherUser.role}
                </Badge>
                {isConnected ? (
                  <Badge variant="secondary" className="text-xs bg-green-100 text-green-800">
                    Online
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="text-xs bg-gray-100 text-gray-800">
                    Offline
                  </Badge>
                )}
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm">
              <Phone className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Video className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Info className="h-4 w-4" />
            </Button>
            {onClose && (
              <Button variant="ghost" size="sm" onClick={onClose}>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-0">
        <ScrollArea className="flex-1 px-4">
          <div className="space-y-4">
            {Object.entries(messageGroups).map(([date, dateMessages]) => (
              <div key={date}>
                <div className="text-center my-4">
                  <span className="text-xs bg-muted px-2 py-1 rounded-full text-muted-foreground">
                    {formatDate(date)}
                  </span>
                </div>
                {dateMessages.map((message) => {
                  const isCurrentUser = message.senderId === currentUser.id
                  return (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${isCurrentUser ? "justify-end" : "justify-start"}`}
                    >
                      {!isCurrentUser && (
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={message.sender.avatar} alt={message.sender.name} />
                          <AvatarFallback className="text-xs">
                            {message.sender.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      )}
                      <div className={`max-w-[70%] ${isCurrentUser ? "order-1" : ""}`}>
                        <div
                          className={`rounded-lg px-3 py-2 ${
                            isCurrentUser
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted"
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          <span className="text-xs text-muted-foreground">
                            {formatTime(message.createdAt)}
                          </span>
                          {isCurrentUser && (
                            <>
                              {message.isRead ? (
                                <CheckCheck className="h-3 w-3 text-blue-500" />
                              ) : (
                                <Check className="h-3 w-3 text-muted-foreground" />
                              )}
                            </>
                          )}
                        </div>
                      </div>
                      {isCurrentUser && (
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={message.sender.avatar} alt={message.sender.name} />
                          <AvatarFallback className="text-xs">
                            {message.sender.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
            
            {otherUserTyping && (
              <div className="flex gap-2 items-center">
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="text-xs">
                    {otherUser.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="bg-muted rounded-lg px-3 py-2">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
        
        <div className="border-t p-4">
          {otherUserTyping && (
            <div className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {otherUser.name} is typing...
            </div>
          )}
          
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <Input
              ref={inputRef}
              value={newMessage}
              onChange={handleTyping}
              placeholder="Type a message..."
              disabled={!isConnected}
              className="flex-1"
            />
            <Button 
              type="submit" 
              disabled={!newMessage.trim() || !isConnected}
              size="sm"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
          
          {!isConnected && (
            <p className="text-xs text-muted-foreground mt-2 text-center">
              Connecting to chat server...
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}