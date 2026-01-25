import { redirect } from "next/navigation";

interface PortalPageProps {
  params: Promise<{ locale: string }>;
}

export default async function PortalPage({ params }: PortalPageProps) {
  const { locale } = await params;
  redirect(`/${locale}/portal/dashboard`);
}
