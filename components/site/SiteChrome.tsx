"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Footer from "./Footer";
import Navbar from "./Navbar";
import { ReferralCapture } from "./ReferralCapture";
import { ScrollProgress } from "./ScrollProgress";
import { useSiteSettings } from "./SiteSettingsProvider";
import { WhatsAppFab } from "./WhatsAppFab";

const ANNOUNCEMENT_HEIGHT_PX = 40;

/**
 * Storefront shell: announcement-aware spacing, navbar, footer and referral
 * capture. Admin routes render without the storefront header/footer.
 */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const settings = useSiteSettings();
  const isAdmin = pathname === "/admin" || Boolean(pathname?.startsWith("/admin/"));

  if (isAdmin) {
    return (
      <main id="main-content" className="min-h-screen">
        {children}
      </main>
    );
  }

  const hasAnnouncement = settings.announcementEnabled && settings.announcementText.trim().length > 0;

  return (
    <>
      <ScrollProgress />
      <ReferralCapture />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-[#111111] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <div
        className="relative flex min-h-screen flex-col"
        style={hasAnnouncement ? { paddingTop: `${ANNOUNCEMENT_HEIGHT_PX}px` } : undefined}
      >
        <Navbar />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </div>
      <WhatsAppFab />
    </>
  );
}
