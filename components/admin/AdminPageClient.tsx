"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import AdminPanelClient from "./AdminPanelClient";
import AdminLoginClient from "./AdminLoginClient";
import { isSupabaseConfigured, supabaseBrowser } from "@/lib/supabase/client";
import { loadSiteSettings } from "@/lib/supabase/settings";
import { toSiteConfig, type SiteConfig } from "@/lib/site-settings";

/**
 * Client gate for /admin on the static build: checks the Supabase Auth
 * session, loads the live settings, then renders the editor. Signed-out
 * visitors are sent to /admin/login.
 */
export default function AdminPageClient() {
  const [status, setStatus] = useState<"loading" | "signed-out" | "ready" | "error">("loading");
  const [config, setConfig] = useState<SiteConfig | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function run(): Promise<void> {
      const supabase = supabaseBrowser();
      if (!supabase) {
        if (!cancelled) setStatus("signed-out");
        return;
      }
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        window.location.replace("/admin/login/");
        return;
      }
      const settings = await loadSiteSettings();
      if (cancelled) return;
      setConfig(toSiteConfig(settings));
      setStatus("ready");
    }

    void run().catch(() => {
      if (!cancelled) setStatus("error");
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!isSupabaseConfigured || status === "signed-out") {
    return <AdminLoginClient configured={isSupabaseConfigured} />;
  }

  if (status === "error") {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F6F6F6] px-5 text-center">
        <div>
          <p className="font-display text-xl font-bold text-ink">Could not load the admin panel.</p>
          <p className="mt-2 text-sm text-ink/60">Check your connection and refresh the page.</p>
        </div>
      </div>
    );
  }

  if (status !== "ready" || !config) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F6F6F6]" role="status" aria-label="Loading admin panel">
        <Loader2 size={28} className="animate-spin text-gold" aria-hidden="true" />
      </div>
    );
  }

  return <AdminPanelClient initialConfig={config} />;
}
