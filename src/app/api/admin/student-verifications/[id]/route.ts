import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { deleteFromS3 } from "@/lib/s3";

const bodySchema = z.object({
  action: z.enum(["approve", "reject"]),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await request.json();
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { id },
    select: { studentIdKey: true },
  });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  if (parsed.data.action === "approve") {
    await prisma.user.update({
      where: { id },
      data: { isStudent: true, studentVerifiedAt: new Date() },
    });
  } else {
    if (user.studentIdKey) {
      await deleteFromS3(user.studentIdKey).catch(console.error);
    }
    await prisma.user.update({
      where: { id },
      data: { isStudent: false, studentVerifiedAt: null, studentIdKey: null },
    });
  }

  return NextResponse.json({ success: true });
}
