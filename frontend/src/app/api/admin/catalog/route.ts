import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const localizedStringSchema = z.object({
  en: z.string().nullish(),
  ar: z.string().nullish(),
});

const localizedRequired = localizedStringSchema.refine(
  (v) => (v.en && v.en.trim().length > 0) || (v.ar && v.ar.trim().length > 0),
  { message: "Provide at least one locale (en or ar)" }
);

const colorSchema = z.object({
  label: localizedRequired,
  imageUrl: z.string().url().optional().or(z.literal("")),
});

const createSchema = z.object({
  name: localizedRequired,
  slug: z.string().nullish(),
  description: localizedStringSchema.nullish(),
  longDescription: localizedStringSchema.nullish(),
  category: z.enum(["functional", "decorative", "gadgets", "mechanical", "accessories"]),
  imageUrl: z.string().url().nullish().or(z.literal("")),
  additionalImages: z.array(z.string()).nullish(),
  basePrice: z.number().positive(),
  tags: z.array(localizedRequired).nullish(),
  features: z.array(localizedRequired).nullish(),
  colors: z.array(colorSchema).nullish(),
  sizes: z.array(localizedRequired).nullish(),
  inStock: z.boolean().default(true),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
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
