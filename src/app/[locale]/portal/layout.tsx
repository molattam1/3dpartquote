import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PortalSidebar } from "@/components/portal/PortalSidebar";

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

  return (
    <div className="min-h-screen pt-24 flex">
      {/* Sidebar */}
      <PortalSidebar />

      {/* Main Content */}
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
