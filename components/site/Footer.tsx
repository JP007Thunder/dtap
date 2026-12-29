"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Mail, MessageCircle } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { Logo } from "./Logo";
import { formatINR, resolveProducts } from "@/lib/pricing";
import { whatsappLinkFor } from "@/lib/site-settings";
import { useSiteSettings } from "./SiteSettingsProvider";

const EXPLORE_LINKS = [
  { label: "Design your card", href: "/#customizer" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Affiliate program", href: "/affiliate" },
  { label: "Contact & support", href: "/contact" },
];

const LEGAL_LINKS = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Refund & Cancellation", href: "/refunds" },
  { label: "Shipping & Delivery", href: "/shipping" },
  { label: "Grievance Officer", href: "/contact#grievance" },
];

export default function Footer() {
  const settings = useSiteSettings();
  const products = resolveProducts(settings.pricing);
  const year = new Date().getFullYear();
  const footerRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: footerRef, offset: ["start end", "end end"] });
  const wordmarkX = useTransform(scrollYProgress, [0, 1], ["5%", "-7%"]);
  const wordmarkY = useTransform(scrollYProgress, [0, 1], ["18%", "0%"]);

  return (
    <footer ref={footerRef} className="relative mt-auto overflow-hidden border-t border-[#DADADA] bg-white">
      <div className="container-x pb-8 pt-14 sm:pt-16">
        <Reveal variant="up" y={28}>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-5">
            <Logo />
            <p className="mt-5 max-w-xs text-base leading-relaxed text-ink/60">
              Custom NFC cards that share your website, reviews and WhatsApp in one tap.
            </p>
            <ul className="mt-6 space-y-3 text-[15px] text-ink/60">
              <li>
                <a href={`mailto:${settings.supportEmail}`} className="flex items-center gap-2.5 break-all transition hover:text-[#2A9DF4]">
                  <Mail size={16} className="shrink-0 text-ink/40" aria-hidden="true" />
                  {settings.supportEmail}
                </a>
              </li>
              <li>
                <a
                  href={whatsappLinkFor(settings.whatsappNumber, `Hi ${settings.name}, I have a question about your NFC cards.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 transition hover:text-[#2A9DF4]"
                >
                  <MessageCircle size={16} className="shrink-0 text-gold" aria-hidden="true" />
                  WhatsApp support
                </a>
              </li>
            </ul>
          </div>

          {/* Explore */}
          <nav aria-label="Explore" className="md:col-span-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/40">Explore</h2>
            <ul className="mt-5 space-y-3">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-[15px] text-ink/60 transition hover:text-[#2A9DF4]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Cards */}
          <nav aria-label="Cards" className="md:col-span-2">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/40">Cards</h2>
            <ul className="mt-5 space-y-3">
              <li>
                <Link href="/checkout?tier=personal" className="inline-flex items-baseline gap-1.5 text-[15px] text-ink/60 transition hover:text-[#2A9DF4]">
                  Personal <span className="text-xs text-ink/40">{formatINR(products.personal.price)}</span>
                </Link>
              </li>
              <li>
                <Link href="/checkout?tier=business" className="inline-flex items-baseline gap-1.5 text-[15px] text-ink/60 transition hover:text-[#2A9DF4]">
                  Business <span className="text-xs text-ink/40">{formatINR(products.business.price)}</span>
                </Link>
              </li>
              <li>
                <Link href="/checkout?tier=signature" className="inline-flex items-baseline gap-1.5 text-[15px] text-ink/60 transition hover:text-[#2A9DF4]">
                  Signature <span className="text-xs text-ink/40">{formatINR(products.signature.price)}</span>
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="text-[15px] text-ink/60 transition hover:text-[#2A9DF4]">
                  Bulk orders (25+)
                </Link>
              </li>
            </ul>
          </nav>

          {/* Legal */}
          <nav aria-label="Legal" className="md:col-span-2">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/40">Legal</h2>
            <ul className="mt-5 space-y-3">
              {LEGAL_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-[15px] text-ink/60 transition hover:text-[#2A9DF4]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        </Reveal>

        <div className="mt-12 overflow-hidden border-t border-[#DADADA] pt-8">
          <span className="gold-line mx-auto mb-8 w-32" aria-hidden="true" />
          <motion.p
            style={reduce ? undefined : { x: wordmarkX, y: wordmarkY }}
            className="select-none whitespace-nowrap font-display text-[17vw] font-bold leading-[0.8] tracking-[-0.07em] text-ink/[0.07]"
            aria-hidden="true"
          >
            {settings.name}
          </motion.p>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-[#DADADA] pt-5 text-xs text-ink/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.legalName}. All rights reserved.
          </p>
          <p>Prices in INR · GST invoice included · Secure payments by Razorpay</p>
        </div>
      </div>
    </footer>
  );
}
