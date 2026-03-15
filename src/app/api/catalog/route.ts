import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const models = await prisma.catalogModel.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        category: true,
        imageUrl: true,
        basePrice: true,
        material: true,
        color: true,
        infill: true,
        layerHeight: true,
        estimatedTime: true,
        weightG: true,
        inStock: true,
        isCustomizable: true,
        tags: true,
      },
    });
    return NextResponse.json(models);
  } catch (err) {
    console.error("[catalog public GET]", err);
    return NextResponse.json({ error: "Failed to fetch catalog" }, { status: 500 });
  }
}
