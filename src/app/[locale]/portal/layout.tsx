import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PortalShell } from "@/components/portal/PortalShell";

interface PortalLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function PortalLayout({
  children,
  params,
}: PortalLayoutProps) {
  const session = await getServerSession(authOptions);
  const { locale } = await params;

  if (!session?.user) {
    redirect(`/${locale}/signin?callbackUrl=/${locale}/portal/dashboard`);
  }

  return <PortalShell>{children}</PortalShell>;
}
