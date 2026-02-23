import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { createHmac } from "crypto";
import { authOptions } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const mid = process.env.PAYSKY_MID;
  const tid = process.env.PAYSKY_TID;
  const secret = process.env.PAYSKY_SECRET;

  if (!mid || !tid || !secret) {
    console.error("PaySky credentials not configured");
    return NextResponse.json(
      { error: "Payment gateway not configured" },
      { status: 500 }
    );
  }

  const body = await request.json();
  const { amount, merchantRef } = body as { amount: string; merchantRef: string };

  if (!amount || !merchantRef) {
    return NextResponse.json(
      { error: "amount and merchantRef are required" },
      { status: 400 }
    );
  }

  const trxDateTime = new Date().toUTCString();

  // Build the string to hash — order matters, must match PaySky spec exactly
  const hashString = `Amount=${amount}&DateTimeLocalTrxn=${trxDateTime}&MerchantId=${mid}&MerchantReference=${merchantRef}&TerminalId=${tid}`;

  const secretKeyBuffer = Buffer.from(secret, "hex");
  const hmac = createHmac("sha256", secretKeyBuffer);
  hmac.update(hashString);
  const secureHash = hmac.digest("hex").toUpperCase();

  return NextResponse.json({
    secureHash,
    mid,
    tid,
    trxDateTime,
    merchantRef,
    amount,
  });
}
