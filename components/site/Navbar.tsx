"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Megaphone, Menu, X } from "lucide-react";
import { formatINR, resolveProducts, TIER_ORDER } from "@/lib/pricing";
import { Logo } from "./Logo";
import { useSiteSettings } from "./SiteSettingsProvider";

const NAV_LINKS = [
  { label: "Cards", href: "/#features" },
  { label: "Design", href: "/#customizer" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Affiliate", href: "/affiliate" },
  { label: "Contact", href: "/contact" },
] as const;

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const settings = useSiteSettings();
  const products = resolveProducts(settings.pricing);
  const fromPrice = Math.min(...TIER_ORDER.map((id) => products[id].price));

  const announcementText = settings.announcementText.trim();
  const showAnnouncement = settings.announcementEnabled && announcementText.length > 0;
  const announcementHref = settings.announcementHref.trim();
  const announcementIsExternal = /^https:\/\//i.test(announcementHref);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isSolid = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        isSolid
          ? "border-b border-[#DADADA] bg-white/90 backdrop-blur-xl"
          : "border-b border-transparent bg-white/0"
      }`}
    >
      {showAnnouncement ? (
        <div className="flex h-10 items-center justify-center gap-2 bg-[#111111] px-4 text-center text-xs font-medium leading-tight text-white">
          <Megaphone size={13} className="hidden shrink-0 text-[#2A9DF4] sm:block" aria-hidden="true" />
          {announcementHref ? (
            announcementIsExternal ? (
              <a
                href={announcementHref}
                target="_blank"
                rel="noopener noreferrer"
                className="line-clamp-2 min-w-0 underline-offset-2 hover:underline sm:line-clamp-1"
              >
                {announcementText}
              </a>
            ) : (
              <Link
                href={announcementHref}
                onClick={() => setOpen(false)}
                className="line-clamp-2 min-w-0 underline-offset-2 hover:underline sm:line-clamp-1"
              >
                {announcementText}
              </Link>
            )
          ) : (
            <span className="line-clamp-2 min-w-0 sm:line-clamp-1">{announcementText}</span>
          )}
        </div>
      ) : null}

      <div className="container-x flex h-16 items-center justify-between gap-4 sm:h-[72px]">
        <Logo onClick={() => setOpen(false)} />

        <nav aria-label="Primary" className="hidden items-center gap-1 rounded-full border border-[#DADADA] bg-white/80 p-1 backdrop-blur lg:flex">
          {NAV_LINKS.map((link) => {
            const active =
              (link.href === "/affiliate" && pathname === "/affiliate") ||
              (link.href === "/contact" && pathname === "/contact");
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300 ${
                  active ? "bg-[#111111] text-white" : "text-ink/65 hover:bg-[#F6F6F6] hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/#pricing" className="btn btn-gold btn-sm hidden lg:inline-flex">
            Buy a card
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="grid h-10 w-10 place-items-center rounded-full border border-[#DADADA] bg-white text-ink transition hover:border-[#111111] lg:hidden"
          >
            {open ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open ? (
        <>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setOpen(false)}
            className={`fixed inset-0 z-40 cursor-default bg-[#111111]/40 backdrop-blur-sm lg:hidden ${
              showAnnouncement ? "top-[104px] h-[calc(100dvh-104px)]" : "top-16 h-[calc(100dvh-64px)]"
            }`}
            tabIndex={-1}
          />
          <div
            id="mobile-nav"
            className="absolute inset-x-4 top-[calc(100%+0.5rem)] z-50 animate-scale-in rounded-[28px] border border-[#DADADA] bg-white p-3 shadow-card lg:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between rounded-2xl px-4 py-3.5 text-base font-medium text-ink transition hover:bg-[#F6F6F6]"
                >
                  {link.label}
                  <ArrowUpRight size={16} className="text-ink/40" aria-hidden="true" />
                </Link>
              ))}
            </nav>
            <div className="mt-2 border-t border-[#DADADA] p-2 pt-4">
              <Link href="/#pricing" onClick={() => setOpen(false)} className="btn btn-gold w-full">
                Buy a card
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
              <p className="mt-3 text-center text-xs text-ink/50">
                {settings.offerBadge} · From {formatINR(fromPrice)}
              </p>
            </div>
          </div>
        </>
      ) : null}
    </header>
  );
}
