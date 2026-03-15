import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().nullish(),
  description: z.string().nullish(),
  longDescription: z.string().nullish(),
  category: z.enum(["functional", "decorative", "gadgets", "mechanical", "accessories"]).optional(),
  imageUrl: z.string().url().nullish().or(z.literal("")),
  additionalImages: z.array(z.string()).nullish(),
  basePrice: z.number().positive().optional(),
  material: z.string().min(1).optional(),
  color: z.string().min(1).optional(),
  infill: z.number().int().min(0).max(100).optional(),
  layerHeight: z.number().min(0.04).max(0.4).optional(),
  estimatedTime: z.string().nullish(),
  weightG: z.number().positive().nullish(),
  dimensionL: z.number().positive().nullish(),
  dimensionW: z.number().positive().nullish(),
  dimensionH: z.number().positive().nullish(),
  tags: z.array(z.string()).nullish(),
  features: z.array(z.string()).nullish(),
  availableMaterials: z.array(z.string()).nullish(),
  availableColors: z.array(z.string()).nullish(),
  inStock: z.boolean().optional(),
  isCustomizable: z.boolean().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const model = await prisma.catalogModel.update({ where: { id }, data: parsed.data as any });
    return NextResponse.json(model);
  } catch (err) {
    console.error("[catalog PATCH]", err);
    return NextResponse.json({ error: "Failed to update catalog model" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    await prisma.catalogModel.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[catalog DELETE]", err);
    return NextResponse.json({ error: "Failed to delete catalog model" }, { status: 500 });
  }
}
