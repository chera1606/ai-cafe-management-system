import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const PROTECTED_ROUTES = [
  "/dashboard",
  "/orders",
  "/kitchen",
  "/pos",
  "/menu-admin",
  "/inventory",
  "/procurement",
  "/customers",
  "/credit",
  "/complaints",
  "/staff",
  "/reports",
  "/audit",
  "/settings",
  "/my-orders",
];

const AUTH_ROUTES = [
  "/login",
  "/signup",
  "/register",
  "/forgot-password",
  "/reset-password",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("cafe_access_token")?.value;

  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route),
  );
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  // If user is not authenticated and trying to access protected route
  if (isProtectedRoute && !token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If user is already authenticated and visits login/signup
  if (isAuthRoute && token) {
    return NextResponse.redirect(new URL("/menu", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/orders/:path*",
    "/kitchen/:path*",
    "/pos/:path*",
    "/menu-admin/:path*",
    "/inventory/:path*",
    "/procurement/:path*",
    "/customers/:path*",
    "/credit/:path*",
    "/complaints/:path*",
    "/staff/:path*",
    "/reports/:path*",
    "/audit/:path*",
    "/settings/:path*",
    "/my-orders/:path*",
    "/login",
    "/signup",
    "/register",
    "/forgot-password",
    "/reset-password",
  ],
};
