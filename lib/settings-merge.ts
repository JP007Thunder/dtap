import { DEFAULT_PRICING, TIER_IDS } from "./pricing";
import {
  BRAND_LOGO_MIMES,
  DEFAULT_SITE_SETTINGS,
  siteSettingsInputSchema,
  type BrandLogoMeta,
  type BrandLogoMime,
  type SiteSettings,
} from "./site-settings";

/**
 * Client-safe merging of the stored site settings JSON with current defaults.
 * Unknown or missing keys fall back to defaults so older saved rows (and an
 * empty "{}" row) still load and pass validation.
 */

function cloneDefaults(): SiteSettings {
  return { ...DEFAULT_SITE_SETTINGS, pricing: { ...DEFAULT_PRICING }, logo: null };
}

function mergeStoredPricing(raw: unknown): Record<string, unknown> {
  const source = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const merged: Record<string, unknown> = {};
  for (const id of TIER_IDS) {
    const fallback = DEFAULT_PRICING[id];
    const value = source[id];
    merged[id] = value && typeof value === "object" ? { ...fallback, ...(value as Record<string, unknown>) } : { ...fallback };
  }
  return merged;
}

function parseLogoMeta(raw: unknown): BrandLogoMeta | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Record<string, unknown>;
  if (typeof value.mime !== "string" || !(BRAND_LOGO_MIMES as readonly string[]).includes(value.mime)) return null;
  if (typeof value.ext !== "string" || !/^(png|jpg|jpeg|svg)$/i.test(value.ext)) return null;
  if (typeof value.size !== "number" || !Number.isFinite(value.size) || value.size <= 0) return null;
  if (typeof value.updatedAt !== "string" || !Number.isFinite(Date.parse(value.updatedAt))) return null;
  if (typeof value.originalName !== "string") return null;
  const path =
    typeof value.path === "string" && /^[A-Za-z0-9/_.\-]+$/.test(value.path) && !value.path.includes("..")
      ? value.path
      : undefined;
  return {
    mime: value.mime as BrandLogoMime,
    ext: value.ext.toLowerCase(),
    size: value.size,
    originalName: value.originalName.slice(0, 100),
    updatedAt: new Date(value.updatedAt).toISOString(),
    ...(path ? { path } : {}),
  };
}

/** Turn the stored `data` JSON from Supabase into validated SiteSettings. */
export function mergeSiteSettings(raw: unknown): SiteSettings {
  if (!raw || typeof raw !== "object") return cloneDefaults();
  const record = raw as Record<string, unknown>;
  const merged: Record<string, unknown> = {};

  for (const key of Object.keys(DEFAULT_SITE_SETTINGS)) {
    if (key === "logo") continue;
    if (key === "pricing") {
      merged[key] = mergeStoredPricing(record[key]);
      continue;
    }
    const fallback = DEFAULT_SITE_SETTINGS[key as keyof SiteSettings];
    const value = record[key];
    merged[key] = typeof value === typeof fallback ? value : fallback;
  }

  const logo = parseLogoMeta(record.logo);
  const checked = siteSettingsInputSchema.safeParse(merged);
  if (!checked.success) {
    const issue = checked.error.issues[0];
    throw new Error(
      `Stored site settings do not pass validation${issue ? ` (${issue.path.join(".")}: ${issue.message})` : ""}.`,
    );
  }
  return { ...checked.data, logo };
}
