import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import type { UserRole } from "@prisma/enums";

export const dynamic = "force-dynamic";

const ROLE_HIERARCHY: Record<UserRole, number> = {
  USER: 0,
  SALES: 1,
  MANAGER: 2,
  MASTER_ADMIN: 3,
};

export async function GET(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") || "";

  if (search) {
    // Search any user by name/email (for granting roles)
    const users = await prisma.user.findMany({
      where: {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
        ],
      },
      select: { id: true, name: true, email: true, role: true, image: true, createdAt: true },
      take: 10,
    });
    return NextResponse.json(users);
  }

  // List all staff (non-USER roles)
  const staff = await prisma.user.findMany({
    where: { role: { not: "USER" } },
    select: { id: true, name: true, email: true, role: true, image: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(staff);
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId, role } = (await request.json()) as { userId: string; role: UserRole };

  if (!userId || !role) {
    return NextResponse.json({ error: "userId and role required" }, { status: 400 });
  }

  const validRoles: UserRole[] = ["USER", "SALES", "MANAGER", "MASTER_ADMIN"];
  if (!validRoles.includes(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  const callerLevel = ROLE_HIERARCHY[(admin as { userId: string; role: UserRole }).role ?? "USER"];

  // Can't assign a role equal to or higher than your own
  if (ROLE_HIERARCHY[role] >= callerLevel) {
    return NextResponse.json(
      { error: "Cannot assign a role equal to or higher than your own" },
      { status: 403 },
    );
  }

  // Can't change your own role
  if (userId === admin.userId) {
    return NextResponse.json({ error: "Cannot change your own role" }, { status: 403 });
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });
  if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });

  // Can't modify a user with equal or higher role than caller
  if (ROLE_HIERARCHY[target.role as UserRole] >= callerLevel) {
    return NextResponse.json(
      { error: "Cannot modify a user with equal or higher role" },
      { status: 403 },
    );
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { role },
    select: { id: true, name: true, email: true, role: true },
  });

  return NextResponse.json(updated);
}

export async function DELETE(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId } = (await request.json()) as { userId: string };

  if (!userId) {
    return NextResponse.json({ error: "userId required" }, { status: 400 });
  }

  // Can't revoke MASTER_ADMIN
  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });
  if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });

  if (target.role === "MASTER_ADMIN") {
    return NextResponse.json({ error: "Cannot revoke MASTER_ADMIN role" }, { status: 403 });
  }

  const callerLevel = ROLE_HIERARCHY[(admin as { userId: string; role: UserRole }).role ?? "USER"];
  if (ROLE_HIERARCHY[target.role as UserRole] >= callerLevel) {
    return NextResponse.json(
      { error: "Cannot modify a user with equal or higher role" },
      { status: 403 },
    );
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { role: "USER" },
    select: { id: true, name: true, email: true, role: true },
  });

  return NextResponse.json(updated);
}
