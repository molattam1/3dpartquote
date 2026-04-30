// Email templates for thecybernav

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const baseStyles = `
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #ededed; background-color: #09090b; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
  .wrapper { padding: 40px 20px; width: 100%; box-sizing: border-box; }
  .container { max-width: 560px; margin: 0 auto; background-color: #121212; border: 1px solid #27272a; border-radius: 12px; overflow: hidden; }
  .header { padding: 32px 32px 24px; text-align: center; }
  .header h1 { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.5px; color: #ffffff; }
  .content { padding: 0 32px 32px; }
  .footer { padding: 24px 32px; text-align: center; border-top: 1px solid #27272a; background-color: #0d0d0f; }
  .footer p { color: #71717a; font-size: 13px; margin: 0 0 6px 0; }
  .footer a { color: #a1a1aa; text-decoration: underline; }
  h2 { font-size: 20px; font-weight: 600; margin: 0 0 16px; color: #ffffff; letter-spacing: -0.3px; }
  h3 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; color: #71717a; margin: 24px 0 12px; font-weight: 600; }
  p { color: #a1a1aa; font-size: 15px; margin: 0 0 16px; }
  strong { color: #ededed; font-weight: 600; }
  a { color: #ededed; }
  .button { display: inline-block; background-color: #ededed; color: #09090b !important; padding: 12px 24px; border-radius: 6px; font-weight: 600; font-size: 14px; text-decoration: none; text-align: center; margin: 8px 0 16px; transition: opacity 0.2s; }
  .info-box { background-color: #18181b; border: 1px solid #27272a; border-radius: 8px; padding: 20px; margin-bottom: 24px; }
  .code-block { background-color: #09090b; border: 1px solid #27272a; border-radius: 8px; padding: 24px; text-align: center; font-size: 32px; font-weight: 700; letter-spacing: 12px; color: #ffffff; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; margin: 24px 0; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 14px; }
  th { color: #71717a; font-weight: 500; text-align: left; padding: 12px 8px; border-bottom: 1px solid #27272a; }
  td { color: #d4d4d8; padding: 12px 8px; border-bottom: 1px solid #27272a; }
  .status { display: inline-block; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; background-color: #27272a; color: #ededed; border: 1px solid #3f3f46; }
  .label-caps { font-size: 11px; font-weight: 600; text-transform: uppercase; color: #71717a; letter-spacing: 0.06em; margin: 0 0 4px 0; }
`;

