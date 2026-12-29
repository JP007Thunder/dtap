import { FileCheck2, Nfc, Printer } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const REVEAL_VARIANTS = ["slide-right", "pop", "slide-left"] as const;

const STEPS = [
  {
    number: "01",
    icon: FileCheck2,
    title: "Order your card",
    body: "Pick a card and finish. We message you on WhatsApp or email to collect your links and logo.",
  },
  {
    number: "02",
    icon: Printer,
    title: "We print & test",
    body: "We send a proof for your approval, then print, encode and test every tap before dispatch.",
  },
  {
    number: "03",
    icon: Nfc,
    title: "Tap & share",
    body: "Tap the card on any phone to open your page. Change your links anytime, free for life.",
  },
];

export default function HowItWorks() {
  return (
    <section className="section-pad relative overflow-hidden border-b border-[#DADADA] bg-white">
      <div
        className="pointer-events-none absolute -right-24 top-16 h-80 w-80 animate-float-soft rounded-full bg-[#2A9DF4]/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="container-x">
        <SectionHeading
          number="05"
          eyebrow="How it works"
          title={
            <>
              From order to <span className="text-gold">first tap.</span>
            </>
          }
        />

        <ol className="mt-14 grid gap-4 md:grid-cols-3 lg:mt-16 lg:gap-5">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <li key={step.number} className="h-full">
                <Reveal variant={REVEAL_VARIANTS[index] ?? "up"} delay={index * 0.06} className="h-full">
                  <div className="card-lift flex h-full flex-col rounded-[28px] border border-[#DADADA] bg-[#F6F6F6] p-7 lg:p-8">
                    <div className="flex items-start justify-between">
                      <span className="font-display text-6xl font-bold leading-none tracking-[-0.06em] text-ink/10">
                        {step.number}
                      </span>
                      <span className="grid h-12 w-12 place-items-center rounded-full border border-[#DADADA] bg-white text-[#2A9DF4]">
                        <Icon size={20} aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="mt-8 font-display text-2xl font-bold tracking-[-0.035em] text-ink">{step.title}</h3>
                    <p className="mt-3 text-base leading-relaxed text-ink/60">{step.body}</p>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>

        <p className="mt-8 text-center text-sm text-ink/45">
          Dispatch in 2–3 days after proof approval · Delivery in 4–10 days across India
        </p>
      </div>
    </section>
  );
}
