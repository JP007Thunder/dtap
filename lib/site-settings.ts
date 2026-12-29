import { z } from "zod";
import { DEFAULT_PRICING, TIER_IDS, type PricingSettings } from "./pricing";
import { sanitizePlainText } from "./sanitize";

/**
 * Editable storefront settings, shared by the admin UI, API validation and
 * server-side rendering. Never import node-only modules here: client
 * components use the same types, schema and link helpers.
 */

export const POLICY_UPDATED = "27 December 2026";
export const SETTINGS_BODY_LIMIT_BYTES = 40_000;

export const BRAND_LOGO_MIMES = ["image/png", "image/jpeg", "image/svg+xml"] as const;
export type BrandLogoMime = (typeof BRAND_LOGO_MIMES)[number];

export interface BrandLogoMeta {
  mime: BrandLogoMime;
  ext: string;
  size: number;
  originalName: string;
  updatedAt: string;
  /** Path inside the public Supabase Storage bucket `site-assets`. */
  path?: string;
}

export interface SiteSettings {
  name: string;
  tagline: string;
  legalName: string;
  supportEmail: string;
  enterpriseEmail: string;
  grievanceEmail: string;
  phoneDisplay: string;
  /** Digits with country code, e.g. 919876543210. Used for wa.me links. */
  whatsappNumber: string;
  address: string;
  city: string;
  hours: string;
  gstin: string;
  /* Temporary / promotional content */
  announcementEnabled: boolean;
  announcementText: string;
  /** Site path (/#pricing) or full https:// URL. Empty means no link. */
  announcementHref: string;
  offerBadge: string;
  offerEyebrow: string;
  offerHeadline: string;
  offerHighlight: string;
  offerDescription: string;
  /** ISO-8601 end time. Empty means a rolling 48-hour timer per visitor. */
  offerEndsAt: string;
  /** Admin-editable pricing cards (name, tagline, badge, price, original price). */
  pricing: PricingSettings;
  logo: BrandLogoMeta | null;
}

export interface SiteConfig extends SiteSettings {
  url: string;
  policyUpdated: string;
  /** Versioned public URL for the uploaded brand logo, or null for the default mark. */
  logoUrl: string | null;
}

const envOfferEndsAt = (() => {
  const raw = process.env.NEXT_PUBLIC_OFFER_ENDS_AT?.trim() ?? "";
  if (!raw) return "";
  const parsed = Date.parse(raw);
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : "";
})();

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  name: "Aurum Tap",
  tagline: "One tap. Your world opens.",
  legalName: "Aurum Tap Technologies",
  supportEmail: "hello@aurumtap.in",
  enterpriseEmail: "sales@aurumtap.in",
  grievanceEmail: "grievance@aurumtap.in",
  phoneDisplay: "+91 90000 00000",
  whatsappNumber: "919000000000",
  address: "Bengaluru, Karnataka, India",
  city: "Bengaluru, Karnataka",
  hours: "Monday to Saturday, 10:00 AM – 7:00 PM IST",
  gstin: process.env.NEXT_PUBLIC_GSTIN || "Printed on your GST invoice",
  announcementEnabled: false,
  announcementText: "Free pan-India shipping on every launch order.",
  announcementHref: "/#pricing",
  offerBadge: "Flat 50% off live",
  offerEyebrow: "Limited time",
  offerHeadline: "FLAT 50% OFF",
  offerHighlight: "LAUNCH OFFER",
  offerDescription:
    "Lock in launch pricing before the timer runs out. Every card is custom printed, encoded and shipped free across India.",
  offerEndsAt: envOfferEndsAt,
  pricing: DEFAULT_PRICING,
  logo: null,
};

/* ───────────────────────────── Validation ───────────────────────────── */

const requiredPlain = (label: string, min: number, max: number) =>
  z
    .string({ required_error: `${label} is required.`, invalid_type_error: `${label} must be text.` })
    .trim()
    .max(max + 200, `${label} is too long.`)
    .transform(sanitizePlainText)
    .refine((value) => value.length >= min, `${label} must be at least ${min} characters.`)
    .refine((value) => value.length <= max, `${label} must be ${max} characters or fewer.`);

