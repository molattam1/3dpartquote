import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { SETTING_DEFAULTS } from "@/lib/app-settings";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const rows = await prisma.appSetting.findMany();
    const map: Record<string, string> = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    // Return with defaults for any missing keys
    return NextResponse.json({
      student_discount_percent: Number(map.student_discount_percent ?? SETTING_DEFAULTS.student_discount_percent),
      first_time_discount_percent: Number(map.first_time_discount_percent ?? SETTING_DEFAULTS.first_time_discount_percent),
      free_delivery_threshold: Number(map.free_delivery_threshold ?? SETTING_DEFAULTS.free_delivery_threshold),
      starting_price_egp: Number(map.starting_price_egp ?? SETTING_DEFAULTS.starting_price_egp),
      cod_fee: Number(map.cod_fee ?? SETTING_DEFAULTS.cod_fee),
    });
  } catch (err) {
    console.error("[settings GET]", err);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

const settingsSchema = z.object({
  student_discount_percent: z.number().min(0).max(100).optional(),
  first_time_discount_percent: z.number().min(0).max(100).optional(),
  free_delivery_threshold: z.number().min(0).optional(),
  starting_price_egp: z.number().min(0).optional(),
  cod_fee: z.number().min(0).optional(),
});

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const updates = Object.entries(parsed.data).filter(([, v]) => v !== undefined) as [string, number][];
    await Promise.all(
      updates.map(([key, value]) =>
        prisma.appSetting.upsert({
          where: { key },
          create: { key, value: String(value) },
          update: { value: String(value) },
        })
      )
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[settings POST]", err);
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
