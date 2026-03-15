import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { randomUUID } from "crypto";
import { authOptions } from "@/lib/auth";
import { getPresignedUploadUrl, getMimeType } from "@/lib/s3";

const ALLOWED_EXTENSIONS = [
  ".stl", ".obj", ".3mf", ".step", ".stp",
  ".iges", ".igs", ".fbx", ".glb", ".gcode", ".gc", ".g",
];
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const filename = searchParams.get("filename") || "model.stl";
  const size = parseInt(searchParams.get("size") || "0", 10);

  const ext = "." + (filename.split(".").pop()?.toLowerCase() ?? "");

  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return NextResponse.json({ message: `File type ${ext} is not supported` }, { status: 400 });
  }

  if (size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { message: `File too large. Maximum size is ${MAX_FILE_SIZE / 1024 / 1024} MB` },
      { status: 400 },
    );
  }

  const session = await getServerSession(authOptions);
  const uuid = randomUUID();

  // Authenticated users get a permanent library path; anonymous users get a
  // temp path (intended for single-use quote analysis — no DB record created).
  const key = session?.user?.id
    ? `uploads/${session.user.id}/${uuid}${ext}`
    : `temp/quotes/${uuid}${ext}`;

  const uploadUrl = await getPresignedUploadUrl(key, getMimeType(ext));

  return NextResponse.json({ uploadUrl, key });
}
