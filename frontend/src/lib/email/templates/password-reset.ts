import { layout, type TemplateDefinition } from "./_shared";

export const passwordReset: TemplateDefinition = {
  key: "passwordReset",
  name: "Password Reset",
  description: "Sent when a user requests a password reset link.",
  category: "auth",
  trigger: "User clicks 'Forgot Password' on the sign-in screen",
  audience: "The user who requested the reset",
  callSites: ["src/lib/email/index.ts (sendPasswordReset)"],
  variables: [
    { name: "customerName", label: "Customer name", sample: "Ahmed" },
    { name: "resetLink", label: "Reset link (signed)", sample: "https://thecybernav.com/auth/reset?token=abcd1234" },
    { name: "currentYear", label: "Current year", sample: "2026" },
  ],
  defaultSubject: "Reset Your Password - TheCyberNav",
  defaultHtml: layout(`        <h2>Reset Password</h2>
        <p>Hi {{customerName}},</p>
        <p>We received a request to reset the password associated with your account. Click the button below to proceed.</p>

        <a href="{{resetLink}}" class="button">Reset Password</a>

        <p style="font-size: 13px; margin-top: 16px;">If you didn't request this, you can safely ignore this email. This link expires in 1 hour.</p>`),
};
