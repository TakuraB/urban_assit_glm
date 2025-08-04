"use client"

import { useSession, signOut } from "next-auth/react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
import { MobileNav } from "@/components/mobile-nav"
import { NotificationCenter } from "@/components/notification-center"
import { User, Runner, Shield, Settings, LogOut, Home, Search, Calendar, MessageSquare, Star, Bell } from "lucide-react"

export function MainNav() {
  const { data: session, status } = useSession()
  const pathname = usePathname()

  const userNavItems = [
    { href: "/dashboard", label: "Dashboard", icon: Home },
    { href: "/user/browse-runners", label: "Browse Runners", icon: Search },
    { href: "/user/bookings", label: "My Bookings", icon: Calendar },
    { href: "/user/messages", label: "Messages", icon: MessageSquare },
    { href: "/user/reviews", label: "Reviews", icon: Star },
  ]

  const runnerNavItems = [
    { href: "/dashboard", label: "Dashboard", icon: Home },
    { href: "/runner/bookings", label: "Bookings", icon: Calendar },
    { href: "/runner/availability", label: "Availability", icon: Calendar },
    { href: "/runner/earnings", label: "Earnings", icon: Star },
    { href: "/runner/messages", label: "Messages", icon: MessageSquare },
    { href: "/runner/profile", label: "Profile", icon: User },
  ]

  const moderatorNavItems = [
    { href: "/dashboard", label: "Dashboard", icon: Home },
    { href: "/moderator/reports", label: "Reports", icon: Shield },
    { href: "/moderator/users", label: "Users", icon: User },
  ]

  const adminNavItems = [
    { href: "/dashboard", label: "Dashboard", icon: Home },
    { href: "/admin/analytics", label: "Analytics", icon: Star },
    { href: "/admin/users", label: "Users", icon: User },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ]

  const getNavItems = () => {
    if (!session) return []
    
    switch (session.user.role) {
      case "USER":
        return userNavItems
      case "RUNNER":
        return runnerNavItems
      case "MODERATOR":
        return moderatorNavItems
      case "ADMIN":
        return adminNavItems
      default:
        return []
    }
  }

  const navItems = getNavItems()

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        {/* Logo */}
        <div className="flex items-center">
          <Link className="flex items-center space-x-2" href="/">
            <div className="h-6 w-6 bg-primary rounded" />
            <span className="font-bold">Urban Assist</span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-4 ml-8">
          <NavigationMenu>
            <NavigationMenuList>
              {navItems.map((item) => (
                <NavigationMenuItem key={item.href}>
                  <Link href={item.href} legacyBehavior passHref>
                    <NavigationMenuLink
                      className={`group inline-flex h-9 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none disabled:pointer-events-none disabled:opacity-50 data-[active]:bg-accent/50 data-[state=open]:bg-accent/50 ${
                        pathname === item.href ? "bg-accent" : ""
                      }`}
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      {item.label}
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        </div>
        
        {/* Mobile & User Actions */}
        <div className="flex flex-1 items-center justify-end space-x-2">
          {status === "loading" ? (
            <div className="h-8 w-8 rounded-full bg-gray-200 animate-pulse" />
          ) : session ? (
            <>
              {/* Mobile Navigation */}
              <div className="md:hidden">
                <MobileNav
                  userNavItems={navItems}
                  userName={session.user.name || ""}
                  userEmail={session.user.email || ""}
                  userRole={session.user.role}
                  userAvatar={session.user.avatar || ""}
                />
              </div>
              
              {/* Notifications */}
              <NotificationCenter />
              
              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={session.user.avatar || ""} alt={session.user.name || ""} />
                      <AvatarFallback>
                        {session.user.name?.charAt(0).toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      <p className="font-medium">{session.user.name}</p>
                      <p className="w-[200px] truncate text-sm text-muted-foreground">
                        {session.user.email}
                      </p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {session.user.role}
                      </p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard">
                      <Home className="mr-2 h-4 w-4" />
                      <span>Dashboard</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/profile">
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Profile</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="cursor-pointer"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/auth/signin">Sign In</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/auth/signup">Sign Up</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}