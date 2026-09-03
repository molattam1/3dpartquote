import { sendEmailViaResend } from "./resend";
import { renderTemplate } from "./render";
import type { RequestInsights } from "@/lib/request-insights";
import { getEmailTranslations } from "@i18n/get-dictionary";
import type { OrderStatus } from "@prisma/enums";

export { sendEmailViaResend } from "./resend";
export { renderTemplate, renderInline } from "./render";
export { TEMPLATE_REGISTRY, TEMPLATE_KEYS, isTemplateKey, buildSampleData } from "./registry";
export type { TemplateKey, TemplateDefinition, TemplateVariable, TemplateCategory } from "./registry";

const fmt = (n: number) => n.toLocaleString();

export async function sendOrderConfirmation(
  to: string,
  data: {
    customerName: string;
    orderNumber: string;
    items: Array<{ name: string; quantity: number; price: number }>;
    totalAmount: number;
    currency: string;
  },
) {
  const { subject, html } = await renderTemplate("orderConfirmation", {
    customerName: data.customerName,
    orderNumber: data.orderNumber,
    items: data.items.map((i) => ({ name: i.name, quantity: i.quantity, price: fmt(i.price) })),
    totalAmount: fmt(data.totalAmount),
    currency: data.currency,
  });
  return sendEmailViaResend({ to, subject, html });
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
  },
) {
  const locale = data.locale || "en";
  const t = getEmailTranslations(locale);
  const statusMessage = t.statuses[data.status];
  const statusDisplayName = t.statusNames[data.status];

  const { subject, html } = await renderTemplate("orderStatusUpdate", {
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
      footer: t.footer.replace("{year}", new Date().getFullYear().toString()),
    },
  });

  return sendEmailViaResend({
    to,
    subject: subject.includes("{orderNumber}")
      ? subject.replace("{orderNumber}", data.orderNumber)
      : subject,
    html,
  });
}

export async function sendWelcomeEmail(to: string, data: { customerName: string }) {
  const { subject, html } = await renderTemplate("welcome", { customerName: data.customerName });
  return sendEmailViaResend({ to, subject, html });
}

export async function sendPasswordReset(
  to: string,
  data: { customerName: string; resetLink: string },
) {
  const { subject, html } = await renderTemplate("passwordReset", data);
  return sendEmailViaResend({ to, subject, html });
}

export async function sendVerificationEmail(
  to: string,
  data: { customerName: string; code: string },
) {
  const { subject, html } = await renderTemplate("verificationCode", data);
  return sendEmailViaResend({ to, subject, html });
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

  const { subject, html } = await renderTemplate("contactForm", data);
  return sendEmailViaResend({ to: adminEmail, subject, html });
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
      variantLabel?: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    }>;
    subtotal: number;
    deliveryFee: number;
    totalAmount: number;
    currency: string;
  },
) {
  const deliveryFeeDisplay =
    data.deliveryFee > 0 ? `${fmt(data.deliveryFee)} ${data.currency}` : "TBD";

  const { subject, html } = await renderTemplate("cardInvoice", {
    customerName: data.customerName,
    customerEmail: data.customerEmail,
    customerPhone: data.customerPhone,
    orderNumber: data.orderNumber,
    orderDate: data.orderDate,
    shippingAddress: data.shippingAddress,
    paymentRef: data.paymentRef,
    items: data.items.map((i) => ({
      name: i.name,
      variantLabel: i.variantLabel ?? "",
      quantity: i.quantity,
      unitPrice: fmt(i.unitPrice),
      totalPrice: fmt(i.totalPrice),
    })),
    subtotal: fmt(data.subtotal),
    deliveryFeeDisplay,
    totalAmount: fmt(data.totalAmount),
    currency: data.currency,
  });

  return sendEmailViaResend({ to, subject, html });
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
    variantLabel?: string;
    quantity: number;
    price: number;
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

  const { subject, html } = await renderTemplate("adminNewOrder", {
    orderNumber: data.orderNumber,
    customerName: data.customerName,
    customerEmail: data.customerEmail,
    customerPhone: data.customerPhone,
    shippingAddress: data.shippingAddress,
    paymentMethodDisplay: data.paymentMethod.replace(/_/g, " "),
    items: data.items.map((i) => ({
      name: i.name,
      variantLabel: i.variantLabel ?? "",
      quantity: i.quantity,
      price: fmt(i.price),
    })),
    totalAmount: fmt(data.totalAmount),
    currency: data.currency,
    notes: data.notes ?? "",
    createdAt: data.createdAt,
  });

  return sendEmailViaResend({ to: adminEmail, subject, html });
}

export async function sendAdminNewUserNotification(data: {
  userId: string;
  customerName: string;
  customerEmail: string;
  signupMethod: string;
  emailVerified: boolean;
  createdAt: Date;
  totalUsers: number;
  image?: string | null;
  insights?: RequestInsights;
}) {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    console.warn("ADMIN_EMAIL not configured, skipping new-user admin notification");
    return { success: false, error: "Admin email not configured" };
  }

  const formattedDate = data.createdAt.toLocaleString("en-US", {
    dateStyle: "full",
    timeStyle: "long",
    timeZone: "UTC",
  });

  const insights = data.insights ?? {};
  const locationParts = [insights.city, insights.region, insights.country].filter(Boolean);
  const locationStr = locationParts.length > 0 ? locationParts.join(", ") : "Unknown";

  const deviceParts = [insights.browser, insights.os, insights.device].filter(Boolean);
  const deviceStr = deviceParts.length > 0 ? deviceParts.join(" · ") : "Unknown";

  const { subject, html } = await renderTemplate("adminNewUser", {
    userId: data.userId,
    customerName: data.customerName,
    customerEmail: data.customerEmail,
    signupMethod: data.signupMethod,
    emailVerified: data.emailVerified,
    createdAt: formattedDate,
    totalUsers: fmt(data.totalUsers),
    image: data.image ?? "",
    ipAddress: insights.ipAddress ?? "",
    locationStr,
    deviceStr,
    acceptLanguage: insights.acceptLanguage ?? "",
    referer: insights.referer ?? "",
    userAgent: insights.userAgent ?? "",
  });

  return sendEmailViaResend({ to: adminEmail, subject, html });
}
