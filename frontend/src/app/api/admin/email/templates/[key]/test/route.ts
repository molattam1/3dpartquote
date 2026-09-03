import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import {
  TEMPLATE_REGISTRY,
  isTemplateKey,
  buildSampleData,
} from "@/lib/email/registry";
import { renderInline } from "@/lib/email/render";
import { sendEmailViaResend } from "@/lib/email/resend";

export const dynamic = "force-dynamic";

const testSchema = z.object({
  to: z.string().email().optional(),
  subject: z.string().optional(),
  html: z.string().optional(),
  data: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ key: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { key } = await params;
  if (!isTemplateKey(key)) {
    return NextResponse.json({ error: "Unknown template" }, { status: 404 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = testSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const to = parsed.data.to || admin.email;
    if (!to) {
      return NextResponse.json({ error: "No recipient available" }, { status: 400 });
    }

    const def = TEMPLATE_REGISTRY[key];
    const subjectTpl = parsed.data.subject ?? def.defaultSubject;
    const htmlTpl = parsed.data.html ?? def.defaultHtml;
    const data = parsed.data.data ?? buildSampleData(key);

    const rendered = renderInline(subjectTpl, htmlTpl, data);
    const result = await sendEmailViaResend({
      to,
      subject: `[TEST] ${rendered.subject}`,
      html: rendered.html,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: typeof result.error === "string" ? result.error : "Failed to send test" },
        { status: 500 },
      );
    }

    return NextResponse.json({ ok: true, to });
  } catch (err) {
    const message =
      err instanceof Error && err.message.startsWith("Mustache:") ? err.message : "Test send failed";
    console.error("[admin email template TEST]", err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
