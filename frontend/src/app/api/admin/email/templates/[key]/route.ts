import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { TEMPLATE_REGISTRY, isTemplateKey } from "@/lib/email/registry";

export const dynamic = "force-dynamic";

const upsertSchema = z.object({
  subject: z.string().min(1, "Subject is required").max(500),
  html: z.string().min(1, "HTML body is required"),
  enabled: z.boolean().optional().default(true),
});

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ key: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { key } = await params;
  if (!isTemplateKey(key)) {
    return NextResponse.json({ error: "Unknown template" }, { status: 404 });
  }

  try {
    const def = TEMPLATE_REGISTRY[key];
    const override = await prisma.emailTemplate.findUnique({ where: { key } });

    return NextResponse.json({
      key: def.key,
      name: def.name,
      description: def.description,
      category: def.category,
      trigger: def.trigger,
      audience: def.audience,
      callSites: def.callSites,
      i18nNote: def.i18nNote ?? null,
      variables: def.variables,
      defaults: { subject: def.defaultSubject, html: def.defaultHtml },
      current: override
        ? { subject: override.subject, html: override.html, enabled: override.enabled }
        : { subject: def.defaultSubject, html: def.defaultHtml, enabled: true },
      customized: !!override,
      updatedAt: override?.updatedAt ?? null,
      updatedBy: override?.updatedBy ?? null,
    });
  } catch (err) {
    console.error("[admin email template GET]", err);
    return NextResponse.json({ error: "Failed to load template" }, { status: 500 });
  }
}

export async function PUT(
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
    const body = await request.json();
    const parsed = upsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const saved = await prisma.emailTemplate.upsert({
      where: { key },
      create: { key, ...parsed.data, updatedBy: admin.userId },
      update: { ...parsed.data, updatedBy: admin.userId },
    });

    return NextResponse.json({
      key: saved.key,
      subject: saved.subject,
      html: saved.html,
      enabled: saved.enabled,
      updatedAt: saved.updatedAt,
      updatedBy: saved.updatedBy,
    });
  } catch (err) {
    console.error("[admin email template PUT]", err);
    return NextResponse.json({ error: "Failed to save template" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ key: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { key } = await params;
  if (!isTemplateKey(key)) {
    return NextResponse.json({ error: "Unknown template" }, { status: 404 });
  }

  try {
    await prisma.emailTemplate.delete({ where: { key } }).catch((err: unknown) => {
      const code = (err as { code?: string }).code;
      if (code !== "P2025") throw err; // P2025 = record not found, OK
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[admin email template DELETE]", err);
    return NextResponse.json({ error: "Failed to reset template" }, { status: 500 });
  }
}
