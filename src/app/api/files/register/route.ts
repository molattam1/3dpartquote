import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMimeType } from "@/lib/s3";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { key, originalName, size } = await request.json() as {
    key: string;
    originalName: string;
    size: number;
  };

  // Ensure the key belongs to this user to prevent registering others' files
  if (!key.startsWith(`uploads/${session.user.id}/`)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const ext = "." + (key.split(".").pop()?.toLowerCase() ?? "");
  const mimeType = getMimeType(ext);

  const dbFile = await prisma.file.create({
    data: {
      userId: session.user.id,
      originalName,
      storagePath: key,
      mimeType,
      size: BigInt(size),
      format: ext.replace(".", "").toUpperCase(),
    },
    select: {
      id: true,
      originalName: true,
      format: true,
      size: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ ...dbFile, size: Number(dbFile.size) });
}
