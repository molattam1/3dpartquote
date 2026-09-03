import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { prisma } from "@/lib/prisma";

// PaySky server-to-server callback. PaySky posts the transaction result here
// after the lightbox closes; we verify the signed response with the merchant
// secret, then transition the order to PAID / FAILED.
//
// The callback URL must be configured on the PaySky merchant dashboard. The
// signed field set is documented in PaySky's integration spec — adjust the
// hash-string order below if their docs change.

function safeEqualHex(a: string, b: string): boolean {
  try {
    const ab = Buffer.from(a, "hex");
    const bb = Buffer.from(b, "hex");
    if (ab.length === 0 || ab.length !== bb.length) return false;
    return timingSafeEqual(ab, bb);
  } catch {
    return false;
  }
}

function asString(v: unknown): string {
  return typeof v === "string" ? v : v != null ? String(v) : "";
}

async function readPayload(request: NextRequest): Promise<Record<string, string>> {
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const json = (await request.json()) as Record<string, unknown>;
    return Object.fromEntries(
      Object.entries(json).map(([k, v]) => [k, asString(v)])
    );
  }
  // Default: form-urlencoded
  const text = await request.text();
  const params = new URLSearchParams(text);
  const out: Record<string, string> = {};
  params.forEach((value, key) => {
    out[key] = value;
  });
  return out;
}

export async function POST(request: NextRequest) {
  const mid = process.env.PAYSKY_MID;
  const tid = process.env.PAYSKY_TID;
  // Either the request-signing secret or a callback-specific secret. PaySky's
  // current integration reuses the same hex secret; if they issue a separate
  // callback secret, set PAYSKY_CALLBACK_SECRET to override.
  const secret = process.env.PAYSKY_CALLBACK_SECRET || process.env.PAYSKY_SECRET;

  if (!mid || !tid || !secret) {
    console.error("[paysky/callback] credentials not configured");
    return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  }

  let payload: Record<string, string>;
  try {
    payload = await readPayload(request);
  } catch {
    return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 });
  }

  const merchantRef = payload.MerchantReference || payload.merchantReference || "";
  const amount = payload.AmountTrxn || payload.amount || "";
  const trxDateTime = payload.DateTimeLocalTrxn || payload.trxDateTime || "";
  const status = (payload.TxnStatus || payload.status || "").toUpperCase();
  const transactionId = payload.TransactionId || payload.transactionId || "";
  const providedHash = (payload.SecureHash || payload.secureHash || "").toUpperCase();

  if (!merchantRef || !amount || !trxDateTime || !providedHash) {
    return NextResponse.json({ ok: false, error: "missing_fields" }, { status: 400 });
  }

  // Reconstruct the hash using PaySky's documented field order. This MUST
  // match what PaySky signs server-side. The same order is used in
  // /api/paysky/secure-hash for the outbound request.
  const hashString = `Amount=${amount}&DateTimeLocalTrxn=${trxDateTime}&MerchantId=${mid}&MerchantReference=${merchantRef}&TerminalId=${tid}&TxnStatus=${status}`;
  const computed = createHmac("sha256", Buffer.from(secret, "hex"))
    .update(hashString)
    .digest("hex")
    .toUpperCase();

  if (!safeEqualHex(computed, providedHash)) {
    console.warn("[paysky/callback] signature mismatch", { merchantRef });
    return NextResponse.json({ ok: false, error: "bad_signature" }, { status: 400 });
  }

  // Locate the order. Orders store the PaySky MerchantReference in paymentRef.
  const order = await prisma.order.findFirst({
    where: { paymentRef: merchantRef },
    select: { id: true, totalAmount: true, paymentStatus: true },
  });

  if (!order) {
    console.warn("[paysky/callback] no order for ref", merchantRef);
    return NextResponse.json({ ok: false, error: "order_not_found" }, { status: 404 });
  }

  // Verify the amount matches what we expect (PaySky posts piasters; we store EGP).
  const expectedPiasters = Math.round(order.totalAmount * 100);
  if (parseInt(amount, 10) !== expectedPiasters) {
    console.warn("[paysky/callback] amount mismatch", {
      merchantRef,
      expectedPiasters,
      got: amount,
    });
    await prisma.order.update({
      where: { id: order.id },
      data: { paymentStatus: "FAILED" },
    });
    return NextResponse.json({ ok: false, error: "amount_mismatch" }, { status: 400 });
  }

  // Idempotency: do nothing if already finalised.
  if (order.paymentStatus === "PAID" || order.paymentStatus === "REFUNDED") {
    return NextResponse.json({ ok: true, alreadyFinalised: true });
  }

  const isApproved = status === "APPROVED" || status === "SUCCESS" || status === "CAPTURED";

  await prisma.order.update({
    where: { id: order.id },
    data: {
      paymentStatus: isApproved ? "PAID" : "FAILED",
      paymentRef: transactionId || merchantRef,
      ...(isApproved && { status: "CONFIRMED" }),
    },
  });

  return NextResponse.json({ ok: true });
}
