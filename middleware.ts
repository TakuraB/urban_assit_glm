import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const isAdmin = token?.role === "ADMIN"
    const isModerator = token?.role === "MODERATOR"
    const isRunner = token?.role === "RUNNER"
    const isUser = token?.role === "USER"

    const { pathname } = req.nextUrl

    // Admin routes protection
    if (pathname.startsWith("/admin") && !isAdmin) {
      return NextResponse.redirect(new URL("/unauthorized", req.url))
    }

    // Moderator routes protection
    if (pathname.startsWith("/moderator") && !isModerator && !isAdmin) {
      return NextResponse.redirect(new URL("/unauthorized", req.url))
    }

    // Runner routes protection
    if (pathname.startsWith("/runner") && !isRunner && !isAdmin) {
      return NextResponse.redirect(new URL("/unauthorized", req.url))
    }

    // User routes protection
    if (pathname.startsWith("/user") && !isUser && !isAdmin) {
      return NextResponse.redirect(new URL("/unauthorized", req.url))
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
)

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/user/:path*",
    "/runner/:path*",
    "/moderator/:path*",
    "/admin/:path*",
    "/api/protected/:path*",
  ],
}