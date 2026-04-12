import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const featured = searchParams.get("featured");

    const products = await prisma.catalogModel.findMany({
      where: {
        isActive: true,
        ...(category ? { category } : {}),
        ...(featured === "true" ? { isFeatured: true } : {}),
      },
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        category: true,
        imageUrl: true,
        basePrice: true,
        hasVariants: true,
        availableVariants: true,
        inStock: true,
        isActive: true,
        isFeatured: true,
        tags: true,
        sortOrder: true,
      },
    });
    return NextResponse.json(products);
  } catch (err) {
    console.error("[catalog public GET]", err);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}
