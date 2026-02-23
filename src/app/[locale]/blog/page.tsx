import { getTranslations } from "next-intl/server";
import { getAllPosts } from "@/lib/blog";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { FadeIn } from "@/components/animations/FadeIn";
import { ArrowRight, Clock } from "lucide-react";

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "blog" });
  const posts = getAllPosts();

  return (
    <main className="min-h-screen bg-[#030303] pt-28 pb-20">
      <div className="max-w-4xl mx-auto px-6">
        {/* Hero */}
        <FadeIn>
          <div className="text-center mb-14">
            <span className="label-caps text-[#4A4A4A] mb-4 block">
              {t("badge")}
            </span>
            <h1 className="text-3xl md:text-4xl font-bold text-[#EFEFEF] tracking-[-0.03em] mb-4">
              {t("title")}
            </h1>
            <p className="text-[#909090] text-base leading-relaxed max-w-2xl mx-auto">
              {t("subtitle")}
            </p>
          </div>
        </FadeIn>

        {/* Article Grid */}
        <div className="space-y-4">
          {posts.map((post, index) => (
            <FadeIn key={post.slug} delay={0.05 + index * 0.06}>
              <LocaleLink
                href={`/blog/${post.slug}`}
                className="group block bg-[#0E0E0E] border border-[#1E1E1E] rounded-[8px] p-6 hover:border-[#404040] hover:-translate-y-[3px] transition-all duration-150"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="label-caps text-[#4A4A4A]">
                    {post.category}
                  </span>
                  <span className="text-[#1E1E1E]">·</span>
                  <span className="flex items-center gap-1 text-xs text-[#4A4A4A]">
                    <Clock className="w-3 h-3" />
                    {t("readTime", { minutes: post.readTime })}
                  </span>
                </div>

                <h2 className="text-base font-bold text-[#EFEFEF] mb-2 group-hover:text-white transition-colors duration-150 leading-snug">
                  {post.title}
                </h2>

                <p className="text-[#909090] text-sm leading-relaxed mb-4 line-clamp-2">
                  {post.description}
                </p>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#4A4A4A] mono-data">
                    {new Date(post.date).toLocaleDateString(locale, {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-[#909090] group-hover:text-[#EFEFEF] transition-colors duration-150">
                    {t("readMore")}
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-150" />
                  </span>
                </div>
              </LocaleLink>
            </FadeIn>
          ))}
        </div>
      </div>
    </main>
  );
}
