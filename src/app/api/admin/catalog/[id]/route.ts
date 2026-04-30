import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const colorSchema = z.object({
  label: z.string().min(1),
  imageUrl: z.string().url().optional().or(z.literal("")),
});

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().nullish(),
  description: z.string().nullish(),
  longDescription: z.string().nullish(),
  category: z.enum(["functional", "decorative", "gadgets", "mechanical", "accessories"]).optional(),
  imageUrl: z.string().url().nullish().or(z.literal("")),
  additionalImages: z.array(z.string()).nullish(),
  basePrice: z.number().positive().optional(),
  tags: z.array(z.string()).nullish(),
  features: z.array(z.string()).nullish(),
  colors: z.array(colorSchema).nullish(),
  sizes: z.array(z.string()).nullish(),
  inStock: z.boolean().optional(),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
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
