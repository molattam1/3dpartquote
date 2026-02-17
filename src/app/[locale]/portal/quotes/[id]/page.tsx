import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { QuoteActions } from "@/components/portal/QuoteActions";

import { QuoteStatusBadge } from "./QuoteStatusBadge";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return {
    title: `Quote #${id.slice(0, 8).toUpperCase()}`,
    description: "View your 3D printing quote details.",
    robots: { index: false, follow: false },
  };
}

interface QuoteDetailPageProps {
  params: Promise<{ id: string; locale: string }>;
}

export default async function QuoteDetailPage({
  params,
}: QuoteDetailPageProps) {
  const { id, locale } = await params;
  const session = await getServerSession(authOptions);
  const t = await getTranslations("portal.quoteDetail");
  const statusT = await getTranslations("portal.quotes.statuses");

  if (!session?.user?.id) {
    return null;
  }

  const quote = await prisma.quote.findUnique({
    where: { id },
    include: {
      items: true,
    },
  });

  if (!quote || quote.userId !== session.user.id) {
    notFound();
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString(locale, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const isExpired = quote.validUntil < new Date();

  return (
    <div className="space-y-6">
      {/* Back Link */}
      <LocaleLink
        href="/portal/quotes"
        className="inline-flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        {t("backToQuotes")}
      </LocaleLink>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">{quote.quoteNumber}</h1>
          <p className="text-zinc-400">
            {t("createdOn", { date: formatDate(quote.createdAt) })}
          </p>
        </div>
        <div className="text-end">
          <QuoteStatusBadge status={statusT(quote.status)} />
          {isExpired && quote.status === "DRAFT" && (
            <p className="text-sm text-red-400 mt-1">{t("expired")}</p>
          )}
        </div>
      </div>

      {/* Actions */}
      <QuoteActions
        quoteId={quote.id}
        quoteStatus={quote.status}
        items={quote.items.map((item) => ({
          id: item.id,
          fileName: item.fileName,
          material: item.material,
          color: item.color,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          infill: item.infill,
          layerHeight: item.layerHeight,
          fileId: item.fileId,
        }))}
        isExpired={isExpired}
      />

      {/* Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle>{t("summary")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-zinc-500">{t("totalAmount")}</p>
              <p className="text-2xl font-bold text-cyan-400">
                {quote.totalAmount.toFixed(2)} {quote.currency}
              </p>
            </div>
            <div>
              <p className="text-sm text-zinc-500">{t("items")}</p>
              <p className="text-2xl font-bold text-white">
                {quote.items.length}
              </p>
            </div>
            <div>
              <p className="text-sm text-zinc-500">{t("validUntil")}</p>
              <p
                className={`text-lg font-medium ${isExpired ? "text-red-400" : "text-white"}`}
              >
                {formatDate(quote.validUntil)}
              </p>
            </div>
            <div>
              <p className="text-sm text-zinc-500">{t("status")}</p>
              <p className="text-lg font-medium text-white">
                {statusT(quote.status)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quote Items */}
      <Card>
        <CardHeader>
          <CardTitle>{t("itemsTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {quote.items.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-lg bg-white/5 border border-white/10"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-medium text-white">
                    {item.fileName}
                  </h3>
                  <p className="text-sm text-zinc-400">
                    {item.material} | {item.color} | {item.infill}% {t("infill")} | {item.layerHeight}
                    mm {t("layer")}
                  </p>
                </div>
                <div className="text-end">
                  <p className="text-lg font-bold text-cyan-400">
                    {item.totalPrice.toFixed(2)} {quote.currency}
                  </p>
                  <p className="text-sm text-zinc-500">{t("qty", { count: item.quantity })}</p>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Notes */}
      {quote.notes && (
        <Card>
          <CardHeader>
            <CardTitle>{t("notes")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-zinc-300">{quote.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
