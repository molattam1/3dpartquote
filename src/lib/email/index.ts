import { sendEmail } from "./sendgrid";
import {
  orderConfirmationEmail,
  orderStatusUpdateEmail,
  quoteReadyEmail,
  welcomeEmail,
  passwordResetEmail,
  adminNewOrderEmail,
} from "./templates";

// Re-export for direct access
export { sendEmail } from "./sendgrid";
export * from "./templates";

// Convenience functions that combine templates with sending

export async function sendOrderConfirmation(
  to: string,
  data: {
    customerName: string;
    orderNumber: string;
    items: Array<{ name: string; quantity: number; price: number }>;
    totalAmount: number;
    currency: string;
  }
) {
  return sendEmail({
    to,
    subject: `Order Confirmed - ${data.orderNumber}`,
    html: orderConfirmationEmail(data),
  });
}

export async function sendOrderStatusUpdate(
  to: string,
  data: {
    customerName: string;
    orderNumber: string;
    status: string;
    statusMessage: string;
    trackingNumber?: string;
    trackingUrl?: string;
  }
) {
  return sendEmail({
    to,
    subject: `Order Update - ${data.orderNumber} is now ${data.status}`,
    html: orderStatusUpdateEmail(data),
  });
}

export async function sendQuoteReady(
  to: string,
  data: {
    customerName: string;
    quoteNumber: string;
    totalAmount: number;
    currency: string;
    validUntil: string;
    items: Array<{ name: string; quantity: number; price: number }>;
  }
) {
  return sendEmail({
    to,
    subject: `Your Quote is Ready - ${data.quoteNumber}`,
    html: quoteReadyEmail(data),
  });
}

export async function sendWelcomeEmail(
  to: string,
  data: { customerName: string }
) {
  return sendEmail({
    to,
    subject: "Welcome to PrintQuote!",
    html: welcomeEmail(data),
  });
}

export async function sendPasswordReset(
  to: string,
  data: { customerName: string; resetLink: string }
) {
  return sendEmail({
    to,
    subject: "Reset Your Password - PrintQuote",
    html: passwordResetEmail(data),
  });
}

export async function sendAdminOrderNotification(data: {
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
}) {
  const adminEmail = process.env.ADMIN_EMAIL;

  if (!adminEmail) {
    console.warn("ADMIN_EMAIL not configured, skipping admin notification");
    return { success: false, error: "Admin email not configured" };
  }

  return sendEmail({
    to: adminEmail,
    subject: `New Order Received - ${data.orderNumber} (${data.totalAmount.toLocaleString()} ${data.currency})`,
    html: adminNewOrderEmail(data),
  });
}
