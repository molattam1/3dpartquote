import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSignedDownloadUrl } from "@/lib/s3";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    // Find the file and verify ownership
    const file = await prisma.file.findUnique({
      where: { id },
      select: {
        id: true,
        userId: true,
        originalName: true,
        storagePath: true,
        mimeType: true,
      },
    });

    if (!file) {
      return NextResponse.json(
        { message: "File not found" },
        { status: 404 }
      );
    }

    if (file.userId !== session.user.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 403 }
      );
    }

    // Generate signed URL for S3 download
    const signedUrl = await getSignedDownloadUrl(file.storagePath);

    // Redirect to the signed S3 URL
    return NextResponse.redirect(signedUrl);
  } catch (error) {
    console.error("File download error:", error);
    return NextResponse.json(
      { message: "Failed to download file" },
      { status: 500 }
    );
  }
}
