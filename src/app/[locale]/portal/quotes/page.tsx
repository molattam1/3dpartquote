import { getServerSession } from "next-auth";
import { getTranslations } from "next-intl/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { QuotesTable } from "@/components/portal/QuotesTable";
import type { Quote } from "@prisma/client";

export const metadata = {
  title: "My Quotes",
  description: "View and manage your saved 3D printing quotes.",
};

export default async function QuotesPage() {
  const session = await getServerSession(authOptions);
  const t = await getTranslations("portal.quotes");

  if (!session?.user?.id) {
    return null;
  }

  const quotes = await prisma.quote.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { items: true } } },
  });

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-white">{t("title")}</h1>
        <p className="text-[#909090]">{t("subtitle")}</p>
      </div>

      {/* Quotes Table */}
      <Card>
        <CardHeader>
          <CardTitle>{t("allQuotes")}</CardTitle>
        </CardHeader>
        <CardContent>
          <QuotesTable
            quotes={quotes.map((quote: Quote & { _count: { items: number } }) => ({
              ...quote,
              createdAt: quote.createdAt.toISOString(),
              validUntil: quote.validUntil.toISOString(),
              itemCount: quote._count.items,
            }))}
          />
        </CardContent>
      </Card>
    </div>
  );
}
