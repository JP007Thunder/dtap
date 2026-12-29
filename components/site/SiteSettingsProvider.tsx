"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { isSupabaseConfigured, supabaseBrowser } from "@/lib/supabase/client";
import { loadSiteSettings } from "@/lib/supabase/settings";
import { toSiteConfig, type SiteConfig } from "@/lib/site-settings";

const SiteSettingsContext = createContext<SiteConfig | null>(null);

/**
 * Makes admin-managed settings available to every client component.
 *
 * The static build starts with the default settings, then loads the live row
 * from Supabase. It refreshes on window focus, on the custom
 * "aurum:settings-updated" event (sent by the admin panel) and on Supabase
 * Realtime changes, so a save in /admin appears without a rebuild.
 */
export function SiteSettingsProvider({ settings: initialSettings, children }: { settings: SiteConfig; children: ReactNode }) {
  const [settings, setSettings] = useState<SiteConfig>(initialSettings);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;

    const refresh = async () => {
      try {
        const fresh = toSiteConfig(await loadSiteSettings());
        if (cancelled) return;
        setSettings((previous) => (JSON.stringify(previous) === JSON.stringify(fresh) ? previous : fresh));
      } catch {
        // Keep the current settings when the network or Supabase is unavailable.
      }
    };

    void refresh();

    const supabase = supabaseBrowser();
    let channel: ReturnType<NonNullable<typeof supabase>["channel"]> | null = null;
    if (supabase) {
      channel = supabase
        .channel("aurum-site-settings")
        .on("postgres_changes", { event: "*", schema: "public", table: "site_settings" }, () => {
          void refresh();
        })
        .subscribe();
    }

    const onFocus = () => void refresh();
    const onVisibility = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const onUpdated = () => void refresh();

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("aurum:settings-updated", onUpdated);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("aurum:settings-updated", onUpdated);
      if (channel && supabase) void supabase.removeChannel(channel);
    };
  }, []);

  return <SiteSettingsContext.Provider value={settings}>{children}</SiteSettingsContext.Provider>;
}

export function useSiteSettings(): SiteConfig {
  const value = useContext(SiteSettingsContext);
  if (!value) throw new Error("useSiteSettings must be used inside SiteSettingsProvider.");
  return value;
}
