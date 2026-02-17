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
        "@type": "LocalBusiness",
        "@id": `${APP_URL}/#localbusiness`,
        name: "thecybernav",
        description:
          "Egypt's premier industrial 3D printing partner. Instant automated quotes, FDM and resin printing, fast delivery nationwide.",
        url: APP_URL,
        telephone: null,
        email: "support@thecybernav.com",
        address: {
          "@type": "PostalAddress",
          addressLocality: "New Cairo",
          addressRegion: "Cairo",
          addressCountry: "EG",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: 30.0300,
          longitude: 31.4800,
        },
        openingHoursSpecification: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Sunday",
          ],
          opens: "09:00",
          closes: "22:00",
        },
        priceRange: "EGP",
        currenciesAccepted: "EGP",
        paymentAccepted: "Cash, Vodafone Cash, Bank Transfer",
        areaServed: {
          "@type": "Country",
          name: "Egypt",
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "3D Printing Services",
          itemListElement: [
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "FDM 3D Printing",
                description:
                  "Industrial FDM 3D printing with PLA+, ABS, PETG, and PETG-CF materials.",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Instant Online Quote",
                description:
                  "Upload your STL file and get an automated price in seconds.",
              },
            },
          ],
        },
      },
      {
        "@type": "WebSite",
        "@id": `${APP_URL}/#website`,
        url: APP_URL,
        name: "thecybernav",
        description:
          "Instant 3D printing quotes and ordering platform in Egypt.",
        publisher: { "@id": `${APP_URL}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${APP_URL}/en/quote`,
          },
          "query-input": "required name=search_term_string",
        },
        inLanguage: ["en", "ar", "fr", "de", "es", "ru", "zh"],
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
 * Service JSON-LD schema for the services/capabilities page.
 */
export function ServiceJsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "3D Printing",
    provider: { "@id": `${APP_URL}/#organization` },
    areaServed: {
      "@type": "Country",
      name: "Egypt",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "3D Printing Services",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "FDM 3D Printing",
            description:
              "Fused Deposition Modeling using PLA+, ABS+, PETG, and PETG-CF. Ideal for functional prototypes and end-use parts.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Resin 3D Printing",
            description:
              "High-detail resin printing for miniatures, dental models, and intricate designs.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Post-Processing",
            description:
              "Sanding, priming, painting, and surface finishing for professional-grade results.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Custom 3D Modeling",
            description:
              "Professional CAD modeling and design-for-manufacturing optimization.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Volume Production",
            description:
              "Batch and volume 3D printing for businesses and manufacturers.",
          },
        },
      ],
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
