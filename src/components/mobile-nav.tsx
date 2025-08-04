"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Menu, Home, Search, Calendar, MessageSquare, Star, User, Shield, Settings, LogOut, X } from "lucide-react"

interface MobileNavProps {
  userNavItems: Array<{ href: string; label: string; icon: any }>
  userName?: string
  userEmail?: string
  userRole?: string
  userAvatar?: string
}

export function MobileNav({ userNavItems, userName, userEmail, userRole, userAvatar }: MobileNavProps) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  const handleLinkClick = () => {
    setOpen(false)
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="md:hidden">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] sm:w-[400px]">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <div className="h-6 w-6 bg-primary rounded" />
              <span className="font-bold">Urban Assist</span>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* User Info */}
          {userName && (
            <div className="flex items-center space-x-3 p-3 bg-muted rounded-lg mb-6">
              <Avatar className="h-10 w-10">
                <AvatarImage src={userAvatar} alt={userName} />
                <AvatarFallback>
                  {userName?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{userName}</p>
                <p className="text-sm text-muted-foreground truncate">{userEmail}</p>
                <Badge variant="secondary" className="text-xs mt-1">
                  {userRole}
                </Badge>
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1">
            <div className="space-y-2">
              {userNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={handleLinkClick}
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    pathname === item.href
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>

            {/* Additional Links */}
            <div className="mt-6 pt-6 border-t">
              <div className="space-y-2">
                <Link
                  href="/profile"
                  onClick={handleLinkClick}
                  className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <Settings className="h-4 w-4" />
                  <span>Profile Settings</span>
                </Link>
                <Link
                  href="/notifications"
                  onClick={handleLinkClick}
                  className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Notifications</span>
                </Link>
              </div>
            </div>
          </nav>

          {/* Footer */}
          <div className="pt-6 border-t">
            <Button
              variant="outline"
              className="w-full justify-start"
              asChild
            >
              <Link href="/auth/signout">
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Link>
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}