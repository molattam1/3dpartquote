import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendWelcomeEmail } from "@/lib/email";

const verifySchema = z.object({
  email: z.string().email("Invalid email address"),
  code: z.string().length(6, "Code must be 6 digits"),
});

const MAX_ATTEMPTS = 5;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = verifySchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { email, code } = validation.data;

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      include: { verificationCode: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Check if already verified
    if (user.emailVerified) {
      return NextResponse.json(
        { error: "Email is already verified" },
        { status: 400 }
      );
    }

    // Check if verification code exists
    if (!user.verificationCode) {
      return NextResponse.json(
        { error: "No verification code found. Please request a new one." },
        { status: 400 }
      );
    }

    const verificationRecord = user.verificationCode;

    // Check if code has expired
    if (new Date() > verificationRecord.expiresAt) {
      // Delete expired code
      await prisma.emailVerificationCode.delete({
        where: { id: verificationRecord.id },
      });
      return NextResponse.json(
        { error: "Verification code has expired. Please request a new one." },
        { status: 400 }
      );
    }

    // Check attempt limit
    if (verificationRecord.attempts >= MAX_ATTEMPTS) {
      // Delete the code after max attempts
      await prisma.emailVerificationCode.delete({
        where: { id: verificationRecord.id },
      });
      return NextResponse.json(
        { error: "Too many failed attempts. Please request a new code." },
        { status: 400 }
      );
    }

    // Verify the code
    const isValid = await bcrypt.compare(code, verificationRecord.code);

    if (!isValid) {
      // Increment attempts
      await prisma.emailVerificationCode.update({
        where: { id: verificationRecord.id },
        data: { attempts: { increment: 1 } },
      });

      const remainingAttempts = MAX_ATTEMPTS - verificationRecord.attempts - 1;
      return NextResponse.json(
        {
          error: `Invalid verification code. ${remainingAttempts} attempt${remainingAttempts !== 1 ? "s" : ""} remaining.`,
        },
        { status: 400 }
      );
    }

    // Code is valid - verify the user
    await prisma.$transaction([
      // Update user's emailVerified timestamp
      prisma.user.update({
        where: { id: user.id },
        data: { emailVerified: new Date() },
      }),
      // Delete the verification code
      prisma.emailVerificationCode.delete({
        where: { id: verificationRecord.id },
      }),
    ]);

    // Send welcome email (non-blocking)
    sendWelcomeEmail(email, { customerName: user.name || "there" }).catch(
      (err) => console.error("Failed to send welcome email:", err)
    );

    return NextResponse.json(
      { message: "Email verified successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Email verification error:", error);
    return NextResponse.json(
      { error: "An error occurred during verification" },
      { status: 500 }
    );
  }
}
