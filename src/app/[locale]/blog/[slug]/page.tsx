import { getTranslations } from "next-intl/server";
import { getPost, getAllPosts, type BlogSection } from "@/lib/blog";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { FadeIn } from "@/components/animations/FadeIn";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, CalendarDays } from "lucide-react";

export async function generateStaticParams() {
  const posts = getAllPosts();
  const locales = ["en", "ar", "fr", "de", "es", "ru", "zh"];
  return locales.flatMap((locale) =>
    posts.map((post) => ({ locale, slug: post.slug }))
  );
}

function renderSection(section: BlogSection, index: number) {
  switch (section.type) {
    case "h2":
      return (
        <h2
          key={index}
          className="text-xl font-bold text-[#EFEFEF] mt-8 mb-3 tracking-[-0.02em]"
        >
          {section.text}
        </h2>
      );
    case "h3":
      return (
        <h3
          key={index}
          className="text-base font-semibold text-[#EFEFEF] mt-6 mb-2"
        >
          {section.text}
        </h3>
      );
    case "p":
      return (
        <p key={index} className="text-[#909090] text-sm leading-[1.8] mb-4">
          {section.text}
        </p>
      );
    case "ul":
      return (
        <ul key={index} className="space-y-2 mb-4 ms-4">
          {section.items?.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-[#909090]">
              <span className="text-[#404040] mt-0.5 flex-shrink-0">—</span>
              {item}
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol key={index} className="space-y-2 mb-4 ms-4">
          {section.items?.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-[#909090]">
              <span className="mono-data text-[#4A4A4A] flex-shrink-0 w-5 text-end">
                {i + 1}.
              </span>
              {item}
            </li>
          ))}
        </ol>
      );
    default:
      return null;
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const post = getPost(slug);

  if (!post) notFound();

  const t = await getTranslations({ locale, namespace: "blog" });

  return (
    <main className="min-h-screen bg-[#030303] pt-28 pb-20">
      <div className="max-w-2xl mx-auto px-6">
        {/* Back */}
        <FadeIn>
          <LocaleLink
            href="/blog"
            className="inline-flex items-center gap-2 text-xs text-[#4A4A4A] hover:text-[#909090] transition-colors duration-150 mb-8"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t("backToBlog")}
          </LocaleLink>
        </FadeIn>

        {/* Article Header */}
        <FadeIn delay={0.05}>
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="label-caps text-[#4A4A4A]">{post.category}</span>
              <span className="text-[#1E1E1E]">·</span>
              <span className="flex items-center gap-1 text-xs text-[#4A4A4A]">
                <Clock className="w-3 h-3" />
                {t("readTime", { minutes: post.readTime })}
              </span>
              <span className="text-[#1E1E1E]">·</span>
              <span className="flex items-center gap-1 text-xs text-[#4A4A4A] mono-data">
                <CalendarDays className="w-3 h-3" />
                {new Date(post.date).toLocaleDateString(locale, {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-[#EFEFEF] tracking-[-0.03em] leading-tight mb-4">
              {post.title}
            </h1>

            <p className="text-[#909090] text-sm leading-relaxed">
              {post.description}
            </p>
          </div>
        </FadeIn>

        {/* Divider */}
        <div className="divider mb-8" />

        {/* Article Content */}
        <FadeIn delay={0.1}>
          <article>
            {post.content.map((section, index) =>
              renderSection(section, index)
            )}
          </article>
        </FadeIn>

        {/* Divider */}
        <div className="divider mt-8 mb-10" />

        {/* CTA */}
        <FadeIn delay={0.15}>
          <div className="text-center p-8 bg-[#0E0E0E] border border-[#1E1E1E] rounded-[8px]">
            <h2 className="text-lg font-bold text-[#EFEFEF] mb-2">
              {t("cta.title")}
            </h2>
            <p className="text-[#909090] text-sm mb-5">
              {t("cta.description")}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <LocaleLink
                href="/quote"
                className="inline-flex items-center px-6 py-2.5 text-sm font-medium rounded-[4px] bg-[#EFEFEF] text-[#080808] hover:bg-[#E8E8E8] transition-all duration-150"
              >
                {t("cta.button")}
              </LocaleLink>
              {post.category === "Materials" && (
                <LocaleLink
                  href="/materials"
                  className="inline-flex items-center px-6 py-2.5 text-sm font-medium rounded-[4px] border border-[#2A2A2A] text-[#909090] hover:text-[#EFEFEF] hover:border-[#404040] transition-all duration-150"
                >
                  {t("cta.materialsGuide")}
                </LocaleLink>
              )}
            </div>
          </div>
        </FadeIn>
      </div>
    </main>
  );
}
