import { createHmac, timingSafeEqual } from "crypto";

// Stateless guest-order access token. Signed with NEXTAUTH_SECRET so we can
// avoid a DB schema migration: the URL itself is the capability. Tokens are
// not time-limited because order receipts are useful indefinitely; if that
// becomes a concern, add an `exp` segment.

function getSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) {
    throw new Error("NEXTAUTH_SECRET is required to sign order tokens");
  }
  return secret;
}

function b64url(buf: Buffer): string {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function signOrderToken(orderId: string): string {
  const mac = createHmac("sha256", getSecret()).update(`order:${orderId}`).digest();
  return b64url(mac);
}

export function verifyOrderToken(orderId: string, token: string): boolean {
  if (!token) return false;
  let expected: Buffer;
  let provided: Buffer;
  try {
    expected = Buffer.from(signOrderToken(orderId), "utf8");
    provided = Buffer.from(token, "utf8");
  } catch {
    return false;
  }
  if (expected.length !== provided.length) return false;
  return timingSafeEqual(expected, provided);
}
