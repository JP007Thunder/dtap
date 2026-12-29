"use client";

import { Link2, MessageCircle, Star } from "lucide-react";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const FEATURES = [
  {
    number: "01",
    icon: Star,
    title: "Google reviews",
    body: "One tap opens your review page. More 5-star reviews, without asking.",
  },
  {
    number: "02",
    icon: MessageCircle,
    title: "WhatsApp & contacts",
    body: "One tap opens chat or saves your contact. No number typing.",
  },
  {
    number: "03",
    icon: Link2,
    title: "Links & menu",
    body: "Website, socials, UPI or a digital menu. Change them anytime, free.",
  },
];

export default function Features() {
  const settings = useSiteSettings();

  return (
    <section id="features" className="section-pad relative overflow-hidden border-b border-[#DADADA] bg-[#F6F6F6]">
      <div
        className="pointer-events-none absolute -left-24 top-24 h-72 w-72 animate-float-soft rounded-full bg-[#2A9DF4]/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-20 bottom-10 h-72 w-72 animate-float-soft rounded-full bg-[#F2CE7B]/30 blur-3xl"
        style={{ animationDelay: "1.4s" }}
        aria-hidden="true"
      />
      <div className="container-x relative">
        <SectionHeading
          number="02"
          eyebrow="What it does"
          title={
            <>
              One card. <span className="text-gold">Every connection.</span>
            </>
          }
          description={`A ${settings.name} NFC card replaces paper cards, QR clutter and typed numbers.`}
        />

        <div className="mt-14 grid gap-4 md:grid-cols-3 lg:mt-16 lg:gap-5">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Reveal key={feature.title} variant="pop" delay={index * 0.08} className="h-full">
                <article className="card-lift glass flex h-full flex-col p-7 lg:p-8">
                  <div className="flex items-center justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-full border border-[#DADADA] bg-[#F6F6F6] text-[#2A9DF4]">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs tracking-[0.06em] text-[#848484]">{feature.number}</span>
                  </div>
                  <h3 className="mt-8 font-display text-2xl font-bold tracking-[-0.035em] text-ink">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-ink/60">{feature.body}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
