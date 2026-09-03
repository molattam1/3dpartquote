import { layout, SAMPLE_ADMIN_ORDER_ITEMS, type TemplateDefinition } from "./_shared";

export const adminNewOrder: TemplateDefinition = {
  key: "adminNewOrder",
  name: "Admin: New Order",
  description: "Notifies the admin inbox when a customer places a new order.",
  category: "admin",
  trigger: "Customer places an order",
  audience: "Admin (ADMIN_EMAIL)",
  callSites: ["src/app/api/orders/route.ts"],
  variables: [
    { name: "orderNumber", label: "Order number", sample: "ORD-1234567" },
    { name: "customerName", label: "Customer name", sample: "Ahmed" },
    { name: "customerEmail", label: "Customer email", sample: "ahmed@example.com" },
    { name: "customerPhone", label: "Customer phone", sample: "+20 100 123 4567" },
    { name: "shippingAddress", label: "Shipping address", sample: "12 El-Tahrir St, Cairo, Egypt" },
    { name: "paymentMethodDisplay", label: "Payment method display", sample: "PAYSKY" },
    { name: "items", label: "Items (array)", kind: "array", sample: SAMPLE_ADMIN_ORDER_ITEMS },
    { name: "totalAmount", label: "Total amount", sample: "1,080" },
    { name: "currency", label: "Currency", sample: "EGP" },
    { name: "notes", label: "Customer notes (optional)", sample: "Please use matte finish if possible." },
    { name: "createdAt", label: "Created at (display)", sample: "March 15, 2026, 2:14:00 PM UTC" },
    { name: "appUrl", label: "App base URL", sample: "https://thecybernav.com" },
    { name: "currentYear", label: "Current year", sample: "2026" },
  ],
  defaultSubject: "New Order Received - {{orderNumber}} ({{totalAmount}} {{currency}})",
  defaultHtml: layout(`        <h2>New Order Received</h2>

        <div class="info-box">
          <table style="margin: 0; border: none;">
            <tr>
              <td style="border: none; padding: 0 0 8px 0;"><p class="label-caps">Order Number</p><strong style="font-family: monospace; font-size: 16px;">{{orderNumber}}</strong></td>
              <td style="border: none; padding: 0 0 8px 0; text-align: right;"><p class="label-caps">Placed On</p><strong>{{createdAt}}</strong></td>
            </tr>
          </table>
        </div>

        <h3>Customer Info</h3>
        <table style="margin-bottom: 24px;">
          <tr>
            <td style="width: 100px; color: #71717a;">Name</td>
            <td><strong style="color: #fff;">{{customerName}}</strong></td>
          </tr>
          <tr>
            <td style="color: #71717a;">Contact</td>
            <td><a href="mailto:{{customerEmail}}">{{customerEmail}}</a><br><a href="tel:{{customerPhone}}">{{customerPhone}}</a></td>
          </tr>
          <tr>
            <td style="color: #71717a;">Address</td>
            <td>{{shippingAddress}}</td>
          </tr>
          <tr>
            <td style="color: #71717a;">Payment</td>
            <td><span class="status">{{paymentMethodDisplay}}</span></td>
          </tr>
        </table>

        <h3>Items</h3>
        <table>
          <thead>
            <tr>
              <th>File &amp; Specs</th>
              <th style="text-align: center;">Qty</th>
              <th style="text-align: right;">Price</th>
            </tr>
          </thead>
          <tbody>
            {{#items}}
            <tr>
              <td>
                <strong style="color:#fff; display:block;">{{name}}</strong>
                {{#variantLabel}}<span style="font-size: 12px; color: #71717a;">{{variantLabel}}</span>{{/variantLabel}}
              </td>
              <td style="text-align: center; vertical-align: top; padding-top: 14px;">{{quantity}}</td>
              <td style="text-align: right; vertical-align: top; padding-top: 14px; color:#fff; font-weight:600;">{{price}} {{currency}}</td>
            </tr>
            {{/items}}
            <tr>
              <td colspan="2" style="border-top: 1px solid #27272a; padding-top: 16px;"><strong>Total</strong></td>
              <td style="border-top: 1px solid #27272a; padding-top: 16px; text-align: right; color:#fff; font-weight:700; font-size:16px;">{{totalAmount}} {{currency}}</td>
            </tr>
          </tbody>
        </table>

        {{#notes}}
        <h3>Notes</h3>
        <div class="info-box">
          <p style="margin:0; font-size: 14px; font-style: italic;">"{{notes}}"</p>
        </div>
        {{/notes}}

        <a href="{{appUrl}}/admin/orders" class="button">View in Admin Panel</a>`),
};
