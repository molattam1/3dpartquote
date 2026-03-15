import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  // Allow lookup by slug or by id
  const model = await prisma.catalogModel.findFirst({
    where: {
      isActive: true,
      OR: [{ id }, { slug: id }],
    },
  });

  if (!model) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(model);
}
