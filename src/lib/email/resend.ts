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

export async function sendEmailViaResend({
  to,
  subject,
  html,
}: SendEmailOptions) {
  if (!resend) {
    console.warn("Resend API key not configured, skipping email send");
    return { success: false, error: "Resend not configured" };
  }

  try {
    const { error } = await resend.emails.send({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to,
      subject,
      html,
    });

    if (error) {
      console.error("Resend error:", error);
      return { success: false, error };
    }

    return { success: true };
  } catch (error) {
    console.error("Resend error:", error);
    return { success: false, error };
  }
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
