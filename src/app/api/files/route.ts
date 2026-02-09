import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const files = await prisma.file.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        originalName: true,
        format: true,
        size: true,
        createdAt: true,
      },
    });

    // Convert BigInt to number for JSON serialization
    const serializedFiles = files.map((file) => ({
      ...file,
      size: Number(file.size),
    }));

    return NextResponse.json({ files: serializedFiles });
  } catch (error) {
    console.error("Files fetch error:", error);
    return NextResponse.json(
      { message: "Failed to fetch files" },
      { status: 500 }
    );
  }
}
