import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Next.js Middleware — Route Protection.
 * Redirects unauthenticated users to /login.
 * Redirects authenticated users away from auth pages.
 */

// Routes that require authentication
const PROTECTED_ROUTES = [
  "/dashboard",
  "/courses/create",
  "/profile",
  "/notifications",
];

// Routes only for unauthenticated users
const AUTH_ROUTES = ["/login", "/register", "/forgot-password", "/reset-password", "/otp"];

// Admin-only routes
const ADMIN_ROUTES = ["/admin"];

// Teacher-only routes
const TEACHER_ROUTES = ["/teacher"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Read auth state from cookie (we'll set this on login)
  const isAuthenticated = request.cookies.get("edusphere_authenticated")?.value === "true";
  const userRole = request.cookies.get("edusphere_role")?.value;

  // ===== Redirect authenticated users away from auth pages =====
  if (isAuthenticated && AUTH_ROUTES.some((route) => pathname.startsWith(route))) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // ===== Protect dashboard and private routes =====
  if (!isAuthenticated && PROTECTED_ROUTES.some((route) => pathname.startsWith(route))) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // ===== Admin-only protection =====
  if (ADMIN_ROUTES.some((route) => pathname.startsWith(route))) {
    if (!isAuthenticated || userRole !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  // ===== Teacher-only protection =====
  if (TEACHER_ROUTES.some((route) => pathname.startsWith(route))) {
    if (!isAuthenticated || (userRole !== "TEACHER" && userRole !== "ADMIN")) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     * - _next/static
     * - _next/image
     * - favicon.ico
     * - Public assets
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
