import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { QuotesTable } from "@/components/portal/QuotesTable";
import type { Quote } from "@prisma/client";

export const metadata = {
  title: "Quotes - PrintQuote Portal",
  description: "View your saved quotes",
};

export default async function QuotesPage() {
  const session = await getServerSession(authOptions);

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
        <h1 className="text-2xl font-bold text-white">Quotes</h1>
        <p className="text-zinc-400">View and manage your saved quotes</p>
      </div>

      {/* Quotes Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Quotes</CardTitle>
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
