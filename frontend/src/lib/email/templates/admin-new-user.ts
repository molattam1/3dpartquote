import { layout, type TemplateDefinition } from "./_shared";

export const adminNewUser: TemplateDefinition = {
  key: "adminNewUser",
  name: "Admin: New User Signup",
  description: "Notifies the admin inbox when a new user registers.",
  category: "admin",
  trigger: "User completes registration (credentials, GitHub, or Google)",
  audience: "Admin (ADMIN_EMAIL)",
  callSites: [
    "src/app/api/auth/register/route.ts",
    "src/lib/auth.ts (OAuth signIn callback)",
  ],
  variables: [
    { name: "userId", label: "User ID", sample: "clu1abcdef0001" },
    { name: "customerName", label: "User name", sample: "Mohamed Tarek" },
    { name: "customerEmail", label: "User email", sample: "mohamed@example.com" },
    { name: "signupMethod", label: "Signup method", sample: "credentials" },
    { name: "emailVerified", label: "Email verified?", kind: "boolean", sample: false },
    { name: "createdAt", label: "Signed up at (display)", sample: "Friday, March 15, 2026 at 2:14:00 PM UTC" },
    { name: "totalUsers", label: "Total users count", sample: "1,247" },
    { name: "image", label: "Avatar URL (optional)", sample: "" },
    { name: "ipAddress", label: "IP address (optional)", sample: "156.220.100.42" },
    { name: "locationStr", label: "Location display", sample: "Cairo, Egypt" },
    { name: "deviceStr", label: "Device display", sample: "Chrome 120 · macOS · Desktop" },
    { name: "acceptLanguage", label: "Accept-Language (optional)", sample: "en-US,en;q=0.9" },
    { name: "referer", label: "Referer (optional)", sample: "https://google.com" },
    { name: "userAgent", label: "User agent (optional)", sample: "" },
    { name: "appUrl", label: "App base URL", sample: "https://thecybernav.com" },
    { name: "currentYear", label: "Current year", sample: "2026" },
  ],
  defaultSubject: "New Signup: {{customerName}} ({{signupMethod}})",
  defaultHtml: layout(`        <h2>New User Signup</h2>
        <p>A new user just joined thecybernav.</p>

        <div class="info-box">
          <table style="margin: 0; border: none;">
            <tr>
              <td style="border: none; padding: 0; vertical-align: middle;">
                {{#image}}<img src="{{image}}" alt="" style="width:48px; height:48px; border-radius:50%; vertical-align:middle; margin-right:12px; border:1px solid #27272a;" />{{/image}}
              </td>
              <td style="border: none; padding: 0; vertical-align: middle; width: 100%;">
                <p style="margin:0 0 4px 0; color:#fff; font-size:16px;"><strong>{{customerName}}</strong></p>
                <p style="margin:0; font-size:13px;"><a href="mailto:{{customerEmail}}">{{customerEmail}}</a></p>
              </td>
            </tr>
          </table>
        </div>

        <h3>Account</h3>
        <table style="margin-bottom: 24px;">
          <tr>
            <td style="width: 130px; color: #71717a;">Signup Method</td>
            <td><span class="status">{{signupMethod}}</span></td>
          </tr>
          <tr>
            <td style="color: #71717a;">Email Status</td>
            <td>{{#emailVerified}}<span class="status" style="background:#166534; color:#4ade80; border-color:#14532d;">Verified</span>{{/emailVerified}}{{^emailVerified}}<span class="status" style="background:#713f12; color:#fbbf24; border-color:#78350f;">Pending Verification</span>{{/emailVerified}}</td>
          </tr>
          <tr>
            <td style="color: #71717a;">Signed Up At</td>
            <td>{{createdAt}}</td>
          </tr>
          <tr>
            <td style="color: #71717a;">User ID</td>
            <td style="font-family: monospace; font-size: 12px; color: #a1a1aa;">{{userId}}</td>
          </tr>
          <tr>
            <td style="color: #71717a;">Total Users</td>
            <td><strong style="color:#fff;">{{totalUsers}}</strong></td>
          </tr>
        </table>

        <h3>Session Insights</h3>
        <table style="margin-bottom: 24px;">
          {{#ipAddress}}<tr><td style="width: 130px; color: #71717a;">IP Address</td><td style="font-family: monospace; font-size: 13px;">{{ipAddress}}</td></tr>{{/ipAddress}}
          <tr><td style="color: #71717a;">Location</td><td>{{locationStr}}</td></tr>
          <tr><td style="color: #71717a;">Device</td><td>{{deviceStr}}</td></tr>
          {{#acceptLanguage}}<tr><td style="color: #71717a;">Language</td><td>{{acceptLanguage}}</td></tr>{{/acceptLanguage}}
          {{#referer}}<tr><td style="color: #71717a;">Referrer</td><td style="word-break:break-all; font-size: 13px;"><a href="{{referer}}">{{referer}}</a></td></tr>{{/referer}}
          {{#userAgent}}<tr><td style="color: #71717a; vertical-align: top;">User Agent</td><td style="font-family: monospace; font-size: 11px; color: #71717a; word-break: break-all;">{{userAgent}}</td></tr>{{/userAgent}}
        </table>

        <a href="{{appUrl}}/admin/users/{{userId}}" class="button">View User in Admin</a>`),
};
