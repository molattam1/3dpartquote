import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getFromS3 } from "@/lib/s3";

// Allow up to 5 minutes for large file analysis + upload through Next.js
export const maxDuration = 300;

// In-memory rate limiter for authenticated users
// Format: { [userId]: { count: number, windowStart: number } }
const userRateLimits = new Map<
  string,
  { count: number; windowStart: number }
>();

// Rate limit configuration
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 20; // 20 requests per minute for authenticated users

// Cookie name for tracking anonymous quote count
const ANON_QUOTE_COOKIE = "pq_free_quote_used";
const FREE_QUOTE_LIMIT = 3;

function checkRateLimit(userId: string): {
  allowed: boolean;
  remaining: number;
  resetIn: number;
} {
  const now = Date.now();
  const userLimit = userRateLimits.get(userId);

  if (!userLimit || now - userLimit.windowStart > RATE_LIMIT_WINDOW_MS) {
    // New window or expired window
    userRateLimits.set(userId, { count: 1, windowStart: now });
    return {
      allowed: true,
      remaining: RATE_LIMIT_MAX_REQUESTS - 1,
      resetIn: RATE_LIMIT_WINDOW_MS,
    };
  }

  if (userLimit.count >= RATE_LIMIT_MAX_REQUESTS) {
    // Rate limit exceeded
    const resetIn = RATE_LIMIT_WINDOW_MS - (now - userLimit.windowStart);
    return { allowed: false, remaining: 0, resetIn };
  }

  // Increment count
  userLimit.count++;
  return {
    allowed: true,
    remaining: RATE_LIMIT_MAX_REQUESTS - userLimit.count,
    resetIn: RATE_LIMIT_WINDOW_MS - (now - userLimit.windowStart),
  };
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    // Read anonymous quote count before processing (used later when setting cookie)
    let anonQuoteCount = 0;

    // Check rate limits based on authentication status
    if (session?.user?.id) {
      // Authenticated user: check rate limit
      const rateLimitResult = checkRateLimit(session.user.id);

      if (!rateLimitResult.allowed) {
        const resetInSeconds = Math.ceil(rateLimitResult.resetIn / 1000);
        return NextResponse.json(
          {
            success: false,
            error: "rate_limit_exceeded",
            message: `You've reached the limit of ${RATE_LIMIT_MAX_REQUESTS} quotes per minute. Please wait ${resetInSeconds} seconds.`,
            resetIn: rateLimitResult.resetIn,
          },
          {
            status: 429,
            headers: {
              "X-RateLimit-Limit": RATE_LIMIT_MAX_REQUESTS.toString(),
              "X-RateLimit-Remaining": "0",
              "X-RateLimit-Reset": Math.ceil(
                (Date.now() + rateLimitResult.resetIn) / 1000,
              ).toString(),
            },
          },
        );
      }
    } else {
      // Non-authenticated user: allow up to FREE_QUOTE_LIMIT free quotes
      const anonCookie = request.cookies.get(ANON_QUOTE_COOKIE);
      anonQuoteCount = anonCookie ? (parseInt(anonCookie.value, 10) || 0) : 0;

      if (anonQuoteCount >= FREE_QUOTE_LIMIT) {
        return NextResponse.json(
          {
            success: false,
            error: "free_quote_used",
            message:
              "You've used your 3 free quotes. Please sign in to continue.",
          },
          { status: 403 },
        );
      }
    }

    // Parse the form data from the request
    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: "parse_error",
          message: "Failed to read uploaded file — it may be too large or the upload was interrupted.",
        },
        { status: 400 },
      );
    }

    // Forward the request to the analysis backend
    const backendUrl =
      process.env.ANALYSIS_BACKEND_URL || "http://localhost:8000";

    // If the client uploaded the file directly to S3 (presigned URL), fetch it
    // internally and rebuild the FormData. This path is used for large files to
    // bypass any nginx/proxy body-size limits between the browser and Next.js.
    const s3Key = formData.get("s3_key") as string | null;
    if (s3Key) {
      const fileName = (formData.get("file_name") as string) || "model.stl";
      let fileBytes: Buffer;
      try {
        fileBytes = await getFromS3(s3Key);
      } catch (s3Err) {
        console.error("Failed to fetch uploaded file from S3:", s3Err);
        return NextResponse.json(
          { success: false, error: "storage_error", message: "Could not retrieve the uploaded file. Please try again." },
          { status: 500 },
        );
      }
      // Replace the incoming formData with one that contains the actual file bytes
      const rebuilt = new FormData();
      rebuilt.append("stl_file", new Blob([fileBytes.buffer as ArrayBuffer]), fileName);
      rebuilt.append("material_type", (formData.get("material_type") as string) || "PLA");
      rebuilt.append("infill_density", (formData.get("infill_density") as string) || "20");
      rebuilt.append("layer_height", (formData.get("layer_height") as string) || "0.2");
      rebuilt.append("enable_supports", (formData.get("enable_supports") as string) || "true");
      // Replace so the rest of the route handler sends the rebuilt form
      formData = rebuilt;
    }

    // Abort the backend fetch after 4 minutes to avoid hanging indefinitely
    const abort = new AbortController();
    const abortTimer = setTimeout(() => abort.abort(), 4 * 60 * 1000);

    let response: Response;
    try {
      response = await fetch(`${backendUrl.replace(/\/$/, "")}/analyze`, {
        method: "POST",
        body: formData,
        signal: abort.signal,
      });
    } catch (fetchError) {
      clearTimeout(abortTimer);
      const isTimeout = fetchError instanceof Error && fetchError.name === "AbortError";
      console.error("Failed to connect to analysis backend:", fetchError);
      return NextResponse.json(
        {
          success: false,
          error: isTimeout ? "analysis_timeout" : "backend_unavailable",
          message: isTimeout
            ? "Analysis timed out — the file may be too complex. Please try again."
            : "Analysis service is temporarily unavailable. Please try again later.",
        },
        { status: 503 },
      );
    } finally {
      clearTimeout(abortTimer);
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return NextResponse.json(
        {
          success: false,
          error: "analysis_failed",
          message: errorData.detail || "Analysis failed",
        },
        { status: response.status },
      );
    }

    const data = await response.json();

    // Create the response
    const jsonResponse = NextResponse.json(data);

    // For non-authenticated users, increment the free quote counter
    if (!session?.user?.id) {
      // Set cookie that expires in 1 year
      jsonResponse.cookies.set(ANON_QUOTE_COOKIE, (anonQuoteCount + 1).toString(), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 365 * 24 * 60 * 60, // 1 year
        path: "/",
      });
    }

    // Add rate limit headers for authenticated users
    if (session?.user?.id) {
      const userLimit = userRateLimits.get(session.user.id);
      if (userLimit) {
        jsonResponse.headers.set(
          "X-RateLimit-Limit",
          RATE_LIMIT_MAX_REQUESTS.toString(),
        );
        jsonResponse.headers.set(
          "X-RateLimit-Remaining",
          (RATE_LIMIT_MAX_REQUESTS - userLimit.count).toString(),
        );
        jsonResponse.headers.set(
          "X-RateLimit-Reset",
          Math.ceil(
            (userLimit.windowStart + RATE_LIMIT_WINDOW_MS) / 1000,
          ).toString(),
        );
      }
    }

    return jsonResponse;
  } catch (error) {
    console.error("Quote analysis error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "server_error",
        message: "Failed to analyze file",
      },
      { status: 500 },
    );
  }
}
