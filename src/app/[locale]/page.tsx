import { getTranslations, setRequestLocale } from "next-intl/server";
import { Button } from "@/components/ui/button";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function Home({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("home.hero");

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-900 dark:to-black">
      <main className="flex w-full max-w-5xl flex-col gap-16 px-6 py-40 sm:px-12">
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
            <Button href="/quote" variant="primary" size="lg">
              {t("cta.primary")}
            </Button>
            <Button href="/about" variant="secondary" size="lg">
              {t("cta.secondary")}
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
}
