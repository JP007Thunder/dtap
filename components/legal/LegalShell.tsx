import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, MessageCircle, ShieldCheck } from "lucide-react";
import { whatsappLinkFor, type SiteConfig } from "@/lib/site-settings";

export interface LegalSection {
  id: string;
  title: string;
  content: ReactNode;
}

/**
 * Shared layout for all commercial/legal pages: breadcrumb, title, summary,
 * sticky table of contents, numbered sections and a support card.
 */
export function LegalShell({
  settings,
  title,
  summary,
  updated,
  sections,
  eyebrow = "Legal & compliance",
  children,
}: {
  settings: SiteConfig;
  title: string;
  summary: ReactNode;
  updated?: string;
  sections: LegalSection[];
  eyebrow?: string;
  children?: ReactNode;
}) {
  const updatedLabel = updated ?? settings.policyUpdated;
  const toc = (
    <ol className="mt-3 space-y-1 text-[13px]">
      {sections.map((section, index) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            className="block rounded-lg px-2 py-1.5 leading-snug text-cream/55 transition hover:bg-[#F6F6F6] hover:text-gold"
          >
            <span className="mr-1.5 font-mono text-[10px] text-cream/25">{String(index + 1).padStart(2, "0")}</span>
            {section.title}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="relative overflow-hidden pb-24 pt-28 sm:pt-32">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-grid mask-fade-b opacity-40" />
        <div className="absolute -right-32 top-10 h-96 w-96 rounded-full bg-gold/[0.08] blur-[120px]" />
        <div className="absolute -left-24 top-1/2 h-80 w-80 rounded-full bg-emerald/[0.06] blur-[110px]" />
      </div>

      <div className="container-x relative">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full text-xs font-medium text-cream/45 transition hover:text-gold"
        >
          <ArrowLeft size={13} aria-hidden="true" />
          Back to home
        </Link>

        <header className="mt-6 max-w-3xl">
          <span className="eyebrow">
            <ShieldCheck size={12} aria-hidden="true" />
            {eyebrow}
          </span>
          <h1 className="mt-4 text-balance font-display text-4xl font-extrabold leading-[1.06] tracking-[-0.04em] text-cream sm:text-5xl">
            {title}
          </h1>
          <div className="mt-4 text-pretty text-[15px] leading-relaxed text-cream/60 sm:text-base">{summary}</div>
          <p className="mt-4 text-xs text-cream/35">
            Last updated: {updatedLabel} · {settings.legalName}, India
          </p>
        </header>

        <div className="mt-10 grid gap-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-12">
          {/* Desktop table of contents */}
          <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
            <nav aria-label="On this page" className="rounded-2xl border border-[#DADADA] bg-white p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/35">On this page</p>
              <div className="mt-1 max-h-[62vh] overflow-y-auto pr-1">{toc}</div>
            </nav>
            <div className="mt-4 rounded-2xl border border-[#DADADA] bg-white p-4 text-xs leading-relaxed text-cream/45">
              Need help reading this policy or exercising a data right? Write to{" "}
              <a
                href={`mailto:${settings.grievanceEmail}`}
                className="break-all text-cream/70 underline decoration-[#111111]/20 underline-offset-2 hover:text-gold"
              >
                {settings.grievanceEmail}
              </a>
              .
            </div>
          </aside>

          <div className="min-w-0">
            {/* Mobile table of contents */}
            <details className="mb-5 rounded-2xl border border-[#DADADA] bg-white px-4 py-3 lg:hidden">
              <summary className="cursor-pointer select-none text-sm font-semibold text-cream/80">
                On this page ({sections.length} sections)
              </summary>
              {toc}
            </details>

            <div className="space-y-4 sm:space-y-5">
              {sections.map((section, index) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-28 rounded-3xl border border-[#DADADA] bg-white p-5 sm:p-7"
                >
                  <div className="flex items-start gap-3.5">
                    <span className="mt-0.5 font-mono text-xs font-semibold tracking-tight text-gold/70">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h2 className="font-display text-xl font-bold leading-snug tracking-[-0.02em] text-cream sm:text-2xl">
                      {section.title}
                    </h2>
                  </div>
                  <div className="legal-prose mt-4">{section.content}</div>
                </section>
              ))}
            </div>

            {children}

            <div className="mt-6 rounded-3xl border border-gold/20 bg-gold/[0.05] p-5 sm:p-6">
              <h2 className="font-display text-lg font-bold tracking-tight text-cream">Questions about this page?</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-cream/55">
                Email our support team and we will reply within 2 business days. For privacy or grievance requests,
                write to our Grievance Officer at{" "}
                <a
                  href={`mailto:${settings.grievanceEmail}`}
                  className="break-all text-gold underline decoration-gold/30 underline-offset-4"
                >
                  {settings.grievanceEmail}
                </a>
                .
              </p>
              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                <a href={`mailto:${settings.supportEmail}`} className="btn btn-gold btn-sm">
                  <Mail size={14} aria-hidden="true" />
                  Email support
                </a>
                <a
                  href={whatsappLinkFor(settings.whatsappNumber, `Hi ${settings.name}, I have a question about your policies.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  <MessageCircle size={14} className="text-emerald" aria-hidden="true" />
                  WhatsApp us
                </a>
                <Link href="/contact" className="btn btn-outline btn-sm">
                  Contact &amp; compliance
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