const optionalPlain = (label: string, max: number) =>
  z
    .string({ required_error: `${label} must be text.`, invalid_type_error: `${label} must be text.` })
    .trim()
    .max(max + 400, `${label} is too long.`)
    .transform(sanitizePlainText)
    .refine((value) => value.length <= max, `${label} must be ${max} characters or fewer.`);

const emailField = (label: string) =>
  z
    .string({ required_error: `${label} is required.`, invalid_type_error: `${label} must be text.` })
    .trim()
    .toLowerCase()
    .max(120, `${label} is too long.`)
    .email(`Enter a valid ${label.toLowerCase()}.`);

function isSafeHref(value: string): boolean {
  if (!value) return true;
  if (/[\s<>"']/.test(value)) return false;
  if (value.startsWith("/")) return !value.startsWith("//") && !value.startsWith("/\\");
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && Boolean(parsed.hostname) && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

const MIN_OFFER_TIME = Date.UTC(2024, 0, 1);
const MAX_OFFER_TIME = Date.UTC(2100, 0, 1);

const offerEndsAtSchema = z
  .string({ required_error: "Countdown end time must be text.", invalid_type_error: "Countdown end time must be text." })
  .trim()
  .max(40, "Countdown end time is too long.")
  .refine(
    (value) => {
      if (value === "") return true;
      const ms = Date.parse(value);
      return Number.isFinite(ms) && ms >= MIN_OFFER_TIME && ms <= MAX_OFFER_TIME;
    },
    "Enter a valid countdown end date and time, or leave it blank.",
  )
  .transform((value) => (value === "" ? "" : new Date(value).toISOString()));

const priceAmount = (label: string) =>
  z
    .number({ required_error: `${label} is required.`, invalid_type_error: `${label} must be a whole number.` })
    .int(`${label} must be a whole number.`)
    .min(1, `${label} must be at least ₹1.`)
    .max(500000, `${label} must be ₹5,00,000 or less.`);

const pricingCardSchema = z
  .object({
    name: requiredPlain("Card name", 2, 40),
    tagline: requiredPlain("Card short line", 2, 90),
    badge: optionalPlain("Card badge", 24),
    price: priceAmount("Price"),
    originalPrice: priceAmount("Original price"),
  })
  .strict()
  .superRefine((card, ctx) => {
    if (card.originalPrice < card.price) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["originalPrice"],
        message: "Original price must be the same as or higher than the price. Set both equal for no discount.",
      });
    }
  });

const pricingSchema = z
  .object({
    personal: pricingCardSchema,
    business: pricingCardSchema,
    signature: pricingCardSchema,
  })
  .strict();

