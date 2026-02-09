"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { LocaleLink } from "@/components/ui/LocaleLink";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Badge, getQuoteStatusVariant } from "@/components/ui/badge";

interface Quote {
  id: string;
  quoteNumber: string;
  status: string;
  totalAmount: number;
  currency: string;
  validUntil: string;
  createdAt: string;
  itemCount?: number;
}

interface QuotesTableProps {
  quotes: Quote[];
  showViewAll?: boolean;
}

export function QuotesTable({ quotes, showViewAll = false }: QuotesTableProps) {
  const locale = useLocale();
  const t = useTranslations("portal.quotes");

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currency,
    }).format(amount);
  };

  const formatStatus = (status: string) => {
    return status.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const isExpired = (validUntil: string) => {
    return new Date(validUntil) < new Date();
  };

  if (quotes.length === 0) {
    return (
      <div className="text-center py-8 text-zinc-500">
        {t("noQuotes")}
      </div>
    );
  }

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("quoteNumber")}</TableHead>
            <TableHead>{t("created")}</TableHead>
            <TableHead>{t("validUntil")}</TableHead>
            <TableHead>{t("status")}</TableHead>
            <TableHead>{t("items")}</TableHead>
            <TableHead className="text-end">{t("total")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {quotes.map((quote) => (
            <TableRow key={quote.id}>
              <TableCell>
                <LocaleLink
                  href={`/portal/quotes/${quote.id}`}
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {quote.quoteNumber}
                </LocaleLink>
              </TableCell>
              <TableCell>{formatDate(quote.createdAt)}</TableCell>
              <TableCell>
                <span className={isExpired(quote.validUntil) ? "text-red-400" : ""}>
                  {formatDate(quote.validUntil)}
                </span>
              </TableCell>
              <TableCell>
                <Badge variant={getQuoteStatusVariant(quote.status)}>
                  {formatStatus(quote.status)}
                </Badge>
              </TableCell>
              <TableCell>{quote.itemCount || "-"}</TableCell>
              <TableCell className="text-end font-medium">
                {formatAmount(quote.totalAmount, quote.currency)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {showViewAll && quotes.length > 0 && (
        <div className="mt-4 text-center">
          <LocaleLink
            href="/portal/quotes"
            className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
          >
            {t("viewAll")}
          </LocaleLink>
        </div>
      )}
    </div>
  );
}
