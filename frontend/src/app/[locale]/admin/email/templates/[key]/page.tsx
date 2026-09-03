import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  TEMPLATE_REGISTRY,
  isTemplateKey,
  buildSampleData,
} from "@/lib/email/registry";
import { TemplateEditor } from "@/components/admin/email/TemplateEditor";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ locale: string; key: string }>;
}

export default async function TemplateEditorPage({ params }: PageProps) {
  const { locale, key } = await params;

  if (!isTemplateKey(key)) notFound();

  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect(`/${locale}/signin?callbackUrl=/${locale}/admin/email/templates/${key}`);
  }

  const def = TEMPLATE_REGISTRY[key];
  const override = await prisma.emailTemplate.findUnique({ where: { key } }).catch(() => null);

  return (
    <TemplateEditor
      definition={{
        key: def.key,
        name: def.name,
        description: def.description,
        category: def.category,
        trigger: def.trigger,
        audience: def.audience,
        callSites: def.callSites,
        i18nNote: def.i18nNote ?? null,
        variables: def.variables,
        defaultSubject: def.defaultSubject,
        defaultHtml: def.defaultHtml,
        sampleData: buildSampleData(def.key),
      }}
      initial={
        override
          ? {
              subject: override.subject,
              html: override.html,
              enabled: override.enabled,
              customized: true,
              updatedAt: override.updatedAt.toISOString(),
            }
          : {
              subject: def.defaultSubject,
              html: def.defaultHtml,
              enabled: true,
              customized: false,
              updatedAt: null,
            }
      }
    />
  );
}
