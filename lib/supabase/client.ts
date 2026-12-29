import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Browser Supabase client for the static storefront.
 *
 * Only the public project URL and the public "anon" key are used here. Both are
 * safe to ship to the browser; row-level security in supabase/schema.sql decides
 * what the anon and authenticated roles may read and write.
 */
export const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/$/, "");
export const SUPABASE_ANON_KEY = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

/** True when both public Supabase values are present at build time. */
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let cached: SupabaseClient | null = null;

/** Returns a shared browser client, or null when Supabase env values are missing. */
export function supabaseBrowser(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (cached) return cached;
  cached = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      storageKey: "aurum-admin-auth",
    },
    global: {
      headers: { "x-application-name": "aurum-tap" },
    },
  });
  return cached;
}
