import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { getSignedDownloadUrl } from "@/lib/s3";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const users = await prisma.user.findMany({
    where: { studentIdKey: { not: null } },
    select: {
      id: true,
      name: true,
      email: true,
      isStudent: true,
      studentVerifiedAt: true,
      studentIdKey: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const withUrls = await Promise.all(
    users.map(async (u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      isStudent: u.isStudent,
      studentVerifiedAt: u.studentVerifiedAt,
      idImageUrl: u.studentIdKey ? await getSignedDownloadUrl(u.studentIdKey, 300) : null,
    }))
  );

  return NextResponse.json(withUrls);
}
