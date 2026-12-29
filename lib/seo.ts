import type { Metadata } from "next";
import { TIER_ORDER, resolveProducts } from "./pricing";
import type { SiteConfig } from "./site-settings";

/**
 * Shared SEO helpers: canonical/social metadata and Schema.org JSON-LD graphs.
 * Everything is generated from live admin settings so a brand change also
 * updates titles, structured data, sitemap and preview image URLs.
 */

export type JsonLdGraph = {
  "@context": "https://schema.org";
  "@graph": Record<string, unknown>[];
};

export function absoluteUrl(config: SiteConfig, path: string): string {
  if (!path || path === "/") return `${config.url}/`;
  return `${config.url}${path.startsWith("/") ? path : `/${path}`}`;
}

export const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Custom NFC smart cards for India",
};

/** Build consistent per-page metadata with canonical URL, Open Graph and Twitter tags. */
export function pageMetadata(
  config: SiteConfig,
  options: { title: string; description: string; path: string; type?: "website" | "article" },
): Metadata {
  const fullTitle = `${options.title} · ${config.name}`;
  const ogImage = { ...DEFAULT_OG_IMAGE, alt: `${config.name} — ${config.tagline}` };
  return {
    title: options.title,
    description: options.description,
    alternates: { canonical: options.path },
    openGraph: {
      type: options.type ?? "website",
      locale: "en_IN",
      url: absoluteUrl(config, options.path),
      siteName: config.name,
      title: fullTitle,
      description: options.description,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: options.description,
      images: [ogImage.url],
    },
  };
}

/* ───────────────────────────── JSON-LD nodes ───────────────────────────── */

const ORG_ID = "#organization";
const WEBSITE_ID = "#website";

export function organizationNode(config: SiteConfig): Record<string, unknown> {
  return {
    "@type": "Organization",
    "@id": `${config.url}/${ORG_ID}`,
    name: config.name,
    legalName: config.legalName,
    url: `${config.url}/`,
    ...(config.logoUrl ? { logo: { "@type": "ImageObject", url: absoluteUrl(config, config.logoUrl) } } : {}),
    description: `${config.name} designs and prints custom NFC smart cards in India. One tap shares a website, Google reviews, WhatsApp, social links or a digital menu.`,
    email: config.supportEmail,
    telephone: config.phoneDisplay,
    address: {
      "@type": "PostalAddress",
      streetAddress: config.address,
      addressLocality: config.city,
      addressCountry: "IN",
    },
    areaServed: { "@type": "Country", name: "India" },
    knowsLanguage: ["en-IN", "hi-IN"],
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: config.supportEmail,
        telephone: config.phoneDisplay,
        areaServed: "IN",
        availableLanguage: ["English", "Hindi"],
        description: `Support hours: ${config.hours}`,
      },
      {
        "@type": "ContactPoint",
        contactType: "sales",
        email: config.enterpriseEmail,
        areaServed: "IN",
        availableLanguage: ["English", "Hindi"],
      },
      {
        "@type": "ContactPoint",
        contactType: "grievance officer",
        email: config.grievanceEmail,
        areaServed: "IN",
        availableLanguage: ["English", "Hindi"],
      },
    ],
  };
}

export function websiteNode(config: SiteConfig): Record<string, unknown> {
  return {
    "@type": "WebSite",
    "@id": `${config.url}/${WEBSITE_ID}`,
    url: `${config.url}/`,
    name: config.name,
    description: `${config.name} — custom-printed NFC smart cards for professionals and businesses in India.`,
    inLanguage: "en-IN",
    publisher: { "@id": `${config.url}/${ORG_ID}` },
  };
}

