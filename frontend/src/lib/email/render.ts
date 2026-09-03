import { prisma } from "@/lib/prisma";
import { TEMPLATE_REGISTRY, type TemplateKey } from "./registry";
import { renderMustache } from "./render-template";

export interface RenderedTemplate {
  subject: string;
  html: string;
}

/** Looks up a saved override (if any) and renders the template + subject. */
export async function renderTemplate(
  key: TemplateKey,
  data: Record<string, unknown>,
): Promise<RenderedTemplate> {
  const def = TEMPLATE_REGISTRY[key];

  let override: { subject: string; html: string; enabled: boolean } | null = null;
  try {
    const row = await prisma.emailTemplate.findUnique({ where: { key } });
    if (row) override = { subject: row.subject, html: row.html, enabled: row.enabled };
  } catch (err) {
    console.warn(`[email/render] failed to look up override for ${key}:`, err);
  }

  const useOverride = override?.enabled === true;
  const subjectTpl = useOverride ? override!.subject : def.defaultSubject;
  const htmlTpl = useOverride ? override!.html : def.defaultHtml;

  const enriched = withGlobals(data);
  return {
    subject: renderMustache(subjectTpl, enriched),
    html: renderMustache(htmlTpl, enriched),
  };
}

/** Renders a template against the provided strings (used by /preview endpoint). */
export function renderInline(
  subjectTpl: string,
  htmlTpl: string,
  data: Record<string, unknown>,
): RenderedTemplate {
  const enriched = withGlobals(data);
  return {
    subject: renderMustache(subjectTpl, enriched),
    html: renderMustache(htmlTpl, enriched),
  };
}

/** Implicit values every template can reference. Caller-supplied keys win. */
function withGlobals(data: Record<string, unknown>): Record<string, unknown> {
  return {
    appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "https://thecybernav.com",
    currentYear: String(new Date().getFullYear()),
    ...data,
  };
}
