import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { TEMPLATE_REGISTRY, TEMPLATE_KEYS } from "@/lib/email/registry";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const overrides = await prisma.emailTemplate.findMany({
      where: { key: { in: TEMPLATE_KEYS } },
      select: { key: true, enabled: true, updatedAt: true, updatedBy: true },
    });
    const overrideMap = new Map(overrides.map((o) => [o.key, o]));

    const templates = TEMPLATE_KEYS.map((key) => {
      const def = TEMPLATE_REGISTRY[key];
      const override = overrideMap.get(key);
      return {
        key: def.key,
        name: def.name,
        description: def.description,
        category: def.category,
        trigger: def.trigger,
        audience: def.audience,
        callSites: def.callSites,
        customized: !!override,
        enabled: override?.enabled ?? true,
        updatedAt: override?.updatedAt ?? null,
        updatedBy: override?.updatedBy ?? null,
      };
    });

    return NextResponse.json(templates);
  } catch (err) {
    console.error("[admin email templates GET]", err);
    return NextResponse.json({ error: "Failed to load templates" }, { status: 500 });
  }
}
