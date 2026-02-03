import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge, getQuoteStatusVariant } from "@/components/ui/badge";
import { Box, Layers, ArrowLeft } from "lucide-react";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { QuoteActions } from "@/components/portal/QuoteActions";

import { QuoteStatusBadge } from "./QuoteStatusBadge";

interface QuoteDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function QuoteDetailPage({
  params,
}: QuoteDetailPageProps) {
  const { id } = await params;
  const session = await getServerSession(authOptions);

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
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatStatus = (status: string) => {
    return status
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (l) => l.toUpperCase());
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
        Back to Quotes
      </LocaleLink>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">{quote.quoteNumber}</h1>
          <p className="text-zinc-400">
            Created on {formatDate(quote.createdAt)}
          </p>
        </div>
        <div className="text-right">
          <QuoteStatusBadge status={formatStatus(quote.status)} />
          {isExpired && quote.status === "DRAFT" && (
            <p className="text-sm text-red-400 mt-1">Expired</p>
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
          width: item.width,
          height: item.height,
          depth: item.depth,
          volume: item.volume,
          fileId: item.fileId,
        }))}
        isExpired={isExpired}
      />

      {/* Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle>Quote Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-zinc-500">Total Amount</p>
              <p className="text-2xl font-bold text-green-400">
                {quote.totalAmount.toFixed(2)} {quote.currency}
              </p>
            </div>
            <div>
              <p className="text-sm text-zinc-500">Items</p>
              <p className="text-2xl font-bold text-white">
                {quote.items.length}
              </p>
            </div>
            <div>
              <p className="text-sm text-zinc-500">Valid Until</p>
              <p
                className={`text-lg font-medium ${isExpired ? "text-red-400" : "text-white"}`}
              >
                {formatDate(quote.validUntil)}
              </p>
            </div>
            <div>
              <p className="text-sm text-zinc-500">Status</p>
              <p className="text-lg font-medium text-white">
                {formatStatus(quote.status)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quote Items */}
      <Card>
        <CardHeader>
          <CardTitle>Items</CardTitle>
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
                    {item.material} | {item.infill}% infill | {item.layerHeight}
                    mm layer
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-green-400">
                    {item.totalPrice.toFixed(2)} {quote.currency}
                  </p>
                  <p className="text-sm text-zinc-500">Qty: {item.quantity}</p>
                </div>
              </div>

              {/* Item Details */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {item.width && item.height && item.depth && (
                  <div className="flex items-center gap-2">
                    <Box className="w-4 h-4 text-blue-400" />
                    <div>
                      <p className="text-xs text-zinc-500">Dimensions</p>
                      <p className="text-sm text-white">
                        {item.width.toFixed(1)} x {item.height.toFixed(1)} x{" "}
                        {item.depth.toFixed(1)} mm
                      </p>
                    </div>
                  </div>
                )}
                {item.volume && (
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-purple-400" />
                    <div>
                      <p className="text-xs text-zinc-500">Volume</p>
                      <p className="text-sm text-white">
                        {item.volume.toFixed(2)} cm³
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Notes */}
      {quote.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-zinc-300">{quote.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
