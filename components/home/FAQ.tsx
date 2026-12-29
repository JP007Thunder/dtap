"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, MessageCircle } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { whatsappLinkFor } from "@/lib/site-settings";

/** Keep these answers in sync with faqContent() in lib/seo.ts (JSON-LD). */
const FAQS = [
  {
    q: "Which phones work with NFC cards?",
    a: "Any iPhone 7 or newer and most Android phones with NFC switched on. The screen must be on and unlocked. No app or pairing is needed.",
  },
  {
    q: "How do I set up my profile?",
    a: "After checkout, we message you on WhatsApp or email to collect your links and logo. We build your tap page, send a proof, then print your card.",
  },
  {
    q: "Can I change my links later?",
    a: "Yes. Link updates are free for life. Change your offer, number, menu or website anytime. The same card keeps working.",
  },
  {
    q: "How long does delivery take?",
    a: "We dispatch in 2–3 business days after you approve the proof. Delivery takes 4–7 days in metro cities and 7–10 days elsewhere in India.",
  },
  {
    q: "What if my card is defective?",
    a: "Every chip has a 12-month warranty. Defective cards are replaced. Custom-printed cards cannot be returned for a change of mind.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const settings = useSiteSettings();

  return (
    <section id="faq" className="section-pad relative scroll-mt-20 border-b border-[#DADADA] bg-[#F6F6F6]">
      <div className="container-x">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <SectionHeading
              align="left"
              number="06"
              eyebrow="FAQ"
              title={
                <>
                  Common <span className="text-gold">questions.</span>
                </>
              }
              description="Still unsure? Message us on WhatsApp."
            />
            <Reveal variant="slide-right" delay={0.1}>
              <a
                href={whatsappLinkFor(settings.whatsappNumber, `Hi ${settings.name}, I have a question about NFC cards.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-gold mt-7"
              >
                <MessageCircle size={16} aria-hidden="true" />
                Chat on WhatsApp
              </a>
              <p className="mt-4 text-sm text-ink/45">
                Or email{" "}
                <a
                  href={`mailto:${settings.supportEmail}`}
                  className="text-ink underline underline-offset-4 hover:text-[#2A9DF4]"
                >
                  {settings.supportEmail}
                </a>
              </p>
            </Reveal>
          </div>

          <Reveal variant="slide-left" delay={0.08}>
          <div className="glass-strong divide-y divide-[#DADADA]/80 overflow-hidden">
            {FAQS.map((item, index) => {
              const open = openIndex === index;
              return (
                <div key={item.q}>
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpenIndex(open ? null : index)}
                      aria-expanded={open}
                      aria-controls={`faq-panel-${index}`}
                      id={`faq-trigger-${index}`}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-base font-semibold leading-snug text-ink transition hover:bg-[#F6F6F6] sm:px-8 sm:text-lg"
                    >
                      <span>{item.q}</span>
                      <span
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border transition duration-300 ${
                          open
                            ? "rotate-180 border-[#2A9DF4] bg-[#2A9DF4] text-white"
                            : "border-[#DADADA] text-ink/60"
                        }`}
                        aria-hidden="true"
                      >
                        <ChevronDown size={16} />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`faq-panel-${index}`}
                    role="region"
                    aria-labelledby={`faq-trigger-${index}`}
                    aria-hidden={!open}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                      open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-6 pb-6 text-base leading-relaxed text-ink/60 sm:px-8">{item.a}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          </Reveal>
        </div>

        <p className="mt-8 text-center text-sm text-ink/45">
          Read our{" "}
          <Link href="/shipping" className="text-ink underline underline-offset-4 hover:text-[#2A9DF4]">
            Shipping
          </Link>
          ,{" "}
          <Link href="/refunds" className="text-ink underline underline-offset-4 hover:text-[#2A9DF4]">
            Refund
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-ink underline underline-offset-4 hover:text-[#2A9DF4]">
            Privacy
          </Link>{" "}
          policies for full details.
        </p>
      </div>
    </section>
  );
}
