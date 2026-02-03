// Email templates for PrintQuote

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

function wrapTemplate(content: string): string {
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
      <h1>PrintQuote</h1>
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} PrintQuote. All rights reserved.</p>
      <p>If you have questions, reply to this email or contact support.</p>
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
      <td>${item.name}</td>
      <td>${item.quantity}</td>
      <td>${item.price.toLocaleString()} ${data.currency}</td>
    </tr>
  `
    )
    .join("");

  return wrapTemplate(`
    <h2>Order Confirmed!</h2>
    <p>Hi ${data.customerName},</p>
    <p>Thank you for your order. We've received it and will begin processing shortly.</p>

    <p><strong>Order Number:</strong> ${data.orderNumber}</p>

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

    <a href="${process.env.NEXT_PUBLIC_APP_URL}/portal/orders" class="button">View Order</a>
  `);
}

// Order Status Update
export function orderStatusUpdateEmail(data: {
  customerName: string;
  orderNumber: string;
  status: string;
  statusMessage: string;
  trackingNumber?: string;
  trackingUrl?: string;
}): string {
  const statusClass = `status-${data.status.toLowerCase()}`;
  const trackingHtml = data.trackingNumber
    ? `
    <p><strong>Tracking Number:</strong> ${data.trackingNumber}</p>
    ${data.trackingUrl ? `<a href="${data.trackingUrl}" class="button">Track Shipment</a>` : ""}
  `
    : "";

  return wrapTemplate(`
    <h2>Order Update</h2>
    <p>Hi ${data.customerName},</p>
    <p>Your order <strong>${data.orderNumber}</strong> has been updated.</p>

    <p>
      <strong>Status:</strong>
      <span class="status ${statusClass}">${data.status}</span>
    </p>

    <p>${data.statusMessage}</p>

    ${trackingHtml}

    <a href="${process.env.NEXT_PUBLIC_APP_URL}/portal/orders" class="button">View Order Details</a>
  `);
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
      <td>${item.name}</td>
      <td>${item.quantity}</td>
      <td>${item.price.toLocaleString()} ${data.currency}</td>
    </tr>
  `
    )
    .join("");

  return wrapTemplate(`
    <h2>Your Quote is Ready!</h2>
    <p>Hi ${data.customerName},</p>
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
    <h2>Welcome to PrintQuote!</h2>
    <p>Hi ${data.customerName},</p>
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
    <p>Hi ${data.customerName},</p>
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
    <p>Hi ${data.customerName},</p>
    <p>Thank you for signing up! Please enter the following verification code to complete your registration:</p>

    <div style="text-align: center; margin: 30px 0;">
      <div style="display: inline-block; background: #f4f4f5; padding: 20px 40px; border-radius: 8px; font-size: 32px; letter-spacing: 8px; font-weight: bold; font-family: monospace;">
        ${data.code}
      </div>
    </div>

    <p style="font-size: 14px; color: #71717a;">This code will expire in 10 minutes. If you didn't create an account with PrintQuote, you can safely ignore this email.</p>
  `);
}
