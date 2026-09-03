import { layout, type TemplateDefinition } from "./_shared";

export const verificationCode: TemplateDefinition = {
  key: "verificationCode",
  name: "Email Verification Code",
  description: "Sent when a user signs up or requests a new verification code.",
  category: "auth",
  trigger: "User registers a new credentials account, or requests a fresh code",
  audience: "The user verifying their email",
  callSites: [
    "src/app/api/auth/register/route.ts",
    "src/app/api/auth/resend-verification/route.ts",
  ],
  variables: [
    { name: "customerName", label: "Customer name", sample: "Ahmed" },
    { name: "code", label: "6-digit code", sample: "428913" },
    { name: "currentYear", label: "Current year", sample: "2026" },
  ],
  defaultSubject: "Verify your email - TheCyberNav",
  defaultHtml: layout(`        <h2>Verify your email</h2>
        <p>Hi {{customerName}},</p>
        <p>Use the secure code below to verify your identity and complete your registration.</p>

        <div class="code-block">
          {{code}}
        </div>

        <p style="font-size: 13px;">This code expires in 10 minutes. Do not share this code with anyone.</p>`),
};
