import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  material: z.string().min(1),
  color: z.string().min(1),
  brand: z.string().nullish(),
  totalWeightG: z.number().int().positive(),
  remainingWeightG: z.number().int().min(0),
  lowStockThresholdG: z.number().int().min(0).default(150),
  costPerKg: z.number().positive().nullish(),
  notes: z.string().nullish(),
});

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const spools = await prisma.filamentSpool.findMany({
      orderBy: [{ isActive: "desc" }, { material: "asc" }, { color: "asc" }],
    });
    return NextResponse.json(spools);
  } catch (err) {
    console.error("[inventory GET]", err);
    return NextResponse.json({ error: "Failed to fetch spools" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const spool = await prisma.filamentSpool.create({ data: parsed.data });
    return NextResponse.json(spool, { status: 201 });
  } catch (err) {
    console.error("[inventory POST]", err);
    return NextResponse.json({ error: "Failed to create spool" }, { status: 500 });
  }
}
