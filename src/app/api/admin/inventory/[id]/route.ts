import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const updateSchema = z.object({
  material: z.string().min(1).optional(),
  color: z.string().min(1).optional(),
  brand: z.string().nullish(),
  totalWeightG: z.number().int().positive().optional(),
  remainingWeightG: z.number().int().min(0).optional(),
  lowStockThresholdG: z.number().int().min(0).optional(),
  costPerKg: z.number().positive().nullish(),
  notes: z.string().nullish(),
  isActive: z.boolean().optional(),
});

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const spool = await prisma.filamentSpool.update({ where: { id }, data: parsed.data });
    return NextResponse.json(spool);
  } catch (err) {
    console.error("[inventory PATCH]", err);
    return NextResponse.json({ error: "Failed to update spool" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    await prisma.filamentSpool.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[inventory DELETE]", err);
    return NextResponse.json({ error: "Failed to delete spool" }, { status: 500 });
  }
}