export function productListSchema(config: SiteConfig): Record<string, unknown> {
  return {
    "@type": "ItemList",
    "@id": `${config.url}/#products`,
    name: `${config.name} NFC card plans`,
    numberOfItems: TIER_ORDER.length,
    itemListElement: TIER_ORDER.map((tierId, index) => {
      const product = resolveProducts(config.pricing)[tierId];
      return {
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Product",
          name: product.name,
          description: product.tagline,
          category: "NFC smart card",
          brand: { "@type": "Brand", name: config.name },
          offers: {
            "@type": "Offer",
            price: product.price,
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
            url: `${config.url}/#pricing`,
            seller: { "@id": `${config.url}/${ORG_ID}` },
            description: product.bestFor,
          },
        },
      };
    }),
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

/** Plain-text FAQ answers used for structured data (mirrors the on-page FAQ in components/home/FAQ.tsx). */
export function faqContent(brandName: string): FaqItem[] {
  void brandName;
  return [
    {
      question: "Which phones work with NFC cards?",
      answer:
        "Any iPhone 7 or newer and most Android phones with NFC switched on. The screen must be on and unlocked. No app or pairing is needed.",
    },
    {
      question: "How do I set up my profile?",
      answer:
        "After checkout, we message you on WhatsApp or email to collect your links and logo. We build your tap page, send a proof, then print your card.",
    },
    {
      question: "Can I change my links later?",
      answer:
        "Yes. Link updates are free for life. Change your offer, number, menu or website anytime. The same card keeps working.",
    },
    {
      question: "How long does delivery take?",
      answer:
        "We dispatch in 2–3 business days after you approve the proof. Delivery takes 4–7 days in metro cities and 7–10 days elsewhere in India.",
    },
    {
      question: "What if my card is defective?",
      answer:
        "Every chip has a 12-month warranty. Defective cards are replaced. Custom-printed cards cannot be returned for a change of mind.",
    },
  ];
}

export function faqPageNode(config: SiteConfig): Record<string, unknown> {
  return {
    "@type": "FAQPage",
    "@id": `${config.url}/#faq`,
    mainEntity: faqContent(config.name).map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function affiliateFaqNode(config: SiteConfig): Record<string, unknown> {
  const items: FaqItem[] = [
    {
      question: "What counts as a confirmed order?",
      answer:
        "An order is confirmed when payment is captured and the order is not cancelled or refunded within 24 hours. Commission is then released automatically — UPI within minutes, bank transfer within 1 business day.",
    },
    {
      question: "Which orders earn commission?",
      answer:
        "Personal, Business and Signature cards bought through your link or code. Self-referrals, refunded or cancelled orders, and bulk or enterprise deals negotiated by our team do not qualify unless approved in writing.",
    },
    {
      question: "What are the KYC, tax and statement rules?",
      answer:
        "Complete a one-time PAN/KYC before your first payout. TDS applies where required by law. Every payout is itemised in your dashboard and a statement is emailed to you.",
    },
    {
      question: "What are the partner conduct rules?",
      answer:
        "No spam, misleading claims, bid-on-brand ads or fake orders. Commission rates may be revised with 30 days' notice, and partners who break the rules may be removed.",
    },
    {
      question: "How much commission does the affiliate program pay?",
      answer:
        "A flat ₹300 per confirmed order for Personal, Business and Signature cards. There are no commission tiers or caps.",
    },
  ];
  return {
    "@type": "FAQPage",
    "@id": `${absoluteUrl(config, "/affiliate")}#faq`,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function webPageNode(
  config: SiteConfig,
  options: { title: string; description: string; path: string; type?: string },
): Record<string, unknown> {
  const url = absoluteUrl(config, options.path);
  return {
    "@type": options.type ?? "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: `${options.title} · ${config.name}`,
    description: options.description,
    inLanguage: "en-IN",
    isPartOf: { "@id": `${config.url}/${WEBSITE_ID}` },
    about: { "@id": `${config.url}/${ORG_ID}` },
    dateModified: config.policyUpdated ? new Date(`${config.policyUpdated} UTC`).toISOString().slice(0, 10) : undefined,
  };
}

export function breadcrumbNode(
  config: SiteConfig,
  trail: Array<{ name: string; path: string }>,
): Record<string, unknown> {
  const lastPath = trail[trail.length - 1]?.path ?? "/";
  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(config, lastPath)}#breadcrumb`,
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(config, crumb.path),
    })),
  };
}

function graph(nodes: Array<Record<string, unknown>>): JsonLdGraph {
  return { "@context": "https://schema.org", "@graph": nodes };
}

export function homeStructuredData(config: SiteConfig): JsonLdGraph {
  return graph([
    organizationNode(config),
    websiteNode(config),
    webPageNode(config, {
      title: "Custom NFC Smart Cards for India",
      description: `Custom-printed NFC smart cards by ${config.name}. Share your website, Google reviews, WhatsApp, socials or digital menu in one tap.`,
      path: "/",
    }),
    productListSchema(config),
    faqPageNode(config),
  ]);
}

export function contactStructuredData(config: SiteConfig): JsonLdGraph {
  const description = `Contact ${config.name} support on email or WhatsApp, reach our enterprise team for bulk cards, and find our grievance officer and GST-ready invoice details.`;
  return graph([
    organizationNode(config),
    webPageNode(config, { title: "Contact & Business Compliance", description, path: "/contact", type: "ContactPage" }),
    breadcrumbNode(config, [
      { name: "Home", path: "/" },
      { name: "Contact", path: "/contact" },
    ]),
  ]);
}

export function affiliateStructuredData(config: SiteConfig): JsonLdGraph {
  const description = `Promote ${config.name} smart NFC cards and earn ₹300 on every confirmed order. Use the earnings calculator and apply to join the partner program.`;
  return graph([
    organizationNode(config),
    webPageNode(config, {
      title: "Affiliate Program — Earn Passive Commission",
      description,
      path: "/affiliate",
      type: "WebPage",
    }),
    breadcrumbNode(config, [
      { name: "Home", path: "/" },
      { name: "Affiliate Program", path: "/affiliate" },
    ]),
    affiliateFaqNode(config),
  ]);
}

export function legalStructuredData(
  config: SiteConfig,
  options: { title: string; description: string; path: string; crumb: string },
): JsonLdGraph {
  return graph([
    organizationNode(config),
    webPageNode(config, { title: options.title, description: options.description, path: options.path }),
    breadcrumbNode(config, [
      { name: "Home", path: "/" },
      { name: options.crumb, path: options.path },
    ]),
  ]);
}
