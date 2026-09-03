import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { UserRole } from "@prisma/enums";

export const ROLE_HIERARCHY: Record<UserRole, number> = {
  USER: 0,
  SALES: 1,
  MANAGER: 2,
  MASTER_ADMIN: 3,
};

export type AdminSession = {
  userId: string;
  role: UserRole;
  email: string;
};

/**
 * Returns the admin session if the caller has at least SALES role.
 * Also auto-promotes the ADMIN_EMAIL env var user to MASTER_ADMIN.
 */
export async function requireAdmin(): Promise<AdminSession | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const adminEmail = process.env.ADMIN_EMAIL;

  let user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true, email: true },
  });

  if (!user) return null;

  // Auto-promote ADMIN_EMAIL to MASTER_ADMIN if not already
  if (adminEmail && user.email === adminEmail && user.role !== "MASTER_ADMIN") {
    user = await prisma.user.update({
      where: { id: session.user.id },
      data: { role: "MASTER_ADMIN" },
      select: { role: true, email: true },
    });
  }

  if (user.role === "USER") return null;

  return { userId: session.user.id, role: user.role, email: user.email };
}

/**
 * Requires the caller to have at least `minRole`.
 */
export async function requireRole(minRole: UserRole): Promise<AdminSession | null> {
  const admin = await requireAdmin();
  if (!admin) return null;
  if (ROLE_HIERARCHY[admin.role] < ROLE_HIERARCHY[minRole]) return null;
  return admin;
}
