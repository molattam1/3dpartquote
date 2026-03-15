import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { randomUUID } from "crypto";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { uploadToS3 } from "@/lib/s3";

// Allow large 3D model files — raise the limit in next.config.ts via
// experimental.serverBodySizeLimit. This export extends the per-route
// execution window on Vercel / edge runtimes.
export const maxDuration = 120; // seconds

const ALLOWED_EXTENSIONS = [
  ".stl", ".obj", ".3mf", ".step", ".stp",
  ".iges", ".igs", ".fbx", ".glb", ".gcode", ".gc", ".g",
];
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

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

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        { message: "Failed to parse upload — the file may be too large or the request was interrupted." },
        { status: 400 },
      );
    }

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

      if (!ALLOWED_EXTENSIONS.includes(extension)) {
        errors.push({
          name: file.name,
          error: `Invalid file type. Allowed: ${ALLOWED_EXTENSIONS.join(", ")}`,
        });
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        errors.push({
          name: file.name,
          error: `File too large. Maximum size is ${MAX_FILE_SIZE / 1024 / 1024} MB`,
        });
        continue;
      }

      const uniqueId = randomUUID();
      const storageName = `${uniqueId}${extension}`;
      const s3Key = `uploads/${session.user.id}/${storageName}`;
      const mimeType = getMimeType(extension);

      try {
        // Stream directly to S3 — avoids loading the entire file into memory
        await uploadToS3(s3Key, file.stream(), mimeType);
      } catch (s3Err) {
        console.error(`S3 upload failed for ${file.name}:`, s3Err);
        errors.push({ name: file.name, error: "Storage upload failed. Please try again." });
        continue;
      }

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
        size: Number(dbFile.size),
      });
    }

    if (uploadedFiles.length === 0 && errors.length > 0) {
      return NextResponse.json(
        { message: errors.length === 1 ? errors[0].error : "All files failed to upload", errors },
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
      { message: "Upload failed due to a server error. Please try again." },
      { status: 500 },
    );
  }
}
