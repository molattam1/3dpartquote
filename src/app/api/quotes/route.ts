import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const quoteCreateSchema = z.object({
  fileName: z.string().min(1),
  material: z.string().min(1),
  infill: z.number().min(0).max(100),
  layerHeight: z.number().min(0.05).max(0.6),
  enableSupports: z.boolean(),
  printTimeHours: z.number().min(0),
  materialGrams: z.number().min(0),
  estimatedCost: z.number().min(0),
  modelInfo: z.object({
    width: z.number(),
    height: z.number(),
    depth: z.number(),
    volume: z.number(),
  }),
});

function generateQuoteNumber(): string {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `Q${year}${month}${day}-${random}`;
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const quotes = await prisma.quote.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      include: {
        items: {
          select: {
            id: true,
            fileName: true,
            material: true,
            quantity: true,
            unitPrice: true,
            totalPrice: true,
            infill: true,
            layerHeight: true,
            width: true,
            height: true,
            depth: true,
            volume: true,
          },
        },
      },
    });

    return NextResponse.json({ quotes });
  } catch (error) {
    console.error("Quotes fetch error:", error);
    return NextResponse.json(
      { message: "Failed to fetch quotes" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const validation = quoteCreateSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { message: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const data = validation.data;

    // Create quote with validity of 30 days
    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + 30);

    const quote = await prisma.quote.create({
      data: {
        quoteNumber: generateQuoteNumber(),
        userId: session.user.id,
        status: "DRAFT",
        totalAmount: data.estimatedCost,
        currency: "EGP",
        validUntil,
        items: {
          create: {
            fileName: data.fileName,
            material: data.material,
            color: "Default",
            quantity: 1,
            unitPrice: data.estimatedCost,
            totalPrice: data.estimatedCost,
            infill: Math.round(data.infill),
            layerHeight: data.layerHeight,
            width: data.modelInfo.width,
            height: data.modelInfo.height,
            depth: data.modelInfo.depth,
            volume: data.modelInfo.volume,
          },
        },
      },
      include: {
        items: true,
      },
    });

    return NextResponse.json({
      message: "Quote saved successfully",
      quote,
    });
  } catch (error) {
    console.error("Quote create error:", error);
    return NextResponse.json(
      { message: "Failed to save quote" },
      { status: 500 }
    );
  }
}
