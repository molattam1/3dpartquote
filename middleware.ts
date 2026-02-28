import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "@/lib/i18n/routing";
import { locales, defaultLocale } from "@/lib/i18n/config";

const intlMiddleware = createIntlMiddleware(routing);

// Routes that require authentication
const protectedRoutes = ["/portal", "/admin"];

// Routes only accessible when NOT authenticated
const authRoutes = ["/signin", "/signup"];

// Routes accessible to unverified users
const unverifiedAllowedRoutes = ["/verify-email"];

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

  // Mirror NextAuth's own cookie-name logic exactly:
  // NextAuth sets __Secure-next-auth.session-token when NEXTAUTH_URL starts
  // with https://. getToken must look for the same name or it returns null.
  // Fall back to NODE_ENV when NEXTAUTH_URL is not set.
  const secureCookies =
    process.env.NEXTAUTH_URL?.startsWith("https://") ??
    process.env.NODE_ENV === "production";

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    secureCookie: secureCookies,
  });

  // Extract locale from pathname.
  // With localePrefix "always", every valid URL has a locale segment first:
  //   /en/portal → locale=en, pathnameWithoutLocale=/portal
  //   /ar/portal → locale=ar, pathnameWithoutLocale=/portal
  // Paths without a recognised locale prefix (e.g. bare /portal before intl
  // middleware redirects) fall back to the default locale for auth checks.
  const segments = pathname.split("/");
  const firstSegment = segments[1] ?? "";
  const locale = locales.includes(firstSegment as (typeof locales)[number])
    ? firstSegment
    : defaultLocale;
  const pathnameWithoutLocale = locales.includes(
    firstSegment as (typeof locales)[number]
  )
    ? "/" + segments.slice(2).join("/") || "/"
    : pathname;

  // Check if route is protected
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathnameWithoutLocale.startsWith(route)
  );

  // Check if route is auth-only (signin/signup)
  const isAuthRoute = authRoutes.some(
    (route) =>
      pathnameWithoutLocale === route || pathnameWithoutLocale.startsWith(route)
  );

  // Check if route is for unverified users (verify-email page)
  const isUnverifiedAllowedRoute = unverifiedAllowedRoutes.some(
    (route) =>
      pathnameWithoutLocale === route || pathnameWithoutLocale.startsWith(route)
  );

  // Redirect unauthenticated users from protected routes to signin
  if (isProtectedRoute && !token) {
    const signInUrl = new URL(`/${locale}/signin`, request.url);
    signInUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(signInUrl);
  }

  // Block unverified credentials users from protected routes
  // OAuth users (hasPassword=false) are always allowed since their email is provider-verified
  if (isProtectedRoute && token) {
    const hasPassword = token.hasPassword as boolean | undefined;
    const emailVerified = token.emailVerified as string | null | undefined;

    // Only block credentials users (those with passwords) who haven't verified email
    if (hasPassword && !emailVerified) {
      const verifyUrl = new URL(`/${locale}/verify-email`, request.url);
      verifyUrl.searchParams.set("email", token.email as string);
      return NextResponse.redirect(verifyUrl);
    }
  }

  // Redirect authenticated users from auth routes to portal
  if (isAuthRoute && token) {
    return NextResponse.redirect(
      new URL(`/${locale}/portal/dashboard`, request.url)
    );
  }

  // Allow verified users to skip verify-email page
  if (isUnverifiedAllowedRoute && token) {
    const emailVerified = token.emailVerified as string | null | undefined;
    if (emailVerified) {
      return NextResponse.redirect(
        new URL(`/${locale}/portal/dashboard`, request.url)
      );
    }
  }

  // Apply next-intl middleware
  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
