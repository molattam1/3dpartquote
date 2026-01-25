import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "@/lib/i18n/routing";

const intlMiddleware = createIntlMiddleware(routing);

// Routes that require authentication
const protectedRoutes = ["/portal"];

// Routes only accessible when NOT authenticated
const authRoutes = ["/signin", "/signup"];

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip API routes and static files
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/_vercel") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Get session token
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET
  });

  // Extract locale from pathname (e.g., /en/portal -> en)
  const pathnameWithoutLocale = pathname.replace(/^\/[a-z]{2}/, "") || "/";
  const locale = pathname.match(/^\/([a-z]{2})/)?.[1] || "en";

  // Check if route is protected
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathnameWithoutLocale.startsWith(route)
  );

  // Check if route is auth-only (signin/signup)
  const isAuthRoute = authRoutes.some(
    (route) =>
      pathnameWithoutLocale === route || pathnameWithoutLocale.startsWith(route)
  );

  // Redirect unauthenticated users from protected routes to signin
  if (isProtectedRoute && !token) {
    const signInUrl = new URL(`/${locale}/signin`, request.url);
    signInUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(signInUrl);
  }

  // Redirect authenticated users from auth routes to portal
  if (isAuthRoute && token) {
    return NextResponse.redirect(new URL(`/${locale}/portal/dashboard`, request.url));
  }

  // Apply next-intl middleware
  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
