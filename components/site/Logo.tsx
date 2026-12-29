"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Nfc } from "lucide-react";
import { useSiteSettings } from "./SiteSettingsProvider";

/** Split a brand name so the last word gets the gold accent (e.g. Aurum + Tap). */
function BrandWordmark({ name }: { name: string }) {
  const words = name.trim().split(/\s+/);
  if (words.length <= 1) return <span className="text-gold">{name}</span>;
  const last = words[words.length - 1];
  const rest = words.slice(0, -1).join(" ");
  return (
    <>
      {rest} <span className="text-gold">{last}</span>
    </>
  );
}

/**
 * Brand logo + wordmark used by the navbar and footer. Shows the admin-uploaded
 * logo when present and falls back to the default NFC mark if it cannot load.
 */
export function Logo({ onClick, className = "" }: { onClick?: () => void; className?: string }) {
  const { name, logoUrl } = useSiteSettings();
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  useEffect(() => {
    setFailedUrl(null);
  }, [logoUrl]);

  const showImage = Boolean(logoUrl) && failedUrl !== logoUrl;

  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label={`${name} — home`}
      className={`group inline-flex min-w-0 items-center gap-2.5 rounded-full ${className}`}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logoUrl ?? ""}
          alt={name}
          onError={() => setFailedUrl(logoUrl)}
          className="h-10 w-auto max-w-[150px] object-contain object-left sm:max-w-[180px]"
        />
      ) : (
        <>
          <span className="relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-gold-gradient text-white shadow-[0_10px_24px_-10px_rgba(42,157,244,0.8)] transition-transform duration-300 group-hover:scale-105">
            <span
              className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.45),transparent_45%)]"
              aria-hidden="true"
            />
            <Nfc size={19} strokeWidth={2.3} className="relative" aria-hidden="true" />
          </span>
          <span className="truncate font-display text-[20px] font-bold tracking-[-0.045em] text-ink">
            <BrandWordmark name={name} />
          </span>
        </>
      )}
    </Link>
  );
}
