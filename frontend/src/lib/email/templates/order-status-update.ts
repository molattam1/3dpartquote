import { layout, type TemplateDefinition } from "./_shared";

export const orderStatusUpdate: TemplateDefinition = {
  key: "orderStatusUpdate",
  name: "Order Status Update",
  description: "Sent when an order's status changes (confirmed, shipped, delivered, etc.).",
  category: "customer",
  trigger: "Admin updates an order's status",
  audience: "The customer who owns the order",
  callSites: ["src/app/api/orders/[id]/status/route.ts"],
  i18nNote:
    "This template is i18n-aware: the dictionary tokens {{translations.heading}}, {{translations.greeting}}, etc. are resolved from the customer's preferred locale at send time. If you replace them with hard-coded English, Arabic and other locales will lose their translations.",
  variables: [
    { name: "customerName", label: "Customer name", sample: "Ahmed" },
    { name: "orderNumber", label: "Order number", sample: "ORD-1234567" },
    { name: "status", label: "Status code", sample: "SHIPPED" },
    { name: "statusDisplayName", label: "Status display name", sample: "Shipped" },
    { name: "statusMessage", label: "Status message", sample: "Your items have been packed and are on their way." },
    { name: "trackingNumber", label: "Tracking number (optional)", sample: "TRK-9876543" },
    { name: "trackingUrl", label: "Tracking URL (optional)", sample: "https://bosta.co/track/TRK-9876543" },
    {
      name: "translations",
      label: "Locale strings (object)",
      kind: "object",
      sample: {
        heading: "Order Update",
        greeting: "Hi {name},",
        message: "Your order ({orderNumber}) has moved to the next step.",
        statusLabel: "Status:",
        trackingLabel: "Tracking ID:",
        trackShipment: "Track Your Order",
        viewOrder: "View Order Details",
        footer: "© {year} thecybernav. Questions? Just reply to this email.",
      },
    },
    { name: "appUrl", label: "App base URL", sample: "https://thecybernav.com" },
    { name: "currentYear", label: "Current year", sample: "2026" },
  ],
  defaultSubject: "Update on Order {{orderNumber}}",
  defaultHtml: layout(
    `        <h2>{{translations.heading}}</h2>
        <p>Hi {{customerName}},</p>
        <p>Your order (<strong>{{orderNumber}}</strong>) has moved to the next step.</p>

        <div class="info-box">
          <p class="label-caps">{{translations.statusLabel}}</p>
          <p style="margin:0 0 8px 0;"><span class="status">{{statusDisplayName}}</span></p>
          <p style="margin:0; font-size: 14px;">{{statusMessage}}</p>
        </div>

        {{#trackingNumber}}
        <div class="info-box">
          <p class="label-caps">{{translations.trackingLabel}}</p>
          <p style="margin:0 0 12px 0; font-family: monospace; font-size: 16px; color: #fff;">{{trackingNumber}}</p>
          {{#trackingUrl}}<a href="{{trackingUrl}}" class="button" style="margin: 0;">{{translations.trackShipment}}</a>{{/trackingUrl}}
        </div>
        {{/trackingNumber}}

        <a href="{{appUrl}}/portal/orders" class="button">{{translations.viewOrder}}</a>`,
    `        <p>{{translations.footer}}</p>`,
  ),
};
