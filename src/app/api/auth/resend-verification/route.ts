import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendVerificationEmail } from "@/lib/email/resend";

const resendSchema = z.object({
  email: z.string().email("Invalid email address"),
});

const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = resendSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { email } = validation.data;

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      include: { verificationCode: true },
    });

    if (!user) {
      // Don't reveal if user exists
      return NextResponse.json(
        { message: "If an account exists, a new verification code has been sent." },
        { status: 200 }
      );
    }

    // Check if already verified
    if (user.emailVerified) {
      return NextResponse.json(
        { error: "Email is already verified" },
        { status: 400 }
      );
    }

    // Check if user is a credentials user (has password)
    if (!user.password) {
      return NextResponse.json(
        { error: "This account uses social login. No verification needed." },
        { status: 400 }
      );
    }

    // Check rate limit (based on createdAt of existing verification code)
    if (user.verificationCode) {
      const timeSinceLastCode =
        Date.now() - user.verificationCode.createdAt.getTime();
      if (timeSinceLastCode < RESEND_COOLDOWN_MS) {
        const remainingSeconds = Math.ceil(
          (RESEND_COOLDOWN_MS - timeSinceLastCode) / 1000
        );
        return NextResponse.json(
          {
            error: `Please wait ${remainingSeconds} seconds before requesting a new code.`,
          },
          { status: 429 }
        );
      }
    }

    // Generate new 6-digit verification code
    const verificationCode = crypto.randomInt(100000, 999999).toString();
    const hashedCode = await bcrypt.hash(verificationCode, 10);

    // Upsert verification code (replace existing or create new)
    await prisma.emailVerificationCode.upsert({
      where: { userId: user.id },
      update: {
        code: hashedCode,
        attempts: 0,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
        createdAt: new Date(),
      },
      create: {
        userId: user.id,
        code: hashedCode,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      },
    });

    // Send verification email
    const result = await sendVerificationEmail(email, {
      customerName: user.name || "there",
      code: verificationCode,
    });

    if (!result.success) {
      console.error("Failed to send verification email:", result.error);
      return NextResponse.json(
        { error: "Failed to send verification email. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Verification code sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Resend verification error:", error);
    return NextResponse.json(
      { error: "An error occurred. Please try again." },
      { status: 500 }
    );
  }
}