function wrapTemplate(content: string, footerText?: string): string {
  const footer = footerText
    ? `<p>${footerText}</p>`
    : `<p>&copy; ${new Date().getFullYear()} thecybernav. All rights reserved.</p>
       <p>This is an automated message, please do not reply directly to this email.</p>`;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>${baseStyles}</style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <h1>thecybernav</h1>
      </div>
      <div class="content">
        ${content}
      </div>
      <div class="footer">
        ${footer}
      </div>
    </div>
  </div>
</body>
</html>
  `.trim();
}

// Order Confirmation
export function orderConfirmationEmail(data: {
  customerName: string;
  orderNumber: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  totalAmount: number;
  currency: string;
}): string {
  const itemsHtml = data.items
    .map(
      (item) => `
    <tr>
      <td>${escapeHtml(item.name)}</td>
      <td style="text-align: center;">${item.quantity}</td>
      <td style="text-align: right;">${item.price.toLocaleString()} ${data.currency}</td>
    </tr>
  `
    )
    .join("");

  return wrapTemplate(`
    <h2>Order Received</h2>
    <p>Hi ${escapeHtml(data.customerName)},</p>
    <p>We've successfully received your order. Our team will review the details and send you an update once it is confirmed.</p>

    <div class="info-box">
      <p class="label-caps">Order Number</p>
      <p style="margin:0 0 12px 0; font-family: monospace; font-size: 16px; color: #fff;">${escapeHtml(data.orderNumber)}</p>
      <p class="label-caps">Status</p>
      <p style="margin:0;"><span class="status">Pending Confirmation</span></p>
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
        ${itemsHtml}
        <tr>
          <td colspan="2" style="border-bottom: none; padding-top: 16px;"><strong>Total</strong></td>
          <td style="text-align: right; border-bottom: none; padding-top: 16px;"><strong>${data.totalAmount.toLocaleString()} ${data.currency}</strong></td>
        </tr>
      </tbody>
    </table>

    <a href="${process.env.NEXT_PUBLIC_APP_URL}/portal/orders" class="button">View Order</a>
  `);
}

// Order Status Update
export function orderStatusUpdateEmail(data: {
  customerName: string;
  orderNumber: string;
  status: string;
  statusDisplayName: string;
  statusMessage: string;
  trackingNumber?: string;
  trackingUrl?: string;
  translations: {
    heading: string;
    greeting: string;
    message: string;
    statusLabel: string;
    trackingLabel: string;
    trackShipment: string;
    viewOrder: string;
    footer: string;
  };
}): string {
  const { translations: t } = data;
  const trackingHtml = data.trackingNumber
    ? `
    <div class="info-box">
      <p class="label-caps">${t.trackingLabel}</p>
      <p style="margin:0 0 12px 0; font-family: monospace; font-size: 16px; color: #fff;">${escapeHtml(data.trackingNumber)}</p>
      ${data.trackingUrl ? `<a href="${encodeURI(data.trackingUrl)}" class="button" style="margin: 0;">${t.trackShipment}</a>` : ""}
    </div>
  `
    : "";

  return wrapTemplate(
    `
    <h2>${t.heading}</h2>
    <p>${t.greeting.replace("{name}", escapeHtml(data.customerName))}</p>
    <p>${t.message.replace("{orderNumber}", `<strong>${escapeHtml(data.orderNumber)}</strong>`)}</p>

    <div class="info-box">
      <p class="label-caps">${t.statusLabel}</p>
      <p style="margin:0 0 8px 0;"><span class="status">${data.statusDisplayName}</span></p>
      <p style="margin:0; font-size: 14px;">${data.statusMessage}</p>
    </div>

    ${trackingHtml}

    <a href="${process.env.NEXT_PUBLIC_APP_URL}/portal/orders" class="button">${t.viewOrder}</a>
  `,
    t.footer.replace("{year}", new Date().getFullYear().toString())
  );
}

// Quote Ready
export function quoteReadyEmail(data: {
  customerName: string;
  quoteNumber: string;
  totalAmount: number;
  currency: string;
  validUntil: string;
  items: Array<{ name: string; quantity: number; price: number }>;
}): string {
  const itemsHtml = data.items
    .map(
      (item) => `
    <tr>
      <td>${escapeHtml(item.name)}</td>
      <td style="text-align: center;">${item.quantity}</td>
      <td style="text-align: right;">${item.price.toLocaleString()} ${data.currency}</td>
    </tr>
  `
    )
    .join("");

  return wrapTemplate(`
    <h2>Your Quote is Ready</h2>
    <p>Hi ${escapeHtml(data.customerName)},</p>
    <p>Your 3D printing project quote has been generated and is ready for your review.</p>

    <div class="info-box">
      <table style="margin: 0; border: none;">
        <tr>
          <td style="border: none; padding: 0 0 8px 0;"><p class="label-caps">Quote Number</p><strong style="font-family: monospace;">${escapeHtml(data.quoteNumber)}</strong></td>
          <td style="border: none; padding: 0 0 8px 0; text-align: right;"><p class="label-caps">Valid Until</p><strong>${escapeHtml(data.validUntil)}</strong></td>
        </tr>
      </table>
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
        ${itemsHtml}
        <tr>
          <td colspan="2" style="border-bottom: none; padding-top: 16px;"><strong>Total</strong></td>
          <td style="text-align: right; border-bottom: none; padding-top: 16px;"><strong>${data.totalAmount.toLocaleString()} ${data.currency}</strong></td>
        </tr>
      </tbody>
    </table>

    <a href="${process.env.NEXT_PUBLIC_APP_URL}/portal/quotes" class="button">Review & Accept Quote</a>
  `);
}

// Welcome Email - Hyper-focused
export function welcomeEmail(data: { customerName: string }): string {
  return wrapTemplate(`
    <h2>Welcome to thecybernav</h2>
    <p>Hi ${escapeHtml(data.customerName)},</p>
    <p>Your account has been successfully created. You can now log in to manage your files, request quotes, and track your orders.</p>

    <a href="${process.env.NEXT_PUBLIC_APP_URL}/portal" class="button">Go to Dashboard</a>
  `);
}

// Password Reset - Hyper-focused
export function passwordResetEmail(data: {
  customerName: string;
  resetLink: string;
}): string {
  return wrapTemplate(`
    <h2>Reset Password</h2>
    <p>Hi ${escapeHtml(data.customerName)},</p>
    <p>We received a request to reset the password associated with your account. Click the button below to proceed.</p>

    <a href="${data.resetLink}" class="button">Reset Password</a>

    <p style="font-size: 13px; margin-top: 16px;">If you didn't request this, you can safely ignore this email. This link expires in 1 hour.</p>
  `);
}

// Email Verification Code - Hyper-focused
export function verificationCodeEmail(data: {
  customerName: string;
  code: string;
}): string {
  return wrapTemplate(`
    <h2>Verify your email</h2>
    <p>Hi ${escapeHtml(data.customerName)},</p>
    <p>Use the secure code below to verify your identity and complete your registration.</p>

    <div class="code-block">
      ${escapeHtml(data.code)}
    </div>

    <p style="font-size: 13px;">This code expires in 10 minutes. Do not share this code with anyone.</p>
  `);
}

// Contact Form Email
export function contactFormEmail(data: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}): string {
  return wrapTemplate(`
    <h2>New Support Inquiry</h2>

    <div class="info-box">
      <p class="label-caps">Subject</p>
      <p style="margin:0; font-size:16px; color:#fff;"><strong>${escapeHtml(data.subject)}</strong></p>
    </div>

    <h3>Sender Details</h3>
    <table style="margin-bottom: 24px;">
      <tr>
        <td style="width: 100px; color: #71717a;">Name</td>
        <td><strong>${escapeHtml(data.name)}</strong></td>
      </tr>
      <tr>
        <td style="color: #71717a;">Email</td>
        <td><a href="mailto:${encodeURI(data.email)}">${escapeHtml(data.email)}</a></td>
      </tr>
      ${
        data.phone
          ? `
      <tr>
        <td style="color: #71717a;">Phone</td>
        <td><a href="tel:${escapeHtml(data.phone)}">${escapeHtml(data.phone)}</a></td>
      </tr>
      `
          : ""
      }
    </table>

    <h3>Message</h3>
    <div class="info-box" style="white-space: pre-wrap; font-size: 14px; line-height: 1.7; color: #d4d4d8;">
      ${escapeHtml(data.message)}
    </div>
  `);
}

// Card Payment Invoice
export function cardInvoiceEmail(data: {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  orderNumber: string;
  orderDate: string;
  shippingAddress: string;
  paymentRef: string;
  items: Array<{
    name: string;
    variantLabel?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }>;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  currency: string;
}): string {
  const itemsHtml = data.items
    .map(
      (item) => `
    <tr>
      <td>
        <strong style="display:block; margin-bottom:4px; color:#fff;">${escapeHtml(item.name)}</strong>
        ${item.variantLabel ? `<span style="font-size:12px; color:#71717a;">${escapeHtml(item.variantLabel)}</span>` : ""}
      </td>
      <td style="text-align:center; vertical-align:top; padding-top:14px;">${item.quantity}</td>
      <td style="text-align:right; vertical-align:top; padding-top:14px; color:#fff; font-weight:600;">${item.totalPrice.toLocaleString()} ${data.currency}</td>
    </tr>
  `
    )
    .join("");

  return wrapTemplate(`
    <table style="margin:0 0 24px 0; border:none;">
      <tr>
        <td style="border:none; padding:0; vertical-align:top;">
          <h2 style="margin:0 0 4px 0;">Receipt</h2>
          <p style="margin:0; font-size:14px; color:#71717a;">${escapeHtml(data.orderDate)}</p>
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
              <p style="margin:0 0 4px 0; color:#fff;"><strong>${escapeHtml(data.customerName)}</strong></p>
              <p style="margin:0 0 2px 0; font-size:13px;">${escapeHtml(data.customerEmail)}</p>
              <p style="margin:0; font-size:13px;">${escapeHtml(data.customerPhone)}</p>
            </div>
          </td>
          <td style="border: none; padding: 0 0 0 16px; width: 50%; vertical-align: top;">
             <div class="info-box" style="margin: 0; height: 100%;">
              <p class="label-caps">Shipped To</p>
              <p style="margin:0; font-size:13px; line-height: 1.5;">${escapeHtml(data.shippingAddress)}</p>
            </div>
          </td>
        </tr>
      </table>
    </div>

    <div class="info-box">
      <p class="label-caps">Payment Reference (PaySky)</p>
      <p style="margin:0; font-family: monospace; font-size: 15px; color:#fff;">${escapeHtml(data.paymentRef)}</p>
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
        ${itemsHtml}
      </tbody>
    </table>

    <table style="margin-top:0; width:100%; border:none;">
      <tr>
        <td style="border:none; padding:8px 0; text-align:right; color:#a1a1aa; width:70%;">Subtotal</td>
        <td style="border:none; padding:8px 0 8px 16px; text-align:right; color:#ededed;">${data.subtotal.toLocaleString()} ${data.currency}</td>
      </tr>
      <tr>
        <td style="border:none; padding:8px 0; text-align:right; color:#a1a1aa;">Delivery</td>
        <td style="border:none; padding:8px 0 8px 16px; text-align:right; color:#ededed;">${data.deliveryFee > 0 ? `${data.deliveryFee.toLocaleString()} ${data.currency}` : "TBD"}</td>
      </tr>
      <tr>
        <td style="border-top:1px solid #27272a; padding:16px 0 0 0; text-align:right; font-weight:600; color:#fff; font-size: 16px;">Total Paid</td>
        <td style="border-top:1px solid #27272a; padding:16px 0 0 16px; text-align:right; font-weight:600; color:#fff; font-size: 16px;">${data.totalAmount.toLocaleString()} ${data.currency}</td>
      </tr>
    </table>

    <div style="text-align: center; margin-top: 32px;">
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/portal/orders" class="button">View Order Status</a>
    </div>
  `);
}

// Admin New Order Notification
export function adminNewOrderEmail(data: {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  paymentMethod: string;
  items: Array<{
    name: string;
    variantLabel?: string;
    quantity: number;
    price: number;
  }>;
  totalAmount: number;
  currency: string;
  notes?: string;
  createdAt: string;
}): string {
  const itemsHtml = data.items
    .map(
      (item) => `
    <tr>
      <td>
        <strong style="color:#fff; display:block;">${escapeHtml(item.name)}</strong>
        ${item.variantLabel ? `<span style="font-size: 12px; color: #71717a;">${escapeHtml(item.variantLabel)}</span>` : ""}
      </td>
      <td style="text-align: center; vertical-align: top; padding-top: 14px;">${item.quantity}</td>
      <td style="text-align: right; vertical-align: top; padding-top: 14px; color:#fff; font-weight:600;">${item.price.toLocaleString()} ${data.currency}</td>
    </tr>
  `
    )
    .join("");

  return wrapTemplate(`
    <h2>New Order Received</h2>

    <div class="info-box">
      <table style="margin: 0; border: none;">
        <tr>
          <td style="border: none; padding: 0 0 8px 0;"><p class="label-caps">Order Number</p><strong style="font-family: monospace; font-size: 16px;">${escapeHtml(data.orderNumber)}</strong></td>
          <td style="border: none; padding: 0 0 8px 0; text-align: right;"><p class="label-caps">Placed On</p><strong>${escapeHtml(data.createdAt)}</strong></td>
        </tr>
      </table>
    </div>

    <h3>Customer Info</h3>
    <table style="margin-bottom: 24px;">
      <tr>
        <td style="width: 100px; color: #71717a;">Name</td>
        <td><strong style="color: #fff;">${escapeHtml(data.customerName)}</strong></td>
      </tr>
      <tr>
        <td style="color: #71717a;">Contact</td>
        <td><a href="mailto:${encodeURI(data.customerEmail)}">${escapeHtml(data.customerEmail)}</a><br><a href="tel:${escapeHtml(data.customerPhone)}">${escapeHtml(data.customerPhone)}</a></td>
      </tr>
      <tr>
        <td style="color: #71717a;">Address</td>
        <td>${escapeHtml(data.shippingAddress)}</td>
      </tr>
      <tr>
        <td style="color: #71717a;">Payment</td>
        <td><span class="status">${data.paymentMethod.replace("_", " ")}</span></td>
      </tr>
    </table>

    <h3>Items</h3>
    <table>
      <thead>
        <tr>
          <th>File & Specs</th>
          <th style="text-align: center;">Qty</th>
          <th style="text-align: right;">Price</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
        <tr>
          <td colspan="2" style="border-top: 1px solid #27272a; padding-top: 16px;"><strong>Total</strong></td>
          <td style="border-top: 1px solid #27272a; padding-top: 16px; text-align: right; color:#fff; font-weight:700; font-size:16px;">${data.totalAmount.toLocaleString()} ${data.currency}</td>
        </tr>
      </tbody>
    </table>

    ${
      data.notes
        ? `
    <h3>Notes</h3>
    <div class="info-box">
      <p style="margin:0; font-size: 14px; font-style: italic;">"${escapeHtml(data.notes)}"</p>
    </div>
    `
        : ""
    }

    <a href="${process.env.NEXT_PUBLIC_APP_URL}/admin/orders" class="button">View in Admin Panel</a>
  `);
}