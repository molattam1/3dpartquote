import { layout, SAMPLE_ITEMS_SIMPLE, type TemplateDefinition } from "./_shared";

export const orderConfirmation: TemplateDefinition = {
  key: "orderConfirmation",
  name: "Order Confirmation",
  description: "Sent to a customer immediately after they place an order.",
  category: "customer",
  trigger: "Customer places an order via checkout",
  audience: "The customer who placed the order",
  callSites: ["src/app/api/orders/route.ts"],
  variables: [
    { name: "customerName", label: "Customer name", sample: "Ahmed", kind: "string" },
    { name: "orderNumber", label: "Order number", sample: "ORD-1234567", kind: "string" },
    { name: "items", label: "Order items (array)", kind: "array",
      sample: SAMPLE_ITEMS_SIMPLE,
      description: "Each item has: name, quantity, price (already formatted with thousands separator)." },
    { name: "totalAmount", label: "Order total (formatted)", sample: "1,080", kind: "string" },
    { name: "currency", label: "Currency code", sample: "EGP", kind: "string" },
    { name: "appUrl", label: "App base URL", sample: "https://thecybernav.com", kind: "string" },
    { name: "currentYear", label: "Current year", sample: "2026", kind: "string" },
  ],
  defaultSubject: "Order Confirmed - {{orderNumber}}",
  defaultHtml: layout(`        <h2>Order Confirmed</h2>
        <p>Hi {{customerName}},</p>
        <p>Thanks! Your order has been confirmed and is being prepared for shipping.</p>

        <div class="info-box">
          <p class="label-caps">Order Number</p>
          <p style="margin:0 0 12px 0; font-family: monospace; font-size: 16px; color: #fff;">{{orderNumber}}</p>
          <p class="label-caps">Status</p>
          <p style="margin:0;"><span class="status">Confirmed</span></p>
        </div>

        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th style="text-align: center;">Qty</th>
              <th style="text-align: right;">Price</th>
            </tr>
          </thead>
          <tbody>
            {{#items}}
            <tr>
              <td>{{name}}</td>
              <td style="text-align: center;">{{quantity}}</td>
              <td style="text-align: right;">{{price}} {{currency}}</td>
            </tr>
            {{/items}}
            <tr>
              <td colspan="2" style="border-bottom: none; padding-top: 16px;"><strong>Total</strong></td>
              <td style="text-align: right; border-bottom: none; padding-top: 16px;"><strong>{{totalAmount}} {{currency}}</strong></td>
            </tr>
          </tbody>
        </table>

        <a href="{{appUrl}}/portal/orders" class="button">View Order</a>`),
};
