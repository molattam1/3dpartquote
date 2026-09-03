import { createHash } from "crypto";

// Meta and TikTok require user identifiers as SHA-256 lower-cased trimmed.
export function sha256Hex(input: string | null | undefined): string | undefined {
  if (!input) return undefined;
  const normalized = input.trim().toLowerCase();
  if (!normalized) return undefined;
  return createHash("sha256").update(normalized).digest("hex");
}

// Phone numbers: digits only, no leading +.
export function hashPhone(phone: string | null | undefined): string | undefined {
  if (!phone) return undefined;
  const digits = phone.replace(/\D/g, "");
  if (!digits) return undefined;
  return createHash("sha256").update(digits).digest("hex");
}
