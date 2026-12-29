import { Quote, Star } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

/**
 * NOTE FOR THE STORE OWNER: these are sample early-access stories for the
 * launch template. Replace them with real, permission-checked customer quotes
 * (with names, businesses and cities) before running paid traffic.
 */
const STORIES = [
  {
    quote:
      "Our Google reviews doubled in six weeks. Customers just tap the card on the counter and the review page opens — no QR codes, no searching.",
    name: "Rohan Kulkarni",
    role: "Owner, Kettle & Clay Café",
    city: "Pune",
    initials: "RK",
    accent: "from-gold/30 to-gold/5 text-gold-light",
  },
  {
    quote:
      "I hand over the card at site visits. One tap saves my number, opens the project brochure and starts a WhatsApp chat. Clients notice how premium it feels.",
    name: "Sneha Reddy",
    role: "Founder, Brick & Bloom Realty",
    city: "Hyderabad",
    initials: "SR",
    accent: "from-emerald/30 to-emerald/5 text-emerald-light",
  },
  {
    quote:
      "I shared my portfolio at three design conferences without saying a word. The brushed metal finish is a conversation starter on its own.",
    name: "Arjun Nair",
    role: "Brand Designer",
    city: "Kochi",
    initials: "AN",
    accent: "from-gold/30 to-emerald/10 text-gold-light",
  },
];

export default function Testimonials() {
  return (
    <section className="section-pad relative">
      <div className="container-x">
        <SectionHeading
          eyebrow="Word of mouth"
          title={
            <>
              Loved by people <span className="gold-text">who meet people.</span>
            </>
          }
          description="Founders, shop owners and creators are turning everyday introductions into reviews, chats and sales."
        />

        <div className="mt-12 grid gap-4 md:grid-cols-3 lg:mt-16 lg:gap-5">
          {STORIES.map((story, index) => (
            <Reveal key={story.name} delay={index * 0.08} className="h-full">
              <figure className="card-lift relative flex h-full flex-col rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6 sm:p-7">
                <Quote size={30} className="text-gold/25" aria-hidden="true" />
                <div className="mt-4 flex gap-0.5 text-gold" aria-label="5 out of 5 stars">
                  {[0, 1, 2, 3, 4].map((star) => (
                    <Star key={star} size={14} fill="currentColor" aria-hidden="true" />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-cream/75">
                  “{story.quote}”
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-white/[0.07] pt-5">
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br font-display text-sm font-bold ${story.accent}`}
                    aria-hidden="true"
                  >
                    {story.initials}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-cream">{story.name}</span>
                    <span className="block text-xs text-cream/45">
                      {story.role} · {story.city}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1}>
          <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.07] sm:grid-cols-4">
            {[
              ["Under 1 sec", "to open your profile"],
              ["12 months", "NFC chip warranty"],
              ["Lifetime", "free profile updates"],
              ["Pan-India", "tracked delivery"],
            ].map(([value, label]) => (
              <div key={label} className="bg-[#0C0C0F] px-4 py-5 text-center">
                <p className="font-display text-lg font-extrabold tracking-tight text-cream sm:text-xl">{value}</p>
                <p className="mt-1 text-xs text-cream/45">{label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
