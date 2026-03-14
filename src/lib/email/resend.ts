import { Resend } from "resend";
import { verificationCodeEmail } from "./templates";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "noreply@thecybernav.com";
const FROM_NAME = process.env.RESEND_FROM_NAME || "thecybernav";

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Send multiple emails using Resend's batch API (up to 100 per call). */
export async function sendBatchViaResend(
  emails: SendEmailOptions[]
): Promise<{ sent: number; failed: number }> {
  if (!resend) {
    console.warn("Resend API key not configured, skipping batch send");
    return { sent: 0, failed: emails.length };
  }
  if (emails.length === 0) return { sent: 0, failed: 0 };

  const BATCH_LIMIT = 100;
  let sent = 0;
  let failed = 0;

  for (let i = 0; i < emails.length; i += BATCH_LIMIT) {
    const batch = emails.slice(i, i + BATCH_LIMIT);
    try {
      const { error } = await resend.batch.send(
        batch.map((e) => ({
          from: `${FROM_NAME} <${FROM_EMAIL}>`,
          to: e.to,
          subject: e.subject,
          html: e.html,
        }))
      );
      if (error) {
        console.error("[resend batch] error:", error);
        failed += batch.length;
      } else {
        sent += batch.length;
      }
    } catch (err) {
      console.error("[resend batch] exception:", err);
      failed += batch.length;
    }
    if (i + BATCH_LIMIT < emails.length) await sleep(500);
  }

  return { sent, failed };
}

export async function sendEmailViaResend(
  { to, subject, html }: SendEmailOptions,
  retries = 3,
): Promise<{ success: boolean; error?: unknown }> {
  if (!resend) {
    console.warn("Resend API key not configured, skipping email send");
    return { success: false, error: "Resend not configured" };
  }

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const { error } = await resend.emails.send({
        from: `${FROM_NAME} <${FROM_EMAIL}>`,
        to,
        subject,
        html,
      });

      if (!error) return { success: true };

      // Retry on rate limit with exponential backoff
      const isRateLimit =
        (error as { statusCode?: number }).statusCode === 429;

      if (isRateLimit && attempt < retries) {
        await sleep(1000 * attempt);
        continue;
      }

      console.error(`Resend error (attempt ${attempt}):`, error);
      return { success: false, error };
    } catch (err) {
      if (attempt < retries) {
        await sleep(1000 * attempt);
        continue;
      }
      console.error(`Resend exception (attempt ${attempt}):`, err);
      return { success: false, error: err };
    }
  }

  return { success: false, error: "Max retries reached" };
}

export async function sendVerificationEmail(
  to: string,
  data: { customerName: string; code: string },
) {
  return sendEmailViaResend({
    to,
    subject: "Verify your email - TheCyberNav",
    html: verificationCodeEmail(data),
  });
}
