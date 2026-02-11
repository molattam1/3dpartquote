// Email templates for TheCyberNav

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const baseStyles = `
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
  .container { max-width: 600px; margin: 0 auto; padding: 20px; }
  .header { background: #18181b; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
  .header h1 { color: #fff; margin: 0; font-size: 24px; }
  .content { background: #fff; padding: 30px; border: 1px solid #e4e4e7; }
  .footer { background: #f4f4f5; padding: 20px; text-align: center; font-size: 12px; color: #71717a; border-radius: 0 0 8px 8px; }
  .button { display: inline-block; background: #3b82f6; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
  .status { display: inline-block; padding: 4px 12px; border-radius: 4px; font-size: 14px; font-weight: 500; }
  .status-pending { background: #fef3c7; color: #92400e; }
  .status-processing { background: #dbeafe; color: #1e40af; }
  .status-shipped { background: #d1fae5; color: #065f46; }
  .status-delivered { background: #dcfce7; color: #166534; }
  table { width: 100%; border-collapse: collapse; margin: 20px 0; }
  th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e4e4e7; }
  th { background: #f4f4f5; font-weight: 600; }
`;

function wrapTemplate(content: string, footerText?: string): string {
  const footer = footerText
    ? `<p>${footerText}</p>`
    : `<p>&copy; ${new Date().getFullYear()} TheCyberNav. All rights reserved.</p>
      <p>If you have questions, reply to this email or contact support.</p>`;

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
      <h1>TheCyberNav</h1>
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
  `
    )
    .join("");

  return wrapTemplate(`
    <h2>Order Received!</h2>
    <p>Hi ${escapeHtml(data.customerName)},</p>
    <p>Thank you for your order! We've received it and it's now <strong>awaiting confirmation</strong>. Our team will review your order and you'll receive an update once it's confirmed.</p>

    <p><strong>Order Number:</strong> ${data.orderNumber}</p>
    <p><strong>Status:</strong> <span class="status status-pending">Pending Confirmation</span></p>

    <h3>What happens next?</h3>
    <ol style="color: #555; line-height: 1.8;">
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

    <p style="font-size: 14px; color: #71717a; margin-top: 20px;">You can track your order status anytime from your dashboard. We'll also email you when the status changes.</p>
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
  const statusClass = `status-${data.status.toLowerCase()}`;
  const trackingHtml = data.trackingNumber
    ? `
    <p><strong>${t.trackingLabel}</strong> ${escapeHtml(data.trackingNumber)}</p>
    ${data.trackingUrl ? `<a href="${encodeURI(data.trackingUrl)}" class="button">${t.trackShipment}</a>` : ""}
  `
    : "";

  return wrapTemplate(`
    <h2>${t.heading}</h2>
    <p>${t.greeting.replace("{name}", escapeHtml(data.customerName))}</p>
    <p>${t.message.replace("{orderNumber}", `<strong>${escapeHtml(data.orderNumber)}</strong>`)}</p>

    <p>
      <strong>${t.statusLabel}</strong>
      <span class="status ${statusClass}">${data.statusDisplayName}</span>
    </p>

    <p>${data.statusMessage}</p>

    ${trackingHtml}

    <a href="${process.env.NEXT_PUBLIC_APP_URL}/portal/orders" class="button">${t.viewOrder}</a>
  `, t.footer.replace("{year}", new Date().getFullYear().toString()));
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
  `
    )
    .join("");

  return wrapTemplate(`
    <h2>Your Quote is Ready!</h2>
    <p>Hi ${escapeHtml(data.customerName)},</p>
    <p>We've prepared a quote for your 3D printing project.</p>

    <p><strong>Quote Number:</strong> ${data.quoteNumber}</p>
    <p><strong>Valid Until:</strong> ${data.validUntil}</p>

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

    <p style="font-size: 14px; color: #71717a;">This quote is valid until ${data.validUntil}. Accept it before it expires!</p>
  `);
}

// Welcome Email
export function welcomeEmail(data: { customerName: string }): string {
  return wrapTemplate(`
    <h2>Welcome to TheCyberNav!</h2>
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

    <p>If you have any questions, feel free to reach out to our support team.</p>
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

    <p style="font-size: 14px; color: #71717a;">This link will expire in 1 hour. If you didn't request this, you can safely ignore this email.</p>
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

    <div style="text-align: center; margin: 30px 0;">
      <div style="display: inline-block; background: #f4f4f5; padding: 20px 40px; border-radius: 8px; font-size: 32px; letter-spacing: 8px; font-weight: bold; font-family: monospace;">
        ${data.code}
      </div>
    </div>

    <p style="font-size: 14px; color: #71717a;">This code will expire in 10 minutes. If you didn't create an account with TheCyberNav, you can safely ignore this email.</p>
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
    <h2 style="color: #3b82f6;">New Contact Form Message</h2>

    <div style="background: #eff6ff; border: 1px solid #bfdbfe; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
      <p style="margin: 0; font-size: 18px;"><strong>Subject:</strong> ${escapeHtml(data.subject)}</p>
    </div>

    <h3>Sender Details</h3>
    <table style="margin-bottom: 20px;">
      <tr>
        <td style="width: 120px; font-weight: 600;">Name:</td>
        <td>${escapeHtml(data.name)}</td>
      </tr>
      <tr>
        <td style="font-weight: 600;">Email:</td>
        <td><a href="mailto:${encodeURI(data.email)}">${escapeHtml(data.email)}</a></td>
      </tr>
      ${data.phone ? `
      <tr>
        <td style="font-weight: 600;">Phone:</td>
        <td><a href="tel:${escapeHtml(data.phone)}">${escapeHtml(data.phone)}</a></td>
      </tr>
      ` : ""}
    </table>

    <h3>Message</h3>
    <div style="background: #f4f4f5; border: 1px solid #e4e4e7; padding: 15px; border-radius: 8px; white-space: pre-wrap;">
      ${escapeHtml(data.message)}
    </div>

    <p style="font-size: 14px; color: #71717a; margin-top: 20px;">This message was sent via the TheCyberNav contact form. Reply directly to <a href="mailto:${encodeURI(data.email)}">${escapeHtml(data.email)}</a> to respond.</p>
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
      <td>${item.price.toLocaleString()} ${data.currency}</td>
    </tr>
  `
    )
    .join("");

  return wrapTemplate(`
    <h2 style="color: #16a34a;">New Order Received!</h2>

    <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
      <p style="margin: 0; font-size: 18px;"><strong>Order Number:</strong> ${escapeHtml(data.orderNumber)}</p>
      <p style="margin: 5px 0 0 0; color: #71717a;">Placed on ${escapeHtml(data.createdAt)}</p>
    </div>

    <h3>Customer Details</h3>
    <table style="margin-bottom: 20px;">
      <tr>
        <td style="width: 120px; font-weight: 600;">Name:</td>
        <td>${escapeHtml(data.customerName)}</td>
      </tr>
      <tr>
        <td style="font-weight: 600;">Email:</td>
        <td><a href="mailto:${encodeURI(data.customerEmail)}">${escapeHtml(data.customerEmail)}</a></td>
      </tr>
      <tr>
        <td style="font-weight: 600;">Phone:</td>
        <td><a href="tel:${escapeHtml(data.customerPhone)}">${escapeHtml(data.customerPhone)}</a></td>
      </tr>
      <tr>
        <td style="font-weight: 600;">Address:</td>
        <td>${escapeHtml(data.shippingAddress)}</td>
      </tr>
      <tr>
        <td style="font-weight: 600;">Payment:</td>
        <td><span class="status status-pending">${data.paymentMethod.replace("_", " ")}</span></td>
      </tr>
    </table>

    <h3>Order Items</h3>
    <table>
      <thead>
        <tr>
          <th>File</th>
          <th>Material/Color</th>
          <th>Infill/Layer</th>
          <th>Qty</th>
          <th>Price</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
        <tr style="background: #f4f4f5;">
          <td colspan="4"><strong>Total</strong></td>
          <td><strong style="color: #16a34a;">${data.totalAmount.toLocaleString()} ${data.currency}</strong></td>
        </tr>
      </tbody>
    </table>

    ${data.notes ? `
    <h3>Customer Notes</h3>
    <div style="background: #fef3c7; border: 1px solid #fcd34d; padding: 15px; border-radius: 8px;">
      <p style="margin: 0;">${escapeHtml(data.notes)}</p>
    </div>
    ` : ""}

    <a href="${process.env.NEXT_PUBLIC_APP_URL}/admin/orders" class="button" style="background: #16a34a;">View in Admin Panel</a>
  `);
}
