"use client";

import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { GlassBubbles } from "@/components/site/GlassBubbles";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { Parallax, Reveal } from "@/components/ui/Reveal";
import { formatINR, resolveProducts, TIER_ORDER } from "@/lib/pricing";
import { whatsappLinkFor } from "@/lib/site-settings";

/** Small gold sparkle that twinkles on the dark panel. */
function Sparkle({ className, delay = 0 }: { className: string; delay?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`pointer-events-none absolute animate-sparkle text-[#F2CE7B] ${className}`}
      style={{ animationDelay: `${delay}s` }}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 0c.6 6.6 4.9 10.9 12 12-7.1 1.1-11.4 5.4-12 12-.6-6.6-4.9-10.9-12-12C7.1 10.9 11.4 6.6 12 0z" />
    </svg>
  );
}

export default function FinalCTA() {
  const settings = useSiteSettings();
  const products = resolveProducts(settings.pricing);
  const fromPrice = Math.min(...TIER_ORDER.map((id) => products[id].price));

  return (
    <section className="relative bg-white py-20 sm:py-24 lg:py-28">
      <div className="container-x">
        <Reveal variant="pop" y={44}>
          <div className="gold-frame relative overflow-hidden rounded-[36px] bg-[#111111] px-6 py-16 sm:px-12 sm:py-20 lg:px-16 lg:py-24">
            <span className="gold-line absolute inset-x-10 top-0" aria-hidden="true" />

            <Parallax speed={44} className="pointer-events-none absolute inset-0">
              <div
                className="absolute -right-28 -top-28 h-96 w-96 animate-float-soft rounded-full bg-[#2A9DF4]/25 blur-[110px]"
                aria-hidden="true"
              />
              <div
                className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-[#D9A441]/15 blur-[100px]"
                aria-hidden="true"
              />
              <div
                className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full border border-white/10"
                aria-hidden="true"
              />
            </Parallax>
            <div
              className="pointer-events-none absolute -right-32 -top-32 h-[30rem] w-[30rem] animate-spin-slow rounded-full border border-dashed border-[#F2CE7B]/25"
              aria-hidden="true"
            />

            <GlassBubbles
              tone="dark"
              className="pointer-events-none absolute -right-20 top-1/2 hidden h-[540px] w-[540px] -translate-y-1/2 opacity-85 lg:block"
            />

            <Sparkle className="right-[38%] top-10 h-4 w-4" delay={0} />
            <Sparkle className="left-[46%] top-24 h-2.5 w-2.5" delay={0.9} />
            <Sparkle className="bottom-14 left-[34%] h-3 w-3" delay={1.6} />

            <div className="relative z-10 flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-end">
              <div>
                <span className="font-mono text-xs tracking-[0.06em] text-[#F2CE7B]/85">[ 07 ]</span>
                <h2 className="mt-5 max-w-3xl text-balance font-display text-[2.6rem] font-bold leading-[0.94] tracking-[-0.055em] text-white sm:text-6xl lg:text-7xl">
                  Ready for your <span className="gold-text-shimmer">first tap?</span>
                </h2>
                <span className="gold-line mt-7 w-24" aria-hidden="true" />
                <p className="mt-6 max-w-lg text-base leading-relaxed text-white/60 sm:text-lg">
                  Design your NFC card now. We print it, test it and ship it free across India.
                </p>
              </div>
              <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col">
                <Link
                  href="/#customizer"
                  className="btn bg-white px-7 py-3.5 text-base text-[#111111] hover:bg-[#F2CE7B] hover:text-[#111111]"
                >
                  Design your card
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <a
                  href={whatsappLinkFor(settings.whatsappNumber, `Hi ${settings.name}, I'd like help choosing an NFC card.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn glass-dark px-7 py-3.5 text-base text-white hover:border-white hover:bg-white hover:text-[#111111]"
                >
                  <MessageCircle size={17} aria-hidden="true" />
                  Ask on WhatsApp
                </a>
              </div>
            </div>
            <p className="relative z-10 mt-12 border-t border-white/10 pt-6 text-sm text-white/45">
              {settings.offerBadge} · From {formatINR(fromPrice)} · Free shipping
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
