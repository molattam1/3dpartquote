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
  body { font-family: Arial, Helvetica, sans-serif; line-height: 1.6; color: #EFEFEF; background: #080808; margin: 0; padding: 0; }
  .container { max-width: 600px; margin: 0 auto; padding: 20px; }
  .header { background: #030303; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; border: 1px solid #1E1E1E; border-bottom: none; }
  .header h1 { color: #EFEFEF; margin: 0; font-size: 22px; font-weight: 700; letter-spacing: 0.05em; }
  .content { background: #0E0E0E; padding: 30px; border: 1px solid #1E1E1E; }
  .footer { background: #030303; padding: 20px; text-align: center; font-size: 12px; color: #4A4A4A; border-radius: 0 0 8px 8px; border: 1px solid #1E1E1E; border-top: none; }
  h2 { color: #EFEFEF; font-size: 20px; margin: 0 0 16px 0; }
  h3 { color: #EFEFEF; font-size: 16px; margin: 24px 0 12px 0; }
  p { color: #909090; margin: 0 0 12px 0; }
  strong { color: #EFEFEF; }
  a { color: #EFEFEF; }
  ul, ol { color: #909090; padding-left: 20px; margin: 0 0 16px 0; line-height: 1.8; }
  li { margin-bottom: 4px; }
  .button { display: inline-block; background: #EFEFEF; color: #080808 !important; padding: 12px 28px; text-decoration: none; border-radius: 4px; font-weight: 700; font-size: 14px; letter-spacing: 0.03em; margin: 16px 0; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0; }
  th { background: #151515; font-weight: 600; color: #EFEFEF; padding: 10px 12px; text-align: left; border-bottom: 1px solid #2A2A2A; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
  td { padding: 10px 12px; text-align: left; border-bottom: 1px solid #1E1E1E; color: #909090; font-size: 14px; }
  .status { display: inline-block; padding: 3px 10px; border-radius: 3px; font-size: 13px; font-weight: 600; background: #151515; color: #EFEFEF; border: 1px solid #2A2A2A; text-transform: uppercase; letter-spacing: 0.04em; }
  .info-box { background: #151515; border: 1px solid #1E1E1E; padding: 16px; border-radius: 4px; margin-bottom: 20px; }
  .label-caps { font-size: 11px; font-weight: 700; text-transform: uppercase; color: #4A4A4A; letter-spacing: 0.06em; margin: 0 0 6px 0; }
  .divider { border: none; border-top: 1px solid #1E1E1E; margin: 24px 0; }
`;

function wrapTemplate(content: string, footerText?: string): string {
  const footer = footerText
    ? `<p style="margin:0;">${footerText}</p>`
    : `<p style="margin:0 0 6px 0;">&copy; ${new Date().getFullYear()} thecybernav. All rights reserved.</p>
      <p style="margin:0;">If you have questions, reply to this email or contact support.</p>`;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>${baseStyles}</style>
</head>
<body>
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
      <td>${item.quantity}</td>
      <td>${item.price.toLocaleString()} ${data.currency}</td>
    </tr>
  `,
    )
    .join("");

  return wrapTemplate(`
    <h2>Order Received</h2>
    <p>Hi ${escapeHtml(data.customerName)},</p>
    <p>Thank you for your order! We've received it and it's now <strong>awaiting confirmation</strong>. Our team will review your order and you'll receive an update once it's confirmed.</p>

    <div class="info-box">
      <p style="margin:0 0 4px 0;"><strong>Order Number:</strong> ${escapeHtml(data.orderNumber)}</p>
      <p style="margin:0;"><strong>Status:</strong> <span class="status">Pending Confirmation</span></p>
    </div>

    <h3>What happens next?</h3>
    <ol>
      <li>We review and confirm your order</li>
      <li>Your items are prepared and printed</li>
      <li>Quality check before shipping</li>
      <li>Shipped to your address with tracking</li>
    </ol>

    <table>
      <thead>
        <tr>
          <th>Item</th>
          <th>Qty</th>
          <th>Price</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
        <tr>
          <td colspan="2"><strong>Total</strong></td>
          <td><strong>${data.totalAmount.toLocaleString()} ${data.currency}</strong></td>
        </tr>
      </tbody>
    </table>

    <a href="${process.env.NEXT_PUBLIC_APP_URL}/portal/orders" class="button">Track Your Order</a>

    <p style="font-size: 13px; margin-top: 8px;">You can track your order status anytime from your dashboard. We'll also email you when the status changes.</p>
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
    <div class="info-box" style="margin-top:16px;">
      <p style="margin:0 0 8px 0;"><strong>${t.trackingLabel}</strong> <span style="font-family:monospace;color:#EFEFEF;">${escapeHtml(data.trackingNumber)}</span></p>
      ${data.trackingUrl ? `<a href="${encodeURI(data.trackingUrl)}" class="button" style="margin:0;">${t.trackShipment}</a>` : ""}
    </div>
  `
    : "";

  return wrapTemplate(
    `
    <h2>${t.heading}</h2>
    <p>${t.greeting.replace("{name}", escapeHtml(data.customerName))}</p>
    <p>${t.message.replace("{orderNumber}", `<strong>${escapeHtml(data.orderNumber)}</strong>`)}</p>

    <div class="info-box">
      <p style="margin:0 0 8px 0;"><strong>${t.statusLabel}</strong> <span class="status">${data.statusDisplayName}</span></p>
      <p style="margin:0;">${data.statusMessage}</p>
    </div>

    ${trackingHtml}

    <a href="${process.env.NEXT_PUBLIC_APP_URL}/portal/orders" class="button">${t.viewOrder}</a>
  `,
    t.footer.replace("{year}", new Date().getFullYear().toString()),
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
      <td>${item.quantity}</td>
      <td>${item.price.toLocaleString()} ${data.currency}</td>
    </tr>
  `,
    )
    .join("");

  return wrapTemplate(`
    <h2>Your Quote is Ready</h2>
    <p>Hi ${escapeHtml(data.customerName)},</p>
    <p>We've prepared a quote for your 3D printing project.</p>

    <div class="info-box">
      <p style="margin:0 0 4px 0;"><strong>Quote Number:</strong> ${escapeHtml(data.quoteNumber)}</p>
      <p style="margin:0;"><strong>Valid Until:</strong> ${escapeHtml(data.validUntil)}</p>
    </div>

    <table>
      <thead>
        <tr>
          <th>Item</th>
          <th>Qty</th>
          <th>Price</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
        <tr>
          <td colspan="2"><strong>Total</strong></td>
          <td><strong>${data.totalAmount.toLocaleString()} ${data.currency}</strong></td>
        </tr>
      </tbody>
    </table>

    <a href="${process.env.NEXT_PUBLIC_APP_URL}/portal/quotes" class="button">View Quote</a>

    <p style="font-size: 13px; margin-top: 8px;">This quote is valid until ${escapeHtml(data.validUntil)}. Accept it before it expires.</p>
  `);
}

// Welcome Email
export function welcomeEmail(data: { customerName: string }): string {
  return wrapTemplate(`
    <h2>Welcome to thecybernav</h2>
    <p>Hi ${escapeHtml(data.customerName)},</p>
    <p>Thank you for creating an account with us. We're excited to help bring your 3D designs to life!</p>

    <h3>What you can do:</h3>
    <ul>
      <li>Upload STL files and get instant quotes</li>
      <li>Choose from various materials and colors</li>
      <li>Track your orders in real-time</li>
      <li>Access your order history anytime</li>
    </ul>

    <a href="${process.env.NEXT_PUBLIC_APP_URL}/portal" class="button">Go to Dashboard</a>

    <p style="margin-top:8px;">If you have any questions, feel free to reach out to our support team.</p>
  `);
}

// Password Reset
export function passwordResetEmail(data: {
  customerName: string;
  resetLink: string;
}): string {
  return wrapTemplate(`
    <h2>Reset Your Password</h2>
    <p>Hi ${escapeHtml(data.customerName)},</p>
    <p>We received a request to reset your password. Click the button below to create a new password:</p>

    <a href="${data.resetLink}" class="button">Reset Password</a>

    <p style="font-size: 13px; margin-top: 8px;">This link will expire in 1 hour. If you didn't request this, you can safely ignore this email.</p>
  `);
}

// Email Verification Code
export function verificationCodeEmail(data: {
  customerName: string;
  code: string;
}): string {
  return wrapTemplate(`
    <h2>Verify Your Email</h2>
    <p>Hi ${escapeHtml(data.customerName)},</p>
    <p>Thank you for signing up! Please enter the following verification code to complete your registration:</p>

    <div style="text-align: center; margin: 32px 0;">
      <div style="display: inline-block; background: #151515; border: 1px solid #2A2A2A; padding: 20px 40px; border-radius: 4px; font-size: 32px; letter-spacing: 10px; font-weight: 700; font-family: monospace; color: #EFEFEF;">
        ${escapeHtml(data.code)}
      </div>
    </div>

    <p style="font-size: 13px;">This code will expire in 10 minutes. If you didn't create an account with thecybernav, you can safely ignore this email.</p>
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
    <h2>New Contact Form Message</h2>

    <div class="info-box">
      <p class="label-caps">Subject</p>
      <p style="margin:0;font-size:16px;"><strong>${escapeHtml(data.subject)}</strong></p>
    </div>

    <h3>Sender Details</h3>
    <table style="margin-bottom: 20px;">
      <tr>
        <td style="width: 100px; color: #EFEFEF; font-weight: 600;">Name</td>
        <td>${escapeHtml(data.name)}</td>
      </tr>
      <tr>
        <td style="color: #EFEFEF; font-weight: 600;">Email</td>
        <td><a href="mailto:${encodeURI(data.email)}">${escapeHtml(data.email)}</a></td>
      </tr>
      ${
        data.phone
          ? `
      <tr>
        <td style="color: #EFEFEF; font-weight: 600;">Phone</td>
        <td><a href="tel:${escapeHtml(data.phone)}">${escapeHtml(data.phone)}</a></td>
      </tr>
      `
          : ""
      }
    </table>

    <h3>Message</h3>
    <div style="background: #151515; border: 1px solid #1E1E1E; padding: 16px; border-radius: 4px; white-space: pre-wrap; color: #909090; font-size: 14px; line-height: 1.7;">
      ${escapeHtml(data.message)}
    </div>

    <p style="font-size: 13px; margin-top: 20px;">This message was sent via the thecybernav contact form. Reply directly to <a href="mailto:${encodeURI(data.email)}">${escapeHtml(data.email)}</a> to respond.</p>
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
    material: string;
    color: string;
    infill: number;
    layerHeight: number;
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
      <td>${escapeHtml(item.name)}</td>
      <td>${escapeHtml(item.material)} — ${escapeHtml(item.color)}</td>
      <td style="font-size:13px;">${item.infill}% / ${item.layerHeight}mm</td>
      <td style="text-align:center;">${item.quantity}</td>
      <td style="text-align:right;">${item.unitPrice.toLocaleString()} ${data.currency}</td>
      <td style="text-align:right;font-weight:600;color:#EFEFEF;">${item.totalPrice.toLocaleString()} ${data.currency}</td>
    </tr>
  `,
    )
    .join("");

  return wrapTemplate(`
    <!-- Invoice header — table-based for email compatibility -->
    <table style="margin:0 0 24px 0;border:none;">
      <tr>
        <td style="border:none;padding:0;vertical-align:top;">
          <h2 style="margin:0 0 4px 0;">Invoice / Receipt</h2>
          <p style="margin:0 0 2px 0;font-size:14px;">Order #${escapeHtml(data.orderNumber)}</p>
          <p style="margin:0;font-size:14px;">${escapeHtml(data.orderDate)}</p>
        </td>
        <td style="border:none;padding:0;vertical-align:top;text-align:right;">
          <span style="display:inline-block;background:#EFEFEF;color:#080808;border:none;padding:8px 16px;border-radius:3px;font-weight:700;font-size:13px;letter-spacing:0.05em;">&#10003; PAID</span>
        </td>
      </tr>
    </table>

    <!-- Bill To / Ship To — table-based -->
    <table style="margin:0 0 24px 0;border:none;">
      <tr>
        <td style="border:none;padding:0 12px 0 0;vertical-align:top;width:50%;">
          <div class="info-box">
            <p class="label-caps">Bill To</p>
            <p style="margin:0 0 4px 0;font-size:14px;"><strong>${escapeHtml(data.customerName)}</strong></p>
            <p style="margin:0 0 2px 0;font-size:13px;">${escapeHtml(data.customerEmail)}</p>
            <p style="margin:0;font-size:13px;">${escapeHtml(data.customerPhone)}</p>
          </div>
        </td>
        <td style="border:none;padding:0 0 0 12px;vertical-align:top;width:50%;">
          <div class="info-box">
            <p class="label-caps">Ship To</p>
            <p style="margin:0;font-size:13px;">${escapeHtml(data.shippingAddress)}</p>
          </div>
        </td>
      </tr>
    </table>

    <!-- Payment details -->
    <div class="info-box" style="border-color:#2A2A2A;margin-bottom:24px;">
      <p class="label-caps" style="margin-bottom:6px;">Payment Confirmed — Card Payment (PaySky)</p>
      <p style="margin:0;font-size:13px;">Transaction Reference: <strong style="font-family:monospace;color:#EFEFEF;">${escapeHtml(data.paymentRef)}</strong></p>
    </div>

    <!-- Items table -->
    <table>
      <thead>
        <tr>
          <th>File</th>
          <th>Material / Color</th>
          <th>Settings</th>
          <th style="text-align:center;">Qty</th>
          <th style="text-align:right;">Unit Price</th>
          <th style="text-align:right;">Total</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
      </tbody>
    </table>

    <!-- Totals -->
    <table style="margin-top:0;width:280px;margin-left:auto;border:none;">
      <tr>
        <td style="border:none;padding:8px 12px;">Subtotal</td>
        <td style="border:none;padding:8px 12px;text-align:right;color:#EFEFEF;">${data.subtotal.toLocaleString()} ${data.currency}</td>
      </tr>
      <tr>
        <td style="border:none;padding:8px 12px;">Delivery</td>
        <td style="border:none;padding:8px 12px;text-align:right;color:#EFEFEF;">${data.deliveryFee > 0 ? `${data.deliveryFee.toLocaleString()} ${data.currency}` : "Coordinated directly"}</td>
      </tr>
      <tr>
        <td style="border-top:1px solid #2A2A2A;padding:12px;font-weight:700;font-size:15px;color:#EFEFEF;">Total Paid</td>
        <td style="border-top:1px solid #2A2A2A;padding:12px;text-align:right;font-weight:700;font-size:15px;color:#EFEFEF;">${data.totalAmount.toLocaleString()} ${data.currency}</td>
      </tr>
    </table>

    <a href="${process.env.NEXT_PUBLIC_APP_URL}/portal/orders" class="button">View Order Status</a>

    <p style="font-size:13px;margin-top:8px;">
      Your payment has been confirmed. Our team will review and begin production shortly.
      You'll receive a status update by email at each stage.
      Keep this email as your payment receipt.
    </p>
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
    material: string;
    color: string;
    quantity: number;
    price: number;
    infill?: number;
    layerHeight?: number;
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
      <td>${escapeHtml(item.name)}</td>
      <td>${escapeHtml(item.material)} / ${escapeHtml(item.color)}</td>
      <td>${item.infill ?? 20}% / ${item.layerHeight ?? 0.2}mm</td>
      <td>${item.quantity}</td>
      <td style="color:#EFEFEF;font-weight:600;">${item.price.toLocaleString()} ${data.currency}</td>
    </tr>
  `,
    )
    .join("");

  return wrapTemplate(`
    <h2>New Order Received</h2>

    <div class="info-box">
      <p style="margin:0 0 4px 0;font-size:16px;"><strong>Order ${escapeHtml(data.orderNumber)}</strong></p>
      <p style="margin:0;font-size:13px;">Placed on ${escapeHtml(data.createdAt)}</p>
    </div>

    <h3>Customer Details</h3>
    <table style="margin-bottom: 20px;">
      <tr>
        <td style="width: 100px; color: #EFEFEF; font-weight: 600;">Name</td>
        <td>${escapeHtml(data.customerName)}</td>
      </tr>
      <tr>
        <td style="color: #EFEFEF; font-weight: 600;">Email</td>
        <td><a href="mailto:${encodeURI(data.customerEmail)}">${escapeHtml(data.customerEmail)}</a></td>
      </tr>
      <tr>
        <td style="color: #EFEFEF; font-weight: 600;">Phone</td>
        <td><a href="tel:${escapeHtml(data.customerPhone)}">${escapeHtml(data.customerPhone)}</a></td>
      </tr>
      <tr>
        <td style="color: #EFEFEF; font-weight: 600;">Address</td>
        <td>${escapeHtml(data.shippingAddress)}</td>
      </tr>
      <tr>
        <td style="color: #EFEFEF; font-weight: 600;">Payment</td>
        <td><span class="status">${data.paymentMethod.replace("_", " ")}</span></td>
      </tr>
    </table>

    <h3>Order Items</h3>
    <table>
      <thead>
        <tr>
          <th>File</th>
          <th>Material / Color</th>
          <th>Infill / Layer</th>
          <th>Qty</th>
          <th>Price</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
        <tr style="background:#151515;">
          <td colspan="4" style="color:#EFEFEF;font-weight:600;">Total</td>
          <td style="color:#EFEFEF;font-weight:700;font-size:15px;">${data.totalAmount.toLocaleString()} ${data.currency}</td>
        </tr>
      </tbody>
    </table>

    ${
      data.notes
        ? `
    <h3>Customer Notes</h3>
    <div class="info-box">
      <p style="margin:0;">${escapeHtml(data.notes)}</p>
    </div>
    `
        : ""
    }

    <a href="${process.env.NEXT_PUBLIC_APP_URL}/admin/orders" class="button">View in Admin Panel</a>
  `);
}
