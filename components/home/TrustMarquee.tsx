const INDUSTRIES = [
  "Cafés & Bakeries",
  "Clinics & Dentists",
  "Salons & Spas",
  "Real Estate",
  "Coaches & Consultants",
  "Design Studios",
  "Boutiques",
  "Gyms & Fitness",
  "Event Planners",
  "Cloud Kitchens",
];

/** Infinite industry strip (pure CSS marquee; pauses on hover and for reduced motion). */
export default function TrustMarquee() {
  return (
    <section aria-label="Businesses that use smart NFC cards" className="border-y border-white/[0.06] bg-white/[0.015] py-5">
      <div className="container-x flex items-center gap-5">
        <span className="hidden shrink-0 text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/35 md:block">
          Built for
        </span>
        <div className="mask-fade-x relative flex-1 overflow-hidden">
          <div className="flex w-max animate-marquee items-center hover:[animation-play-state:paused]">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
                {INDUSTRIES.map((industry) => (
                  <span
                    key={`${copy}-${industry}`}
                    className="flex items-center whitespace-nowrap px-5 font-display text-sm font-semibold tracking-tight text-cream/55 sm:px-7 sm:text-base"
                  >
                    {industry}
                    <span className="ml-5 inline-block h-1.5 w-1.5 rotate-45 bg-gold/50 sm:ml-7" aria-hidden="true" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
