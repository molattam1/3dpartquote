import { layout, SAMPLE_INVOICE_ITEMS, type TemplateDefinition } from "./_shared";

export const cardInvoice: TemplateDefinition = {
  key: "cardInvoice",
  name: "Card Payment Invoice",
  description: "Sent to a customer after a successful online card payment.",
  category: "customer",
  trigger: "PaySky confirms a card payment",
  audience: "The customer who paid",
  callSites: ["src/app/api/orders/route.ts"],
  variables: [
    { name: "customerName", label: "Customer name", sample: "Ahmed" },
    { name: "customerEmail", label: "Customer email", sample: "ahmed@example.com" },
    { name: "customerPhone", label: "Customer phone", sample: "+20 100 123 4567" },
    { name: "orderNumber", label: "Order number", sample: "ORD-1234567" },
    { name: "orderDate", label: "Order date (display)", sample: "March 15, 2026" },
    { name: "shippingAddress", label: "Shipping address", sample: "12 El-Tahrir St, Cairo, Egypt" },
    { name: "paymentRef", label: "Payment reference", sample: "PAYSKY-AB12CD34" },
    { name: "items", label: "Invoice items (array)", kind: "array", sample: SAMPLE_INVOICE_ITEMS },
    { name: "subtotal", label: "Subtotal", sample: "1,080" },
    { name: "deliveryFeeDisplay", label: "Delivery fee display", sample: "60 EGP" },
    { name: "totalAmount", label: "Total paid", sample: "1,140" },
    { name: "currency", label: "Currency", sample: "EGP" },
    { name: "appUrl", label: "App base URL", sample: "https://thecybernav.com" },
    { name: "currentYear", label: "Current year", sample: "2026" },
  ],
  defaultSubject: "Payment Confirmed & Invoice — {{orderNumber}}",
  defaultHtml: layout(`        <table style="margin:0 0 24px 0; border:none;">
          <tr>
            <td style="border:none; padding:0; vertical-align:top;">
              <h2 style="margin:0 0 4px 0;">Receipt</h2>
              <p style="margin:0; font-size:14px; color:#71717a;">{{orderDate}}</p>
            </td>
            <td style="border:none; padding:0; vertical-align:top; text-align:right;">
              <span class="status" style="background:#166534; color:#4ade80; border-color:#14532d;">Paid</span>
            </td>
          </tr>
        </table>

        <div class="info-box" style="padding: 0; background: transparent; border: none; margin-bottom: 24px;">
          <table style="margin: 0; border: none;">
            <tr>
              <td style="border: none; padding: 0 16px 0 0; width: 50%; vertical-align: top;">
                <div class="info-box" style="margin: 0; height: 100%;">
                  <p class="label-caps">Billed To</p>
                  <p style="margin:0 0 4px 0; color:#fff;"><strong>{{customerName}}</strong></p>
                  <p style="margin:0 0 2px 0; font-size:13px;">{{customerEmail}}</p>
                  <p style="margin:0; font-size:13px;">{{customerPhone}}</p>
                </div>
              </td>
              <td style="border: none; padding: 0 0 0 16px; width: 50%; vertical-align: top;">
                <div class="info-box" style="margin: 0; height: 100%;">
                  <p class="label-caps">Shipped To</p>
                  <p style="margin:0; font-size:13px; line-height: 1.5;">{{shippingAddress}}</p>
                </div>
              </td>
            </tr>
          </table>
        </div>

        <div class="info-box">
          <p class="label-caps">Payment Reference (PaySky)</p>
          <p style="margin:0; font-family: monospace; font-size: 15px; color:#fff;">{{paymentRef}}</p>
        </div>

        <table>
          <thead>
            <tr>
              <th>Item Description</th>
              <th style="text-align:center;">Qty</th>
              <th style="text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody>
            {{#items}}
            <tr>
              <td>
                <strong style="display:block; margin-bottom:4px; color:#fff;">{{name}}</strong>
                {{#variantLabel}}<span style="font-size:12px; color:#71717a;">{{variantLabel}}</span>{{/variantLabel}}
              </td>
              <td style="text-align:center; vertical-align:top; padding-top:14px;">{{quantity}}</td>
              <td style="text-align:right; vertical-align:top; padding-top:14px; color:#fff; font-weight:600;">{{totalPrice}} {{currency}}</td>
            </tr>
            {{/items}}
          </tbody>
        </table>

        <table style="margin-top:0; width:100%; border:none;">
          <tr>
            <td style="border:none; padding:8px 0; text-align:right; color:#a1a1aa; width:70%;">Subtotal</td>
            <td style="border:none; padding:8px 0 8px 16px; text-align:right; color:#ededed;">{{subtotal}} {{currency}}</td>
          </tr>
          <tr>
            <td style="border:none; padding:8px 0; text-align:right; color:#a1a1aa;">Delivery</td>
            <td style="border:none; padding:8px 0 8px 16px; text-align:right; color:#ededed;">{{deliveryFeeDisplay}}</td>
          </tr>
          <tr>
            <td style="border-top:1px solid #27272a; padding:16px 0 0 0; text-align:right; font-weight:600; color:#fff; font-size: 16px;">Total Paid</td>
            <td style="border-top:1px solid #27272a; padding:16px 0 0 16px; text-align:right; font-weight:600; color:#fff; font-size: 16px;">{{totalAmount}} {{currency}}</td>
          </tr>
        </table>

        <div style="text-align: center; margin-top: 32px;">
          <a href="{{appUrl}}/portal/orders" class="button">View Order Status</a>
        </div>`),
};
