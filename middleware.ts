// middleware.ts - Place this in the root of your project
import createMiddleware from "next-intl/middleware";
import { locales, defaultLocale } from "@/lib/i18n/config"; // Use the alias for cleanliness

export default createMiddleware({
  // 1. Core Locales
  locales,
  defaultLocale,

  // 2. Routing Preference
  // 'always' ensures /path becomes /en/path
  localePrefix: "always",

  // 3. Locale Detection (Crucial for first-time visitors)
  // When enabled, it checks the user's browser language preference (Accept-Language header)
  // and redirects them to the most appropriate localized path.
  localeDetection: true,
});

// Configure the matcher to exclude static files, API routes, and Next.js internals
export const config = {
  // Match all paths except for:
  // 1. /api routes
  // 2. /_next/ (Next.js internals)
  // 3. Static files (containing a dot: e.g. favicon.ico, images)
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
