import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_EXTENSIONS = [".stl", ".obj", ".3mf", ".step", ".stp"];
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const UPLOADS_DIR = join(process.cwd(), "uploads");

function getFileExtension(filename: string): string {
  const lastDot = filename.lastIndexOf(".");
  return lastDot !== -1 ? filename.slice(lastDot).toLowerCase() : "";
}

function getMimeType(extension: string): string {
  const mimeTypes: Record<string, string> = {
    ".stl": "model/stl",
    ".obj": "model/obj",
    ".3mf": "model/3mf",
    ".step": "model/step",
    ".stp": "model/step",
  };
  return mimeTypes[extension] || "application/octet-stream";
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

    const formData = await request.formData();
    const files = formData.getAll("files");

    if (!files || files.length === 0) {
      return NextResponse.json(
        { message: "No files provided" },
        { status: 400 }
      );
    }

    // Ensure uploads directory exists
    const userUploadsDir = join(UPLOADS_DIR, session.user.id);
    await mkdir(userUploadsDir, { recursive: true });

    const uploadedFiles = [];
    const errors = [];

    for (const file of files) {
      if (!(file instanceof File)) {
        errors.push({ name: "unknown", error: "Invalid file" });
        continue;
      }

      const extension = getFileExtension(file.name);

      // Validate extension
      if (!ALLOWED_EXTENSIONS.includes(extension)) {
        errors.push({
          name: file.name,
          error: `Invalid file type. Allowed: ${ALLOWED_EXTENSIONS.join(", ")}`,
        });
        continue;
      }

      // Validate size
      if (file.size > MAX_FILE_SIZE) {
        errors.push({
          name: file.name,
          error: `File too large. Maximum size: ${MAX_FILE_SIZE / 1024 / 1024}MB`,
        });
        continue;
      }

      // Generate unique filename
      const uniqueId = randomUUID();
      const storageName = `${uniqueId}${extension}`;
      const storagePath = join(userUploadsDir, storageName);

      // Write file to disk
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      await writeFile(storagePath, buffer);

      // Create database record
      const dbFile = await prisma.file.create({
        data: {
          userId: session.user.id,
          originalName: file.name,
          storagePath: join(session.user.id, storageName),
          mimeType: getMimeType(extension),
          size: file.size,
          format: extension.replace(".", "").toUpperCase(),
        },
        select: {
          id: true,
          originalName: true,
          format: true,
          size: true,
          width: true,
          height: true,
          depth: true,
          createdAt: true,
        },
      });

      uploadedFiles.push(dbFile);
    }

    if (uploadedFiles.length === 0 && errors.length > 0) {
      return NextResponse.json(
        { message: "All files failed to upload", errors },
        { status: 400 }
      );
    }

    return NextResponse.json({
      message: `Successfully uploaded ${uploadedFiles.length} file(s)`,
      files: uploadedFiles,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error) {
    console.error("File upload error:", error);
    return NextResponse.json(
      { message: "Failed to upload files" },
      { status: 500 }
    );
  }
}