export const siteSettingsInputSchema = z
  .object({
    name: requiredPlain("Website name", 2, 40),
    tagline: requiredPlain("Tagline", 2, 90),
    legalName: requiredPlain("Legal business name", 2, 90),
    supportEmail: emailField("Support email"),
    enterpriseEmail: emailField("Sales email"),
    grievanceEmail: emailField("Grievance email"),
    phoneDisplay: z
      .string({ required_error: "Phone number is required.", invalid_type_error: "Phone number must be text." })
      .trim()
      .max(20, "Phone number is too long.")
      .transform(sanitizePlainText)
      .refine((value) => {
        const digits = value.replace(/\D/g, "");
        return digits.length >= 7 && digits.length <= 15 && /^[+0-9()\s.-]+$/.test(value);
      }, "Enter a valid phone number with 7 to 15 digits, for example +91 98765 43210."),
    whatsappNumber: z
      .string({ required_error: "WhatsApp number is required.", invalid_type_error: "WhatsApp number must be text." })
      .trim()
      .max(24, "WhatsApp number is too long.")
      .transform((value) => value.replace(/[\s\-().+]/g, ""))
      .transform((value) => {
        if (/^0[6-9]\d{9}$/.test(value)) return `91${value.slice(1)}`;
        if (/^[6-9]\d{9}$/.test(value)) return `91${value}`;
        return value;
      })
      .refine(
        (value) => /^[1-9]\d{9,14}$/.test(value),
        "Enter a valid WhatsApp number with country code, for example 919876543210.",
      ),
    address: requiredPlain("Business address", 3, 160),
    city: requiredPlain("City and state", 2, 80),
    hours: requiredPlain("Support hours", 3, 90),
    gstin: requiredPlain("GSTIN / invoice note", 3, 60),
    announcementEnabled: z.boolean({ invalid_type_error: "Announcement switch must be on or off." }),
    announcementText: optionalPlain("Announcement text", 160),
    announcementHref: z
      .string({ required_error: "Announcement link must be text.", invalid_type_error: "Announcement link must be text." })
      .trim()
      .max(200, "Announcement link is too long.")
      .refine(isSafeHref, "Enter a site path like /#pricing or a full https:// link, or leave it blank."),
    offerBadge: requiredPlain("Offer badge", 2, 48),
    offerEyebrow: requiredPlain("Offer eyebrow", 2, 32),
    offerHeadline: requiredPlain("Offer headline", 2, 56),
    offerHighlight: requiredPlain("Offer highlight", 2, 56),
    offerDescription: requiredPlain("Offer description", 5, 240),
    offerEndsAt: offerEndsAtSchema,
    pricing: pricingSchema,
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.announcementEnabled && data.announcementText.length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["announcementText"],
        message: "Add announcement text, or turn the announcement bar off.",
      });
    }
  });

export type SiteSettingsInput = z.output<typeof siteSettingsInputSchema>;

const EDITABLE_KEYS = [
  "name",
  "tagline",
  "legalName",
  "supportEmail",
  "enterpriseEmail",
  "grievanceEmail",
  "phoneDisplay",
  "whatsappNumber",
  "address",
  "city",
  "hours",
  "gstin",
  "announcementEnabled",
  "announcementText",
  "announcementHref",
  "offerBadge",
  "offerEyebrow",
  "offerHeadline",
  "offerHighlight",
  "offerDescription",
  "offerEndsAt",
  "pricing",
] as const satisfies readonly (keyof SiteSettingsInput)[];

/** True when every tier in the pricing record exists. Used by the settings store. */
export function hasFullPricing(value: unknown): value is PricingSettings {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return TIER_IDS.every((id) => Boolean(record[id]) && typeof record[id] === "object");
}

/** Pick only the editable fields (drops logo metadata, URL and other computed fields). */
export function editableSettingsFrom(settings: SiteSettings | SiteConfig): SiteSettingsInput {
  const picked: Record<string, unknown> = {};
  for (const key of EDITABLE_KEYS) picked[key] = settings[key];
  return picked as unknown as SiteSettingsInput;
}

/* ───────────────────────── Helpers & conversion ───────────────────────── */

export function logoUrlFor(logo: BrandLogoMeta | null): string | null {
  if (!logo?.path) return null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/$/, "");
  if (!base) return null;
  const version = Date.parse(logo.updatedAt);
  return `${base}/storage/v1/object/public/site-assets/${logo.path}?v=${
    Number.isFinite(version) ? version : encodeURIComponent(logo.updatedAt)
  }`;
}

export function toSiteConfig(settings: SiteSettings): SiteConfig {
  return {
    ...settings,
    url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3002").replace(/\/$/, ""),
    policyUpdated: POLICY_UPDATED,
    logoUrl: logoUrlFor(settings.logo),
  };
}

/** Build a WhatsApp click-to-chat link with a pre-filled message. */
export function whatsappLinkFor(number: string, message: string): string {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Build a mailto link with a subject and plain-text body. */
export function mailtoLink(to: string, subject: string, body: string): string {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
