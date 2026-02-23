import { sendEmailViaResend } from "./resend";
import {
  orderConfirmationEmail,
  orderStatusUpdateEmail,
  quoteReadyEmail,
  welcomeEmail,
  passwordResetEmail,
  adminNewOrderEmail,
  contactFormEmail,
  cardInvoiceEmail,
} from "./templates";
import { getEmailTranslations } from "@i18n/get-dictionary";
import type { OrderStatus } from "@prisma/client";

// Re-export for direct access
export { sendEmailViaResend } from "./resend";
export * from "./templates";

// Convenience functions that combine templates with sending via Resend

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
  return sendEmailViaResend({
    to,
    subject: `Order Received - ${data.orderNumber} | Awaiting Confirmation`,
    html: orderConfirmationEmail(data),
  });
}

export async function sendOrderStatusUpdate(
  to: string,
  data: {
    customerName: string;
    orderNumber: string;
    status: OrderStatus;
    trackingNumber?: string;
    trackingUrl?: string;
    locale?: string;
  }
) {
  const locale = data.locale || "en";
  const t = getEmailTranslations(locale);

  const statusMessage = t.statuses[data.status];
  const statusDisplayName = t.statusNames[data.status];
  const subject = t.subject.replace("{orderNumber}", data.orderNumber);

  return sendEmailViaResend({
    to,
    subject,
    html: orderStatusUpdateEmail({
      customerName: data.customerName,
      orderNumber: data.orderNumber,
      status: data.status,
      statusDisplayName,
      statusMessage,
      trackingNumber: data.trackingNumber,
      trackingUrl: data.trackingUrl,
      translations: {
        heading: t.heading,
        greeting: t.greeting,
        message: t.message,
        statusLabel: t.statusLabel,
        trackingLabel: t.trackingLabel,
        trackShipment: t.trackShipment,
        viewOrder: t.viewOrder,
        footer: t.footer,
      },
    }),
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
  return sendEmailViaResend({
    to,
    subject: `Your Quote is Ready - ${data.quoteNumber}`,
    html: quoteReadyEmail(data),
  });
}

export async function sendWelcomeEmail(
  to: string,
  data: { customerName: string }
) {
  return sendEmailViaResend({
    to,
    subject: "Welcome to TheCyberNav!",
    html: welcomeEmail(data),
  });
}

export async function sendPasswordReset(
  to: string,
  data: { customerName: string; resetLink: string }
) {
  return sendEmailViaResend({
    to,
    subject: "Reset Your Password - TheCyberNav",
    html: passwordResetEmail(data),
  });
}

export async function sendContactForm(data: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}) {
  const adminEmail = process.env.ADMIN_EMAIL;

  if (!adminEmail) {
    console.warn("ADMIN_EMAIL not configured, skipping contact form email");
    return { success: false, error: "Admin email not configured" };
  }

  return sendEmailViaResend({
    to: adminEmail,
    subject: `New Contact Message - ${data.subject}`,
    html: contactFormEmail(data),
  });
}

export async function sendCardInvoice(
  to: string,
  data: {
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
  }
) {
  return sendEmailViaResend({
    to,
    subject: `Payment Confirmed & Invoice — ${data.orderNumber}`,
    html: cardInvoiceEmail(data),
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

  return sendEmailViaResend({
    to: adminEmail,
    subject: `New Order Received - ${data.orderNumber} (${data.totalAmount.toLocaleString()} ${data.currency})`,
    html: adminNewOrderEmail(data),
  });
}
