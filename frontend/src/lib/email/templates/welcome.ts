import { layout, type TemplateDefinition } from "./_shared";

export const welcome: TemplateDefinition = {
  key: "welcome",
  name: "Welcome",
  description: "Sent to a new user after they verify their email.",
  category: "auth",
  trigger: "User completes email verification",
  audience: "The newly-verified user",
  callSites: ["src/app/api/auth/verify-email/route.ts"],
  variables: [
    { name: "customerName", label: "Customer name", sample: "Ahmed" },
    { name: "appUrl", label: "App base URL", sample: "https://thecybernav.com" },
    { name: "currentYear", label: "Current year", sample: "2026" },
  ],
  defaultSubject: "Welcome to TheCyberNav!",
  defaultHtml: layout(`        <h2>Welcome to thecybernav</h2>
        <p>Hi {{customerName}},</p>
        <p>Your account has been successfully created. You can now log in to browse our collection and track your orders.</p>

        <a href="{{appUrl}}/portal" class="button">Go to Dashboard</a>`),
};
