/**
 * Single source of truth for prices, tiers and finishes.
 *
 * SECURITY: Prices live in the admin settings (Supabase `site_settings`) and are
 * read by the payments Edge Function (supabase/functions/payments) to calculate
 * every order amount. The browser only sends a tier id, so changing a price in
 * DevTools or editing the request body cannot change what is charged.
 */

export const TIER_IDS = ["personal", "business", "signature"] as const;
export type TierId = (typeof TIER_IDS)[number];

export const FINISH_IDS = ["matte", "metal", "bamboo"] as const;
export type FinishId = (typeof FINISH_IDS)[number];

export interface Product {
  id: TierId;
  name: string;
  shortName: string;
  tagline: string;
  /** Launch offer price in Indian Rupees (authoritative, server-side). */
  price: number;
  /** Pre-offer price in Indian Rupees, shown struck through. */
  originalPrice: number;
  badge?: string;
  highlights: string[];
  bestFor: string;
}

export const PRODUCTS: Record<TierId, Product> = {
  personal: {
    id: "personal",
    name: "Personal NFC Card",
    shortName: "Personal",
    tagline: "Your digital business card, in one tap.",
    price: 1500,
    originalPrice: 3000,
    bestFor: "Professionals, freelancers & creators",
    highlights: [
      "One-tap digital business card",
      "Contact vCard save — no typing",
      "Social media & portfolio links",
      "Free lifetime profile updates",
      "Premium matte custom print",
    ],
  },
  business: {
    id: "business",
    name: "Business NFC Card",
    shortName: "Business",
    tagline: "Turn every counter into a growth channel.",
    price: 1000,
    originalPrice: 2000,
    badge: "Most popular",
    bestFor: "Shops, cafés, clinics & studios",
    highlights: [
      "Instant Google Review booster link",
      "WhatsApp chat trigger",
      "Digital menu / catalogue link",
      "UPI, website & social links",
      "Free lifetime profile updates",
      "Free pan-India shipping",
    ],
  },
  signature: {
    id: "signature",
    name: "Custom Signature NFC Card",
    shortName: "Signature",
    tagline: "A bespoke piece of your brand.",
    price: 1800,
    originalPrice: 3600,
    badge: "Bespoke",
    bestFor: "Founders, luxury brands & studios",
    highlights: [
      "Bespoke full-bleed artwork & branding",
      "Custom QR + NFC dual technology",
      "Priority graphic design review",
      "Premium scratch-resistant finish",
      "Free lifetime profile updates",
      "Free pan-India shipping",
    ],
  },
};

export const TIER_ORDER: TierId[] = ["personal", "business", "signature"];

/* ───────────────────── Admin-editable pricing cards ───────────────────── */

/** The fields an admin can change for each pricing card on the website. */
export interface PricingCardSettings {
  name: string;
  tagline: string;
  /** Empty string hides the badge on the card. */
  badge: string;
  price: number;
  originalPrice: number;
}

export type PricingSettings = Record<TierId, PricingCardSettings>;

export const DEFAULT_PRICING: PricingSettings = {
  personal: {
    name: PRODUCTS.personal.name,
    tagline: PRODUCTS.personal.tagline,
    badge: PRODUCTS.personal.badge ?? "",
    price: PRODUCTS.personal.price,
    originalPrice: PRODUCTS.personal.originalPrice,
  },
  business: {
    name: PRODUCTS.business.name,
    tagline: PRODUCTS.business.tagline,
    badge: PRODUCTS.business.badge ?? "",
    price: PRODUCTS.business.price,
    originalPrice: PRODUCTS.business.originalPrice,
  },
  signature: {
    name: PRODUCTS.signature.name,
    tagline: PRODUCTS.signature.tagline,
    badge: PRODUCTS.signature.badge ?? "",
    price: PRODUCTS.signature.price,
    originalPrice: PRODUCTS.signature.originalPrice,
  },
};

/**
 * Combine the saved admin pricing with the static card details (highlights,
 * finish names). Use this everywhere instead of reading PRODUCTS directly so
 * prices edited in /admin apply to the storefront, checkout, SEO and feeds.
 */
export function resolveProducts(pricing?: Partial<PricingSettings> | null): Record<TierId, Product> {
  const resolved = {} as Record<TierId, Product>;
  for (const id of TIER_IDS) {
    const base = PRODUCTS[id];
    const custom = pricing?.[id];
    const price = typeof custom?.price === "number" && custom.price > 0 ? custom.price : base.price;
    const originalPrice =
      typeof custom?.originalPrice === "number" && custom.originalPrice >= price ? custom.originalPrice : base.originalPrice;
    const badge = typeof custom?.badge === "string" ? custom.badge.trim() : base.badge;
    resolved[id] = {
      ...base,
      name: custom?.name?.trim() || base.name,
      tagline: custom?.tagline?.trim() || base.tagline,
      badge: badge ? badge : undefined,
      price,
      originalPrice: Math.max(originalPrice, price),
    };
  }
  return resolved;
}

export interface FinishOption {
  id: FinishId;
  name: string;
  note: string;
  swatch: string;
}

export const FINISHES: FinishOption[] = [
  {
    id: "matte",
    name: "Matte White PVC",
    note: "Soft-touch white card with blue accents",
    swatch: "linear-gradient(135deg, #ffffff 0%, #eaf4fe 55%, #2a9df4 100%)",
  },
  {
    id: "metal",
    name: "Brushed Metal",
    note: "Laser-etched steel with a cool sheen",
    swatch: "linear-gradient(135deg, #e7e4dc 0%, #96938c 45%, #d0cdc5 65%, #74716b 100%)",
  },
  {
    id: "bamboo",
    name: "Bamboo",
    note: "Warm natural grain, lightweight feel",
    swatch: "linear-gradient(135deg, #d7a86c 0%, #a46f39 55%, #7b5029 100%)",
  },
];

/** Flat partner commission per confirmed, paid and non-refunded card order. */
export const AFFILIATE_COMMISSION_PER_CARD = 300;
export const AFFILIATE_MIN_CARDS = 5;
export const AFFILIATE_MAX_CARDS = 200;

export function getProduct(tier: string | null | undefined): Product | undefined {
  if (!tier) return undefined;
  return (PRODUCTS as Record<string, Product | undefined>)[tier];
}

export function getFinish(id: FinishId): FinishOption {
  return FINISHES.find((f) => f.id === id) ?? FINISHES[0];
}

/** Formats whole rupees in the Indian numbering system (e.g. ₹1,50,000). */
export function formatINR(amount: number): string {
  return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount)}`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-IN").format(value);
}

export function savingsFor(product: Product): number {
  return Math.max(0, product.originalPrice - product.price);
}

export function discountPercent(product: Product): number {
  if (product.originalPrice <= product.price || product.originalPrice <= 0) return 0;
  return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
}
