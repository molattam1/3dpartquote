import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  name: z.string().min(1),
  slug: z.string().nullish(),
  description: z.string().nullish(),
  longDescription: z.string().nullish(),
  category: z.enum(["functional", "decorative", "gadgets", "mechanical", "accessories"]),
  imageUrl: z.string().url().nullish().or(z.literal("")),
  additionalImages: z.array(z.string()).nullish(),
  basePrice: z.number().positive(),
  material: z.string().min(1).default("PLA+"),
  color: z.string().min(1).default("White"),
  infill: z.number().int().min(0).max(100).default(20),
  layerHeight: z.number().min(0.04).max(0.4).default(0.2),
  estimatedTime: z.string().nullish(),
  weightG: z.number().positive().nullish(),
  dimensionL: z.number().positive().nullish(),
  dimensionW: z.number().positive().nullish(),
  dimensionH: z.number().positive().nullish(),
  tags: z.array(z.string()).nullish(),
  features: z.array(z.string()).nullish(),
  availableMaterials: z.array(z.string()).nullish(),
  availableColors: z.array(z.string()).nullish(),
  inStock: z.boolean().default(true),
  isCustomizable: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
});

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const models = await prisma.catalogModel.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json(models);
  } catch (err) {
    console.error("[catalog GET]", err);
    return NextResponse.json({ error: "Failed to fetch catalog" }, { status: 500 });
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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const model = await prisma.catalogModel.create({ data: parsed.data as any });
    return NextResponse.json(model, { status: 201 });
  } catch (err) {
    console.error("[catalog POST]", err);
    return NextResponse.json({ error: "Failed to create catalog model" }, { status: 500 });
  }
}
