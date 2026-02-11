import type { OrderStatus } from "@prisma/client";

// Static imports for all dictionaries (avoids dynamic import issues in edge/serverless)
import en from "@dictionary/en.json";
import ar from "@dictionary/ar.json";
import fr from "@dictionary/fr.json";
import de from "@dictionary/de.json";
import es from "@dictionary/es.json";
import ru from "@dictionary/ru.json";
import zh from "@dictionary/zh.json";

const dictionaries: Record<string, Record<string, unknown>> = {
  en,
  ar,
  fr,
  de,
  es,
  ru,
  zh,
};

export type OrderStatusEmailTranslations = {
  subject: string;
  heading: string;
  greeting: string;
  message: string;
  statusLabel: string;
  trackingLabel: string;
  trackShipment: string;
  viewOrder: string;
  footer: string;
  statuses: Record<OrderStatus, string>;
  statusNames: Record<OrderStatus, string>;
};

export function getDictionary(locale: string): Record<string, unknown> {
  return dictionaries[locale] ?? dictionaries.en;
}

export function getEmailTranslations(locale: string): OrderStatusEmailTranslations {
  const dict = getDictionary(locale);
  const emails = dict.emails as Record<string, unknown> | undefined;
  const fallback = dictionaries.en.emails as Record<string, unknown>;

  const translations = emails?.orderStatusUpdate ?? fallback.orderStatusUpdate;
  return translations as OrderStatusEmailTranslations;
}
