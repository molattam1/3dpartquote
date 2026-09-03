import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendVerificationEmail, sendAdminNewUserNotification } from "@/lib/email";
import { getRequestInsights } from "@/lib/request-insights";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    ),
  recaptchaToken: z.string().optional(),
});

async function verifyRecaptcha(token: string): Promise<boolean> {
  const secretKey = process.env.RECAPTCHA_SECRET_KEY;
  if (!secretKey) {
    console.warn("RECAPTCHA_SECRET_KEY not configured, skipping verification");
    return true;
  }

  try {
    const response = await fetch(
      "https://www.google.com/recaptcha/api/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          secret: secretKey,
          response: token,
        }),
      }
    );

    const data = await response.json();
    return data.success && data.score >= 0.5;
  } catch (error) {
    console.error("reCAPTCHA verification error:", error);
    return false;
  }
}

// Cleanup expired verification codes and unverified users whose codes have expired
async function cleanupExpiredVerifications() {
  const now = new Date();

  // Find all expired verification codes
  const expiredCodes = await prisma.emailVerificationCode.findMany({
    where: { expiresAt: { lt: now } },
    include: { user: { select: { id: true, emailVerified: true, password: true } } },
  });

  for (const code of expiredCodes) {
    // If user hasn't verified and is a credentials user, delete the user entirely
    if (!code.user.emailVerified && code.user.password) {
      await prisma.user.delete({ where: { id: code.userId } });
    } else {
      // Just delete the expired verification code
      await prisma.emailVerificationCode.delete({ where: { id: code.id } });
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = registerSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { name, email, password, recaptchaToken } = validation.data;

    // Verify reCAPTCHA token
    if (process.env.RECAPTCHA_SECRET_KEY) {
      if (!recaptchaToken) {
        return NextResponse.json(
          { error: "reCAPTCHA verification required" },
          { status: 400 }
        );
      }

      const isHuman = await verifyRecaptcha(recaptchaToken);
      if (!isHuman) {
        return NextResponse.json(
          { error: "reCAPTCHA verification failed. Please try again." },
          { status: 400 }
        );
      }
    }

    // Clean up expired verification codes and unverified users (non-blocking)
    cleanupExpiredVerifications().catch((err) =>
      console.error("Cleanup error:", err)
    );

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
      include: { verificationCode: true },
    });

    if (existingUser) {
      // If user exists but hasn't verified and their code expired, delete them
      if (
        !existingUser.emailVerified &&
        existingUser.password &&
        existingUser.verificationCode &&
        existingUser.verificationCode.expiresAt < new Date()
      ) {
        await prisma.user.delete({ where: { id: existingUser.id } });
        // Continue with registration for this email
      } else {
        return NextResponse.json(
          { error: "An account with this email already exists" },
          { status: 400 }
        );
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    // Generate 6-digit verification code
    const verificationCode = crypto.randomInt(100000, 999999).toString();
    const hashedCode = await bcrypt.hash(verificationCode, 10);

    // Store verification code (expires in 10 minutes)
    await prisma.emailVerificationCode.create({
      data: {
        userId: user.id,
        code: hashedCode,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      },
    });

    // Send verification email (non-blocking)
    sendVerificationEmail(email, {
      customerName: name,
      code: verificationCode,
    }).catch((err) => console.error("Failed to send verification email:", err));

    // Notify admin of new signup with full request insights (non-blocking)
    const insights = getRequestInsights(request.headers);
    prisma.user
      .count()
      .then((totalUsers) =>
        sendAdminNewUserNotification({
          userId: user.id,
          customerName: user.name || name,
          customerEmail: user.email!,
          signupMethod: "Email & Password",
          emailVerified: false,
          createdAt: user.createdAt,
          totalUsers,
          insights,
        })
      )
      .catch((err) =>
        console.error("Failed to send admin new-user notification:", err)
      );

    return NextResponse.json(
      {
        message: "Account created successfully. Please verify your email.",
        user,
        requiresVerification: true,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "An error occurred during registration" },
      { status: 500 }
    );
  }
}
