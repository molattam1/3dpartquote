import { layout, type TemplateDefinition } from "./_shared";

export const contactForm: TemplateDefinition = {
  key: "contactForm",
  name: "Contact Form Submission",
  description: "Routes new contact form submissions to the admin inbox.",
  category: "admin",
  trigger: "Visitor submits the contact form",
  audience: "Admin (ADMIN_EMAIL)",
  callSites: ["src/app/api/contact/route.ts"],
  variables: [
    { name: "name", label: "Sender name", sample: "Mohamed Tarek" },
    { name: "email", label: "Sender email", sample: "mohamed@example.com" },
    { name: "phone", label: "Sender phone (optional)", sample: "+20 100 123 4567" },
    { name: "subject", label: "Inquiry subject", sample: "Bulk order pricing" },
    { name: "message", label: "Inquiry body", sample: "Hi, I'd like to ask about bulk orders. What's the lead time?" },
    { name: "currentYear", label: "Current year", sample: "2026" },
  ],
  defaultSubject: "New Contact Message - {{subject}}",
  defaultHtml: layout(`        <h2>New Support Inquiry</h2>

        <div class="info-box">
          <p class="label-caps">Subject</p>
          <p style="margin:0; font-size:16px; color:#fff;"><strong>{{subject}}</strong></p>
        </div>

        <h3>Sender Details</h3>
        <table style="margin-bottom: 24px;">
          <tr>
            <td style="width: 100px; color: #71717a;">Name</td>
            <td><strong>{{name}}</strong></td>
          </tr>
          <tr>
            <td style="color: #71717a;">Email</td>
            <td><a href="mailto:{{email}}">{{email}}</a></td>
          </tr>
          {{#phone}}
          <tr>
            <td style="color: #71717a;">Phone</td>
            <td><a href="tel:{{phone}}">{{phone}}</a></td>
          </tr>
          {{/phone}}
        </table>

        <h3>Message</h3>
        <div class="info-box" style="white-space: pre-wrap; font-size: 14px; line-height: 1.7; color: #d4d4d8;">
          {{message}}
        </div>`),
};
