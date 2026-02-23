import type { Metadata } from "next";
import { getPost } from "@/lib/blog";
import { buildMetadata } from "@/lib/seo";
import { ArticleJsonLd } from "@/components/seo/JsonLd";
import { notFound } from "next/navigation";

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = getPost(slug);

  if (!post) {
    return buildMetadata({
      title: "Article Not Found | thecybernav",
      description: "This article could not be found.",
      locale,
      path: `/blog/${slug}`,
      noIndex: true,
    });
  }

  return buildMetadata({
    title: `${post.title} | thecybernav`,
    description: post.description,
    locale,
    path: `/blog/${slug}`,
  });
}

export default async function BlogSlugLayout({
  children,
  params,
}: LayoutProps) {
  const { slug } = await params;
  const post = getPost(slug);

  if (!post) notFound();

  return (
    <>
      <ArticleJsonLd
        title={post.title}
        description={post.description}
        slug={post.slug}
        datePublished={post.date}
      />
      {children}
    </>
  );
}
