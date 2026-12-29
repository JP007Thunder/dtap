import { mergeSiteSettings } from "@/lib/settings-merge";
import { validateLogoFile } from "@/lib/logo-rules";
import {
  DEFAULT_SITE_SETTINGS,
  type BrandLogoMeta,
  type BrandLogoMime,
  type SiteSettings,
  type SiteSettingsInput,
} from "@/lib/site-settings";
import { supabaseBrowser } from "./client";

/**
 * Site settings, brand logo and customer-logo storage on Supabase.
 *
 * - Public read: `site_settings` row id=1 (RLS policy: select for everyone).
 * - Admin write: upsert on `site_settings`, upload to `site-assets` bucket.
 *   Both require a signed-in Supabase Auth user (RLS policy: authenticated).
 * - Customer logos: `customer-logos` bucket, upload allowed for the public,
 *   reading allowed only for the signed-in admin.
 */

const SETTINGS_TABLE = "site_settings";
const SETTINGS_ID = 1;
export const BRAND_BUCKET = "site-assets";
export const CUSTOMER_LOGO_BUCKET = "customer-logos";

export class SettingsError extends Error {
  unauthorized: boolean;
  constructor(message: string, unauthorized = false) {
    super(message);
    this.name = "SettingsError";
    this.unauthorized = unauthorized;
  }
}

function isUnauthorizedDbError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const record = error as { code?: string; message?: string; status?: number };
  if (record.status === 401 || record.status === 403) return true;
  if (record.code === "42501" || record.code === "PGRST301" || record.code === "PGRST302") return true;
  const message = (record.message ?? "").toLowerCase();
  return message.includes("row-level security") || message.includes("jwt") || message.includes("not authorized");
}

function dbError(error: unknown, fallback: string): SettingsError {
  const record = error as { message?: string } | null;
  if (isUnauthorizedDbError(error)) {
    return new SettingsError("Your admin session has expired. Sign in again.", true);
  }
  return new SettingsError(record?.message ? `${fallback} (${record.message})` : fallback);
}

function defaults(): SiteSettings {
  return { ...DEFAULT_SITE_SETTINGS, logo: null };
}

/** Read the live settings from Supabase. Falls back to defaults on any error. */
export async function loadSiteSettings(): Promise<SiteSettings> {
  const supabase = supabaseBrowser();
  if (!supabase) return defaults();
  try {
    const { data, error } = await supabase
      .from(SETTINGS_TABLE)
      .select("data")
      .eq("id", SETTINGS_ID)
      .maybeSingle();
    if (error || !data || typeof data.data !== "object" || data.data === null) return defaults();
    return mergeSiteSettings(data.data);
  } catch {
    return defaults();
  }
}

async function requireClient() {
  const supabase = supabaseBrowser();
  if (!supabase) {
    throw new SettingsError(
      "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, then rebuild the site.",
    );
  }
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new SettingsError("Your admin session has expired. Sign in again.", true);
  return supabase;
}

/** Save the editable settings (admin only). The brand logo metadata is kept as sent. */
export async function saveSiteSettings(input: SiteSettingsInput, logo: BrandLogoMeta | null): Promise<SiteSettings> {
  const supabase = await requireClient();
  const data = { ...input, logo };
  const { data: row, error } = await supabase
    .from(SETTINGS_TABLE)
    .upsert({ id: SETTINGS_ID, data, updated_at: new Date().toISOString() }, { onConflict: "id" })
    .select("data")
    .single();
  if (error) throw dbError(error, "Could not save your changes.");
  return mergeSiteSettings(row?.data ?? data);
}

/** Update only the brand logo metadata, keeping the saved editable settings. */
export async function updateBrandLogo(logo: BrandLogoMeta | null): Promise<SiteSettings> {
  const supabase = await requireClient();
  const { data: currentRow, error: readError } = await supabase
    .from(SETTINGS_TABLE)
    .select("data")
    .eq("id", SETTINGS_ID)
    .maybeSingle();
  if (readError) throw dbError(readError, "Could not read your settings.");

  const current =
    currentRow?.data && typeof currentRow.data === "object" ? (currentRow.data as Record<string, unknown>) : {};
  const data = { ...current, logo };
  const { data: row, error } = await supabase
    .from(SETTINGS_TABLE)
    .upsert({ id: SETTINGS_ID, data, updated_at: new Date().toISOString() }, { onConflict: "id" })
    .select("data")
    .single();
  if (error) throw dbError(error, "Could not save the logo.");
  return mergeSiteSettings(row?.data ?? data);
}

/** Upload the brand logo to public storage and point the settings at it. */
export async function uploadBrandLogo(file: File): Promise<SiteSettings> {
  const validationError = await validateLogoFile(file);
  if (validationError) throw new SettingsError(validationError);

  const supabase = await requireClient();
  const previous = await loadSiteSettings();

  const rawExt = (file.name.split(".").pop() ?? "png").toLowerCase();
  const ext = rawExt === "jpeg" ? "jpg" : rawExt;
  const path = `brand/logo-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(BRAND_BUCKET)
    .upload(path, file, { cacheControl: "31536000", upsert: false, contentType: file.type });
  if (uploadError) throw dbError(uploadError, "Could not upload the logo.");

  const logo: BrandLogoMeta = {
    mime: file.type as BrandLogoMime,
    ext,
    size: file.size,
    originalName: file.name.replace(/^.*[\\/]/, "").slice(0, 100) || `logo.${ext}`,
    updatedAt: new Date().toISOString(),
    path,
  };

  try {
    const saved = await updateBrandLogo(logo);
    const oldPath = previous.logo?.path;
    if (oldPath && oldPath !== path) {
      await supabase.storage.from(BRAND_BUCKET).remove([oldPath]).catch(() => undefined);
    }
    return saved;
  } catch (error) {
    await supabase.storage.from(BRAND_BUCKET).remove([path]).catch(() => undefined);
    throw error;
  }
}

/** Remove the custom brand logo (and its stored file) so the default mark shows again. */
export async function removeBrandLogo(): Promise<SiteSettings> {
  const supabase = await requireClient();
  const previous = await loadSiteSettings();
  const saved = await updateBrandLogo(null);
  const oldPath = previous.logo?.path;
  if (oldPath) {
    await supabase.storage.from(BRAND_BUCKET).remove([oldPath]).catch(() => undefined);
  }
  return saved;
}

function randomHex(bytes: number): string {
  const values = new Uint8Array(bytes);
  crypto.getRandomValues(values);
  return Array.from(values, (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Upload a customer logo for print (no sign-in needed). Returns a 32-character
 * upload reference stored with the order. The bucket is private; the admin and
 * the payment function can read it with the service role.
 */
export async function uploadCustomerLogo(file: File): Promise<string> {
  const validationError = await validateLogoFile(file);
  if (validationError) throw new Error(validationError);

  const supabase = supabaseBrowser();
  if (!supabase) throw new Error("Uploads are not configured yet. Please contact support.");

  const rawExt = (file.name.split(".").pop() ?? "png").toLowerCase();
  const ext = rawExt === "jpeg" ? "jpg" : rawExt;
  const uploadId = randomHex(16);
  const { error } = await supabase.storage
    .from(CUSTOMER_LOGO_BUCKET)
    .upload(`${uploadId}.${ext}`, file, { cacheControl: "3600", upsert: false, contentType: file.type });
  if (error) throw new Error("We could not upload your logo. Please try another file.");
  return uploadId;
}
