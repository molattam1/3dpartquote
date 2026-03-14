import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { sendBatchViaResend } from "@/lib/email/resend";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const campaigns = await prisma.emailCampaign.findMany({ orderBy: { sentAt: "desc" } });
    return NextResponse.json(campaigns);
  } catch (err) {
    console.error("[campaigns GET]", err);
    return NextResponse.json({ error: "Failed to fetch campaigns" }, { status: 500 });
  }
}

const VALID_SEGMENTS = ["all", "ordered", "students", "never_ordered", "inactive_90d"] as const;
type Segment = (typeof VALID_SEGMENTS)[number];

const sendSchema = z.object({
  subject: z.string().min(1),
  body: z.string().min(1),
  segment: z.enum(VALID_SEGMENTS),
  isHtml: z.boolean().optional().default(false),
});

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();

    // Handle preview mode — just returns recipient count without sending
    if (body.preview) {
      const segment = body.segment as string;
      const count = await getSegmentCount(segment);
      return NextResponse.json({ recipientCount: count });
    }

    const parsed = sendSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { subject, body: emailBody, segment, isHtml } = parsed.data;
    const recipients = await getSegmentEmails(segment);

    if (recipients.length === 0) {
      return NextResponse.json({ error: "No recipients in this segment" }, { status: 400 });
    }

    const emails = recipients.map((r) => ({
      to: r.email,
      subject,
      html: buildBroadcastHtml(emailBody, r.name, isHtml),
    }));

    const { sent, failed } = await sendBatchViaResend(emails);

    if (sent === 0) {
      return NextResponse.json({ error: "Failed to send any emails — check server logs" }, { status: 500 });
    }

    const campaign = await prisma.emailCampaign.create({
      data: { subject, body: emailBody, segment, recipientCount: sent },
    });

    return NextResponse.json({ ...campaign, failed }, { status: 201 });
  } catch (err) {
    console.error("[campaigns POST]", err);
    return NextResponse.json({ error: "Failed to send campaign" }, { status: 500 });
  }
}

async function getSegmentCount(segment: string): Promise<number> {
  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  switch (segment as Segment) {
    case "all":
      return prisma.user.count();
    case "students":
      return prisma.user.count({ where: { isStudent: true } });
    case "ordered": {
      const ids = await prisma.order.findMany({ distinct: ["userId"], select: { userId: true } });
      return ids.length;
    }
    case "never_ordered":
      return prisma.user.count({ where: { orders: { none: {} } } });
    case "inactive_90d":
      return prisma.user.count({
        where: {
          orders: { some: {}, none: { createdAt: { gte: ninetyDaysAgo } } },
        },
      });
    default:
      return 0;
  }
}

async function getSegmentEmails(segment: string): Promise<{ email: string; name: string | null }[]> {
  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  switch (segment as Segment) {
    case "all":
      return prisma.user.findMany({ select: { email: true, name: true } });
    case "students":
      return prisma.user.findMany({ where: { isStudent: true }, select: { email: true, name: true } });
    case "ordered": {
      const orders = await prisma.order.findMany({
        distinct: ["userId"],
        select: { user: { select: { email: true, name: true } } },
      });
      return orders.map((o) => o.user);
    }
    case "never_ordered":
      return prisma.user.findMany({
        where: { orders: { none: {} } },
        select: { email: true, name: true },
      });
    case "inactive_90d":
      return prisma.user.findMany({
        where: {
          orders: { some: {}, none: { createdAt: { gte: ninetyDaysAgo } } },
        },
        select: { email: true, name: true },
      });
    default:
      return [];
  }
}

function buildBroadcastHtml(body: string, name: string | null, isHtml: boolean): string {
  const greeting = name ? `Hi ${name},` : "Hi there,";
  const content = isHtml
    ? body
    : body
        .split("\n")
        .map((l) => `<p style="margin:0 0 12px;color:#CCCCCC;font-size:15px;line-height:1.6;">${l || "&nbsp;"}</p>`)
        .join("");

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="background:#080808;margin:0;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:580px;margin:0 auto;background:#0E0E0E;border:1px solid #1E1E1E;border-radius:6px;overflow:hidden;">
    <div style="padding:24px 32px;border-bottom:1px solid #1E1E1E;">
      <span style="color:#EFEFEF;font-size:18px;font-weight:700;">thecybernav</span>
    </div>
    <div style="padding:32px;">
      ${isHtml ? "" : `<p style="margin:0 0 16px;color:#EFEFEF;font-size:15px;">${greeting}</p>`}
      ${content}
    </div>
    <div style="padding:16px 32px;border-top:1px solid #1E1E1E;background:#080808;">
      <p style="margin:0;color:#4A4A4A;font-size:12px;">You're receiving this because you have an account at thecybernav.com.</p>
    </div>
  </div>
</body>
</html>`;
}
