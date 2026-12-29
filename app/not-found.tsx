import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Nfc } from "lucide-react";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <section className="relative flex min-h-[72vh] items-center overflow-hidden pb-20 pt-32">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-grid mask-fade-b opacity-40" />
        <div className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.1] blur-[110px]" />
      </div>
      <div className="container-x text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gold-gradient text-white shadow-glow-gold">
          <Nfc size={26} aria-hidden="true" />
        </span>
        <p className="mt-6 font-display text-[5rem] font-extrabold leading-none tracking-[-0.06em] text-ink/[0.08] sm:text-[8rem]" aria-hidden="true">
          404
        </p>
        <h1 className="-mt-6 text-balance font-display text-3xl font-extrabold leading-tight tracking-[-0.035em] text-cream sm:text-5xl">
          This tap leads <span className="gold-text">nowhere.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-cream/55">
          The page you were looking for moved or never existed. Let&apos;s get you back to something that works.
        </p>
        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <Link href="/" className="btn btn-gold">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to home
          </Link>
          <Link href="/#pricing" className="btn btn-outline">
            See pricing
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
