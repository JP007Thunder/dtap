"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useInView, useReducedMotion } from "framer-motion";
import {
  MessageCircle,
  MousePointer2,
  Save,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { FallbackCard } from "@/components/three/FallbackCard";
import { SceneBoundary } from "@/components/three/SceneBoundary";
import { SceneSkeleton } from "@/components/three/SceneSkeleton";
import { useSceneCapability } from "@/components/three/useSceneCapability";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { FinishId } from "@/lib/pricing";

// WebGL canvas is loaded only in the browser. The CSS card covers lite devices.
const ScrollCanvas = dynamic(() => import("@/components/three/ScrollCanvas"), {
  ssr: false,
  loading: () => <SceneSkeleton />,
});

const STEPS = [
  {
    n: "01",
    title: "Your card, custom printed.",
    body: "Front and back are finished with your name, brand and finish of choice — matte black, brushed metal or bamboo.",
  },
  {
    n: "02",
    title: "Flip it. Both sides work hard.",
    body: "One side is your identity. The other carries the NFC chip and a built-in tap prompt. No battery, no charging.",
  },
  {
    n: "03",
    title: "One tap. Everything opens.",
    body: "A phone meets the card and your profile appears — reviews, WhatsApp, menu, UPI or portfolio in one place.",
  },
];

const DEFAULT_CARD = {
  finish: "matte" as const,
  name: "NAME OF THE CARD",
  title: "Founder, Studio Noor",
};

function PhoneMockup() {
  const { name: brandName } = useSiteSettings();

  return (
    <div className="relative mx-auto w-full max-w-[252px]">
      {/* Side button */}
      <span
        className="absolute -left-[3px] top-[24%] hidden h-9 w-[3px] rounded-full bg-white/15 lg:block"
        aria-hidden="true"
      />
      <div className="relative rounded-[2.2rem] border border-white/15 bg-[#0b0c0f] p-[6px] shadow-[0_34px_80px_-24px_rgba(0,0,0,0.95),0_0_0_1px_rgba(216,178,110,0.2)]">
        <div className="relative overflow-hidden rounded-[1.85rem] bg-[#0F1014]">
          {/* Status bar / notch */}
          <div className="flex items-center justify-between px-4 pb-1 pt-2.5 text-[8px] font-medium text-white/55">
            <span>9:41</span>
            <span className="h-3.5 w-14 rounded-full bg-black" aria-hidden="true" />
            <span>5G</span>
          </div>

          <div className="px-3 pb-4 pt-2">
            {/* Profile header */}
            <div className="phone-item overflow-hidden rounded-2xl border border-white/[0.08] bg-[radial-gradient(120%_120%_at_15%_0%,rgba(47,191,143,0.28),transparent_55%),linear-gradient(150deg,#1B1D23,#0C0D10)] p-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-gold-gradient font-display text-[11px] font-extrabold text-obsidian">
                  AM
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-[12px] font-bold leading-tight text-cream">NAME OF THE CARD</p>
                  <p className="truncate text-[9px] text-cream/50">Founder, Studio Noor</p>
                </div>
              </div>
              <p className="mt-2.5 text-[9px] leading-relaxed text-cream/55">
                Brand design studio · Let&apos;s build something worth tapping.
              </p>
            </div>

            {/* Tap page actions */}
            <div className="mt-2.5 space-y-1.5">
              <div className="phone-item flex items-center gap-2 rounded-xl bg-gold-gradient px-2.5 py-2 text-[10px] font-bold text-obsidian">
                <Save size={12} aria-hidden="true" />
                Save contact
                <span className="ml-auto text-[8px] font-semibold opacity-70">vCard</span>
              </div>
              <div className="phone-item flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-2.5 py-2 text-[10px] font-semibold text-cream/85">
                <Star size={12} className="text-gold" aria-hidden="true" />
                Google Reviews
                <span className="ml-auto text-[8px] font-medium text-gold">5.0 ★</span>
              </div>
              <div className="phone-item flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-2.5 py-2 text-[10px] font-semibold text-cream/85">
                <MessageCircle size={12} className="text-emerald" aria-hidden="true" />
                WhatsApp us
                <span className="ml-auto text-[8px] font-medium text-emerald-light">Online</span>
              </div>
              <div className="phone-item flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-2.5 py-2 text-[10px] font-semibold text-cream/85">
                <UtensilsCrossed size={12} className="text-gold" aria-hidden="true" />
                Digital menu
                <span className="ml-auto text-[8px] font-medium text-cream/40">View</span>
              </div>
            </div>

            <p className="phone-item mt-2.5 text-center text-[7px] uppercase tracking-[0.18em] text-cream/30">
              Powered by {brandName}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Static, fully readable version for visitors who prefer reduced motion. */
function StaticExperience({
  finish,
  name,
  title,
}: {
  finish: FinishId;
  name: string;
  title: string;
}) {
  return (
    <section id="experience" className="section-pad relative border-y border-white/[0.06] bg-[#08080A]">
      <div className="container-x">
        <SectionHeading
          align="left"
          eyebrow="The tap experience"
          title={
            <>
              One card. <span className="gold-text">Three moments.</span>
            </>
          }
          description="A quick look at how your custom NFC card turns a simple tap into a review, a chat or a sale."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.n} className="rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6">
              <span className="font-display text-xs font-bold tracking-[0.2em] text-gold">{step.n}</span>
              <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-cream">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cream/55">{step.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 grid items-center gap-6 sm:grid-cols-2">
          <div className="rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6">
            <FallbackCard finish={finish} name={name} title={title} side="front" />
            <p className="mt-3 text-center text-xs text-cream/40">Front · custom print</p>
          </div>
          <div className="rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6">
            <FallbackCard finish={finish} name={name} title={title} side="back" />
            <p className="mt-3 text-center text-xs text-cream/40">Back · tap prompt + NFC</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export interface ScrollStoryProps {
  finish?: FinishId;
  name?: string;
  title?: string;
}

/**
 * Scroll-driven 3D story.
 *
 * The section is 330–340vh tall. Its inner panel is position:sticky and GSAP
 * ScrollTrigger scrubs a timeline against the section:
 *   - scroll progress (0..1) is written to a ref, which drives the 3D card's
 *     360° rotation without triggering React re-renders on every frame
 *   - step copy cross-fades on the left
 *   - the phone mockup rises in on the final act with staggered action rows
 * On lite devices the WebGL card is replaced by a CSS 3D flip card that rotates
 * from the same scroll progress. Reduced-motion visitors get StaticExperience.
 */
export default function ScrollStory({
  finish = DEFAULT_CARD.finish,
  name = DEFAULT_CARD.name,
  title = DEFAULT_CARD.title,
}: ScrollStoryProps) {
  const reduceMotion = useReducedMotion();
  // Read the media query only after mount so the first client render matches
  // the server HTML (avoids a hydration mismatch for reduced-motion visitors).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const prefersReduced = mounted && reduceMotion === true;
  const capability = useSceneCapability();
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const cssCardRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);
  const progressRef = useRef(0);
  const inView = useInView(stickyRef, { margin: "0px 0px -10% 0px" });

  useEffect(() => {
    if (prefersReduced) return;

    let cancelled = false;
    let ctx: { revert: () => void } | null = null;

    (async () => {
      try {
        const [gsapModule, scrollTriggerModule] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (cancelled) return;
        const gsap = gsapModule.gsap ?? gsapModule.default;
        const ScrollTrigger = scrollTriggerModule.ScrollTrigger ?? scrollTriggerModule.default;
        gsap.registerPlugin(ScrollTrigger);
        // Mobile browser bars resize the viewport during scroll; don't re-measure for that.
        ScrollTrigger.config({ ignoreMobileResize: true });

        ctx = gsap.context(() => {
          const phone = phoneRef.current;
          const [step0, step1, step2] = stepRefs.current;

          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.6,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                progressRef.current = self.progress;
                // CSS fallback flip (also used after a runtime WebGL failure).
                if (cssCardRef.current) {
                  cssCardRef.current.style.transform = `rotateY(${self.progress * 360}deg)`;
                }
              },
            },
          });

          // ── Step copy ──────────────────────────────────────────────
          if (step0 && step1 && step2) {
            gsap.set([step1, step2], { autoAlpha: 0, y: 18 });
            gsap.set(step0, { autoAlpha: 1, y: 0 });
            tl.to(step0, { autoAlpha: 0, y: -18, duration: 0.05 }, 0.28)
              .to(step1, { autoAlpha: 1, y: 0, duration: 0.06 }, 0.34)
              .to(step1, { autoAlpha: 0, y: -18, duration: 0.05 }, 0.6)
              .to(step2, { autoAlpha: 1, y: 0, duration: 0.06 }, 0.66);
          }

          // ── Phone entrance ─────────────────────────────────────────
          if (phone) {
            gsap.set(phone, { autoAlpha: 0, y: 56, scale: 0.92 });
            tl.to(phone, { autoAlpha: 1, y: 0, scale: 1, duration: 0.16, ease: "power2.out" }, 0.67);
          }

          const phoneItems = gsap.utils.toArray<HTMLElement>(".phone-item");
          if (phoneItems.length > 0) {
            gsap.set(phoneItems, { autoAlpha: 0, y: 10 });
            tl.to(
              phoneItems,
              { autoAlpha: 1, y: 0, duration: 0.045, stagger: 0.022, ease: "power2.out" },
              0.79,
            );
          }

          // Pad the timeline so its total duration is exactly 1.0. This makes
          // timeline position === ScrollTrigger progress (0..1).
          tl.to({}, { duration: 0.1 }, 0.9);
        }, sectionRef);
      } catch (error) {
        console.warn("[Aurum Tap] Scroll story animation could not start:", error);
      }
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [prefersReduced]);

  if (prefersReduced) {
    return <StaticExperience finish={finish} name={name} title={title} />;
  }

  const cssFlipCard = (
    <div className="flex h-full w-full items-center justify-center [perspective:1400px]">
      <div
        ref={cssCardRef}
        className="relative w-[78%] max-w-[420px] preserve-3d"
        style={{ aspectRatio: "3.4 / 2.145" }}
      >
        <div className="backface-hidden absolute inset-0">
          <FallbackCard finish={finish} name={name} title={title} side="front" className="h-full w-full" />
        </div>
        <div className="backface-hidden rotate-y-180 absolute inset-0">
          <FallbackCard finish={finish} name={name} title={title} side="back" className="h-full w-full" />
        </div>
      </div>
    </div>
  );

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative h-[330vh] bg-[#08080A] lg:h-[340vh]"
      aria-label="The tap experience — a scroll-driven 3D card story"
    >
      <div ref={stickyRef} className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* Background atmosphere */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute inset-0 bg-grid opacity-30 mask-fade-b" />
          <div className="absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.08] blur-[120px] lg:left-[46%]" />
          <div className="absolute -bottom-32 right-0 h-80 w-80 rounded-full bg-emerald/[0.08] blur-[100px]" />
        </div>

        <div className="relative mx-auto flex h-full w-full max-w-7xl flex-col px-5 pb-4 pt-24 sm:px-8 lg:grid lg:grid-cols-12 lg:items-center lg:gap-4 lg:py-0 lg:pt-0">
          {/* Step copy */}
          <div className="relative z-30 order-1 lg:order-none lg:col-span-3">
            <span className="eyebrow">
              <span className="h-1 w-1 rounded-full bg-gold" aria-hidden="true" />
              The tap experience
            </span>
            <div className="relative mt-4 h-[158px] sm:h-[150px] lg:mt-6 lg:h-[250px]">
              {STEPS.map((step, index) => (
                <div
                  key={step.n}
                  ref={(element) => {
                    stepRefs.current[index] = element;
                  }}
                  className={`absolute inset-x-0 top-0 lg:inset-x-auto lg:left-0 lg:right-4 ${index === 0 ? "" : "invisible opacity-0"}`}
                >
                  <span className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/[0.07] px-2.5 py-1 font-display text-[11px] font-bold tracking-[0.16em] text-gold">
                    {step.n} <span className="text-gold/40">/ 03</span>
                  </span>
                  <h2 className="mt-3 text-balance font-display text-[23px] font-extrabold leading-[1.12] tracking-[-0.03em] text-cream sm:text-[26px] lg:mt-4 lg:text-[2rem]">
                    {step.title}
                  </h2>
                  <p className="mt-2 max-w-md text-pretty text-[13px] leading-relaxed text-cream/55 sm:text-sm lg:mt-3 lg:text-[15px]">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-2 hidden items-center gap-2 text-xs text-cream/35 lg:flex">
              <MousePointer2 size={13} aria-hidden="true" />
              Keep scrolling to rotate the card
            </div>
          </div>

          {/* 3D card (or CSS flip fallback) */}
          <div className="relative order-2 min-h-0 flex-1 lg:order-none lg:col-span-5 lg:h-[68vh] lg:max-h-[680px] lg:flex-none">
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 h-[72%] w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(216,178,110,0.2)_0%,rgba(216,178,110,0.05)_45%,transparent_72%)] blur-2xl"
              aria-hidden="true"
            />
            <div className="absolute inset-0">
              <SceneBoundary fallback={cssFlipCard}>
                {capability.mode === "full" ? (
                  <ScrollCanvas
                    progressRef={progressRef}
                    finish={finish}
                    name={name}
                    title={title}
                    quality={capability.quality}
                    active={inView}
                  />
                ) : capability.mode === "lite" ? (
                  cssFlipCard
                ) : (
                  <SceneSkeleton />
                )}
              </SceneBoundary>
            </div>
            <p className="pointer-events-none absolute bottom-1 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap text-[10px] uppercase tracking-[0.2em] text-cream/25 lg:bottom-4">
              Scroll to rotate the card
            </p>
          </div>

          {/* Phone mockup — slides in for the final act */}
          <div
            ref={phoneRef}
            className="invisible absolute bottom-[8%] right-[-30px] z-40 w-[142px] opacity-0 sm:right-4 sm:w-[168px] lg:static lg:order-none lg:col-span-4 lg:mx-auto lg:w-full lg:max-w-[252px] lg:justify-self-center"
          >
            <PhoneMockup />
          </div>
        </div>
      </div>
    </section>
  );
}
