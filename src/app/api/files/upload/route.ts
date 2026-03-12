import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { randomUUID } from "crypto";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { uploadToS3 } from "@/lib/s3";

const ALLOWED_EXTENSIONS = [
  ".stl", ".obj", ".3mf", ".step", ".stp",
  ".iges", ".igs", ".fbx", ".glb", ".gcode", ".gc", ".g",
];
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

function getFileExtension(filename: string): string {
  const lastDot = filename.lastIndexOf(".");
  return lastDot !== -1 ? filename.slice(lastDot).toLowerCase() : "";
}

function getMimeType(extension: string): string {
  const mimeTypes: Record<string, string> = {
    ".stl": "model/stl",
    ".obj": "model/obj",
    ".3mf": "model/3mf",
    ".step": "application/STEP",
    ".stp": "application/STEP",
    ".iges": "model/iges",
    ".igs": "model/iges",
    ".fbx": "application/octet-stream",
    ".glb": "model/gltf-binary",
    ".gcode": "text/x-gcode",
    ".gc": "text/x-gcode",
    ".g": "text/x-gcode",
  };
  return mimeTypes[extension] || "application/octet-stream";
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const files = formData.getAll("files");

    if (!files || files.length === 0) {
      return NextResponse.json(
        { message: "No files provided" },
        { status: 400 },
      );
    }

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

      // Generate unique filename and S3 key
      const uniqueId = randomUUID();
      const storageName = `${uniqueId}${extension}`;
      const s3Key = `uploads/${session.user.id}/${storageName}`;
      const mimeType = getMimeType(extension);

      // Upload to S3
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      await uploadToS3(s3Key, buffer, mimeType);

      // Create database record
      const dbFile = await prisma.file.create({
        data: {
          userId: session.user.id,
          originalName: file.name,
          storagePath: s3Key,
          mimeType,
          size: BigInt(file.size),
          format: extension.replace(".", "").toUpperCase(),
        },
        select: {
          id: true,
          originalName: true,
          format: true,
          size: true,
          createdAt: true,
        },
      });

      uploadedFiles.push({
        ...dbFile,
        size: Number(dbFile.size), // Convert BigInt to number for JSON serialization
      });
    }

    if (uploadedFiles.length === 0 && errors.length > 0) {
      return NextResponse.json(
        { message: "All files failed to upload", errors },
        { status: 400 },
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
      { status: 500 },
    );
  }
}
