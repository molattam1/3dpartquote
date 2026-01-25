import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PortalSidebar } from "@/components/portal/PortalSidebar";
import { PortalHeader } from "@/components/portal/PortalHeader";

interface PortalLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function PortalLayout({ children, params }: PortalLayoutProps) {
  const session = await getServerSession(authOptions);
  const { locale } = await params;

  if (!session?.user) {
    redirect(`/${locale}/signin?callbackUrl=/${locale}/portal/dashboard`);
  }

  return (
    <div className="min-h-screen flex pt-20">
      {/* Sidebar */}
      <PortalSidebar />

      {/* Main Content */}
      <div className="flex-1 ml-64">
        <PortalHeader user={session.user} />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
