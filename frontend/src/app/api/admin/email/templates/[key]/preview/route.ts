import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { TEMPLATE_REGISTRY, isTemplateKey, buildSampleData } from "@/lib/email/registry";
import { renderInline } from "@/lib/email/render";

export const dynamic = "force-dynamic";

const previewSchema = z.object({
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
    const parsed = previewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const def = TEMPLATE_REGISTRY[key];
    const subjectTpl = parsed.data.subject ?? def.defaultSubject;
    const htmlTpl = parsed.data.html ?? def.defaultHtml;
    const data = parsed.data.data ?? buildSampleData(key);

    const rendered = renderInline(subjectTpl, htmlTpl, data);
    return NextResponse.json(rendered);
  } catch (err) {
    const message =
      err instanceof Error && err.message.startsWith("Mustache:") ? err.message : "Render failed";
    console.error("[admin email template PREVIEW]", err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
