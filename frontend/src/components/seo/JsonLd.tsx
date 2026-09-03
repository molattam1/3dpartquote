const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://thecybernav.com";

/**
 * Organization + LocalBusiness JSON-LD schema.
 * Rendered in the root layout on every page.
 */
export function OrganizationJsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${APP_URL}/#organization`,
        name: "thecybernav",
        url: APP_URL,
        logo: {
          "@type": "ImageObject",
          url: `${APP_URL}/logos/logo.png`,
          width: 512,
          height: 512,
        },
        sameAs: [],
        contactPoint: {
          "@type": "ContactPoint",
          email: "support@thecybernav.com",
          contactType: "customer support",
          areaServed: "EG",
          availableLanguage: ["en", "ar"],
        },
      },
      {
        "@type": "OnlineStore",
        "@id": `${APP_URL}/#store`,
        name: "thecybernav",
        description:
          "Curated lifestyle goods, shipped across Egypt. Pay on delivery, fast nationwide shipping.",
        url: APP_URL,
        email: "support@thecybernav.com",
        address: {
          "@type": "PostalAddress",
          addressLocality: "New Cairo",
          addressRegion: "Cairo",
          addressCountry: "EG",
        },
        priceRange: "$$",
        currenciesAccepted: ["EGP"],
        paymentAccepted: "Cash on Delivery, Online Card",
        areaServed: {
          "@type": "Country",
          name: "Egypt",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${APP_URL}/#website`,
        url: APP_URL,
        name: "thecybernav",
        description:
          "Curated lifestyle goods, shipped across Egypt.",
        publisher: { "@id": `${APP_URL}/#organization` },
        inLanguage: ["en", "ar"],
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * FAQ Page JSON-LD schema for the home page FAQ section.
 */
export function FaqJsonLd({
  faqs,
}: {
  faqs: { question: string; answer: string }[];
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * Article JSON-LD schema for blog posts.
 */
export function ArticleJsonLd({
  title,
  description,
  slug,
  datePublished,
}: {
  title: string;
  description: string;
  slug: string;
  datePublished: string;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url: `${APP_URL}/en/blog/${slug}`,
    datePublished,
    dateModified: datePublished,
    author: {
      "@type": "Organization",
      name: "thecybernav",
      url: APP_URL,
    },
    publisher: { "@id": `${APP_URL}/#organization` },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${APP_URL}/en/blog/${slug}`,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * BreadcrumbList JSON-LD schema for inner pages.
 */
export function BreadcrumbJsonLd({
  items,
}: {
  items: { name: string; url: string }[];
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
