"use client";

import Link from "next/link";
import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from "framer-motion";
import { ArrowRight, Nfc, ShieldCheck, Smartphone, Star } from "lucide-react";

import { HeroCardVisual } from "@/components/three/HeroCardVisual";
import { GlassBubbles } from "@/components/site/GlassBubbles";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { Parallax, revealEase } from "@/components/ui/Reveal";
import { formatINR, resolveProducts, TIER_ORDER } from "@/lib/pricing";

const HERO_DESIGN = {
  finish: "matte" as const,
  name: "NAME OF THE CARD",
  title: "Founder, Studio Noor",
};

const TICKER_ITEMS = [
  "Google Reviews",
  "WhatsApp",
  "Digital Menu",
  "UPI Payments",
  "Websites",
  "Save Contact",
  "Instagram",
  "Google Maps",
];

/**
 * Ticker that loops on its own and speeds up or reverses with scroll
 * velocity, so it reacts to the page motion.
 */
function Ticker() {
  const reduce = useReducedMotion();
  const baseX = useMotionValue(0);
  const directionRef = useRef(1);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 4], { clamp: false });
  const x = useTransform(baseX, (value) => `${wrap(-50, 0, value)}%`);

  useAnimationFrame((_time, delta) => {
    if (reduce) return;
    let moveBy = directionRef.current * -4 * (delta / 1000);
    const factor = velocityFactor.get();
    if (factor < 0) directionRef.current = -1;
    else if (factor > 0) directionRef.current = 1;
    moveBy += directionRef.current * moveBy * factor;
    baseX.set(baseX.get() + moveBy);
  });

  const row = (
    <div className="flex shrink-0 items-center">
      {TICKER_ITEMS.map((item) => (
        <span key={item} className="flex items-center">
          <span className="whitespace-nowrap px-6 font-display text-xl font-bold uppercase tracking-[-0.02em] text-white sm:text-2xl">
            {item}
          </span>
          <span className="font-display text-xl text-[#2A9DF4] sm:text-2xl" aria-hidden="true">
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      className="overflow-hidden border-t border-[#111111] bg-[#111111] py-4 sm:py-5"
      aria-label="What one tap can open"
    >
      <motion.div className="flex w-max" style={reduce ? undefined : { x }}>
        {row}
        <div aria-hidden="true" className="flex shrink-0">
          {row}
        </div>
      </motion.div>
    </div>
  );
}

export default function Hero() {
  const settings = useSiteSettings();
  const products = resolveProducts(settings.pricing);
  const fromPrice = Math.min(...TIER_ORDER.map((id) => products[id].price));

  return (
    <section id="top" className="relative isolate overflow-hidden bg-white pt-24 sm:pt-28 lg:pt-32">
      <div className="container-x relative">
        <div className="flex items-center justify-between gap-4 border-b border-[#DADADA] pb-5 pt-4 text-xs font-medium uppercase tracking-[0.18em] text-[#848484]">
          <span className="inline-flex items-center gap-3">
            <span className="font-mono tracking-[0.06em]">[ 01 ]</span>
            Custom NFC cards — made in India
          </span>
          <span className="hidden sm:inline">Ships pan-India</span>
        </div>

        <div className="grid gap-10 pb-14 pt-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-8 lg:pb-20 lg:pt-14">
          {/* Copy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: revealEase }}
            className="relative z-10"
          >
            <h1 className="font-display text-[3.4rem] font-bold leading-[0.9] tracking-[-0.065em] text-ink sm:text-[5.25rem] lg:text-[6.25rem] xl:text-[7rem]">
              Tap once.
              <span className="block text-gold">Share everything.</span>
            </h1>

            <p className="mt-7 max-w-xl text-pretty text-lg leading-relaxed text-ink/60 sm:text-xl">
              A custom-printed NFC card that opens your website, Google reviews, WhatsApp or menu in one tap.
              No app needed on the other phone.
            </p>

            <div className="mt-9 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <Link href="/#customizer" className="btn btn-gold btn-lg">
                Design your card
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link href="/#pricing" className="btn btn-outline btn-lg">
                View pricing
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 text-sm text-ink/60">
              <span className="inline-flex items-center rounded-full border border-[#DADADA] bg-[#F6F6F6] px-4 py-2 text-[13px] font-semibold text-ink">
                {settings.offerBadge}
              </span>
              <span>
                From <strong className="font-semibold text-ink">{formatINR(fromPrice)}</strong>
              </span>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-ink/60">
              <li className="inline-flex items-center gap-2">
                <Smartphone size={16} className="text-gold" aria-hidden="true" />
                Works on iPhone &amp; Android
              </li>
              <li className="inline-flex items-center gap-2">
                <ShieldCheck size={16} className="text-gold" aria-hidden="true" />
                Free lifetime link updates
              </li>
              <li className="inline-flex items-center gap-2">
                <Nfc size={16} className="text-gold" aria-hidden="true" />
                Free pan-India shipping
              </li>
            </ul>
          </motion.div>

          {/* Card visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.1, ease: revealEase }}
            className="relative"
          >
            <Parallax speed={26}>
            <div className="relative overflow-hidden rounded-[32px] border border-[#DADADA] bg-[#F6F6F6]">
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(80% 80% at 70% 30%, rgba(42,157,244,0.22) 0%, rgba(42,157,244,0.05) 46%, transparent 72%)",
                }}
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-[#2A9DF4]/20"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full border border-[#2A9DF4]/15"
                aria-hidden="true"
              />

              <GlassBubbles
                tone="light"
                className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-90"
              />

              <div className="relative z-10 h-[330px] w-full sm:h-[430px] lg:h-[500px]">
                <HeroCardVisual finish={HERO_DESIGN.finish} name={HERO_DESIGN.name} title={HERO_DESIGN.title} />
              </div>

              <div className="pointer-events-none absolute right-4 top-4 z-20 hidden animate-float items-center gap-3 rounded-2xl border border-[#DADADA] bg-white/95 px-4 py-3 shadow-card backdrop-blur sm:flex">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[#EAF4FE] text-[#2A9DF4]">
                  <Star size={16} fill="currentColor" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-semibold text-ink">Google review received</span>
                  <span className="block text-[11px] text-ink/50">New 5-star review · just now</span>
                </span>
              </div>

              <span className="absolute bottom-4 left-4 z-20 rounded-full border border-[#DADADA] bg-white/90 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ink/60 backdrop-blur">
                Matte White PVC
              </span>
            </div>
            </Parallax>

            <p className="mt-3 text-center text-xs text-ink/45 sm:hidden" aria-hidden="true">
              Drag the card to tilt it
            </p>
          </motion.div>
        </div>
      </div>

      <Ticker />
    </section>
  );
}
