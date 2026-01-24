import { getTranslations, setRequestLocale } from "next-intl/server";
import { LocaleSwitcher } from "@/components/ui/localeSwitcher";
import { LocaleLink } from "@/components/ui/LocaleLink";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function Home({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("home.hero");

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-900 dark:to-black">
      <main className="flex w-full max-w-5xl flex-col gap-16 px-6 py-16 sm:px-12">
        {/* Header with locale switcher */}
        <header className="flex items-center justify-between">
          <LocaleLink href="/" className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 hover:opacity-80 transition-opacity">
            PrintQuote
          </LocaleLink>
          <LocaleSwitcher />
        </header>

        {/* Hero Section */}
        <section className="flex flex-col items-center gap-8 text-center">
          <div className="flex flex-col gap-4">
            <h1 className="text-5xl font-bold leading-tight tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-6xl">
              {t("title")}
            </h1>
            <p className="text-xl text-zinc-600 dark:text-zinc-400 sm:text-2xl">
              {t("subtitle")}
            </p>
          </div>

          <p className="max-w-2xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
            {t("description")}
          </p>

          <div className="flex flex-col gap-4 sm:flex-row">
            <LocaleLink
              href="/quote"
              className="rounded-lg bg-blue-600 px-8 py-3 text-lg font-semibold text-white transition-colors hover:bg-blue-700"
            >
              {t("cta.primary")}
            </LocaleLink>
            <LocaleLink
              href="/about"
              className="rounded-lg border-2 border-zinc-300 px-8 py-3 text-lg font-semibold text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-800"
            >
              {t("cta.secondary")}
            </LocaleLink>
          </div>
        </section>
      </main>
    </div>
  );
}
