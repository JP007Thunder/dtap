"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  Loader2,
  Send,
  ShieldCheck,
  UserPlus,
  Wallet,
} from "lucide-react";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { affiliateSchema, fieldErrorsFrom } from "@/lib/schemas";
import { supabaseBrowser } from "@/lib/supabase/client";

type FieldErrors = Record<string, string[]>;
type PayoutMethod = "upi" | "bank";

interface AffiliateResult {
  ok: true;
  referralCode: string;
  referralLink: string;
  status: string;
  message: string;
}

const INITIAL = {
  fullName: "",
  email: "",
  phone: "",
  payoutMethod: "upi" as PayoutMethod,
  upiId: "",
  socialHandle: "",
};

/**
 * Partner registration form.
 * Client-side Zod validation gives instant feedback, then the application is
 * sent to the Supabase function public.create_affiliate(), which re-validates
 * the data, generates the unique referral code and stores the row.
 */
export default function AffiliateSignupForm() {
  const settings = useSiteSettings();
  const [form, setForm] = useState(INITIAL);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<AffiliateResult | null>(null);
  const [copied, setCopied] = useState<"link" | "code" | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const copyTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  function update<K extends keyof typeof INITIAL>(field: K, value: (typeof INITIAL)[K]): void {
    setForm((previous) => ({ ...previous, [field]: value }));
    if (errors[field]?.length) {
      setErrors((previous) => ({ ...previous, [field]: [] }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (submitting) return;

    setError(null);
    setErrors({});

    const payload = {
      ...form,
      upiId: form.payoutMethod === "upi" ? form.upiId : "",
      acceptTerms,
      website: honeypot,
    };
    const checked = affiliateSchema.safeParse(payload);
    if (!checked.success) {
      setErrors(fieldErrorsFrom(checked.error));
      setError("Please check the highlighted fields and try again.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = supabaseBrowser();
      if (!supabase) throw new Error("Applications are not connected yet. Please try again later.");

      const { data: rpcData, error: rpcError } = await supabase.rpc("create_affiliate", {
        p_full_name: checked.data.fullName,
        p_email: checked.data.email,
        p_phone: checked.data.phone,
        p_payout_method: checked.data.payoutMethod,
        p_upi_id: checked.data.upiId ?? "",
        p_social_handle: checked.data.socialHandle,
      });
      if (rpcError) throw new Error("We could not submit your application. Please try again.");

      const data = rpcData as {
        ok?: boolean;
        reason?: string;
        field?: string;
        error?: string;
        referral_code?: string;
        status?: string;
        message?: string;
      } | null;

      if (!data?.ok) {
        if (data?.reason === "duplicate_email") {
          setErrors({ email: ["This email is already registered."] });
          throw new Error(`An application already exists for this email. Write to ${settings.supportEmail} if you need help.`);
        }
        if (data?.field && data.error) {
          setErrors({ [data.field]: [data.error] });
          throw new Error(data.error);
        }
        throw new Error(data?.error || "We could not submit your application. Please try again.");
      }

      const referralCode = String(data.referral_code ?? "");
      const origin = settings.url || window.location.origin;
      setResult({
        ok: true,
        referralCode,
        referralLink: `${origin}/?ref=${referralCode}`,
        status: data.status ?? "pending_review",
        message: data.message ?? "Application received. We review new partners within 24 hours.",
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "We could not submit your application. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function copyText(text: string, kind: "link" | "code"): Promise<void> {
    setCopyError(null);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(null), 2200);
    } catch {
      setCopyError("Copying is blocked in this browser. Select the text and copy it manually.");
    }
  }

  function resetApplication(): void {
    setForm(INITIAL);
    setAcceptTerms(false);
    setHoneypot("");
    setErrors({});
    setError(null);
    setResult(null);
    setCopied(null);
    setCopyError(null);
  }

  function FieldError({ field }: { field: string }) {
    const messages = errors[field];
    if (!messages?.length) return null;
    return (
      <p id={`affiliate-${field}-error`} className="field-error">
        {messages[0]}
      </p>
    );
  }

  if (result) {
    return (
      <div className="glass rounded-[2rem] p-5 sm:p-7">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-emerald/15 text-emerald">
          <CheckCircle2 size={28} aria-hidden="true" />
        </span>
        <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-cream">Application received.</h3>
        <p className="mt-2 text-sm leading-relaxed text-cream/60">{result.message}</p>

        <div className="mt-6 space-y-3">
          <div>
            <p className="field-label">Your partner code</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 rounded-xl border border-gold/25 bg-gold/[0.07] px-4 py-3 font-mono text-lg font-bold tracking-[0.12em] text-gold-light">
                {result.referralCode}
              </code>
              <button
                type="button"
                onClick={() => void copyText(result.referralCode, "code")}
                className="btn btn-outline btn-sm h-[46px] shrink-0"
                aria-label="Copy partner code"
              >
                {copied === "code" ? <CheckCircle2 size={15} className="text-emerald" aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                {copied === "code" ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="affiliate-link" className="field-label">
              Your unique referral link
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="affiliate-link"
                type="text"
                readOnly
                value={result.referralLink}
                onFocus={(event) => event.currentTarget.select()}
                className="field flex-1 font-mono text-[12px]"
              />
              <button
                type="button"
                onClick={() => void copyText(result.referralLink, "link")}
                className="btn btn-gold btn-sm h-[46px] shrink-0"
              >
                {copied === "link" ? <CheckCircle2 size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                {copied === "link" ? "Link copied" : "Copy link"}
              </button>
            </div>
          </div>
          {copyError ? (
            <p role="alert" className="field-error">
              {copyError}
            </p>
          ) : null}
        </div>

        <div className="mt-6 rounded-2xl border border-[#DADADA] bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cream/40">What happens next</p>
          <ol className="mt-3 space-y-2.5 text-sm text-cream/60">
            {[
              "We review your profile and channel — usually within 24 hours.",
              "You receive approval, payout KYC details and your partner kit by email/WhatsApp.",
              "Share your link or code. Every confirmed order earns you ₹300, paid to UPI or bank.",
            ].map((step, index) => (
              <li key={step} className="flex items-start gap-2.5">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold/15 font-display text-[10px] font-bold text-gold">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        <button type="button" onClick={resetApplication} className="btn btn-outline mt-5 w-full">
          Submit another application
          <ArrowRight size={15} aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="glass rounded-[2rem] p-5 sm:p-7">
      <span className="eyebrow">Partner application</span>
      <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-cream sm:text-[1.7rem]">
        Apply to become a partner
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-cream/55">
        Takes about two minutes. Approved partners get a referral link, coupon code and launch kit.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        {/* Honeypot */}
        <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor="affiliate-website">Website</label>
          <input
            id="affiliate-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="affiliate-name" className="field-label">
              Full name
            </label>
            <input
              id="affiliate-name"
              type="text"
              value={form.fullName}
              onChange={(event) => update("fullName", event.target.value.replace(/[<>]/g, ""))}
              autoComplete="name"
              maxLength={60}
              placeholder="Your name"
              className="field"
              aria-invalid={Boolean(errors.fullName?.length)}
              aria-describedby={errors.fullName?.length ? "affiliate-fullName-error" : undefined}
            />
            <FieldError field="fullName" />
          </div>

          <div>
            <label htmlFor="affiliate-phone" className="field-label">
              Phone / WhatsApp
            </label>
            <input
              id="affiliate-phone"
              type="tel"
              inputMode="tel"
              value={form.phone}
              onChange={(event) => update("phone", event.target.value)}
              autoComplete="tel"
              maxLength={20}
              placeholder="+91 98765 43210"
              className="field"
              aria-invalid={Boolean(errors.phone?.length)}
              aria-describedby={errors.phone?.length ? "affiliate-phone-error" : undefined}
            />
            <FieldError field="phone" />
          </div>
        </div>

        <div>
          <label htmlFor="affiliate-email" className="field-label">
            Email address
          </label>
          <input
            id="affiliate-email"
            type="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            autoComplete="email"
            maxLength={120}
            placeholder="you@example.com"
            className="field"
            aria-invalid={Boolean(errors.email?.length)}
            aria-describedby={errors.email?.length ? "affiliate-email-error" : undefined}
          />
          <FieldError field="email" />
        </div>

        <div>
          <p className="field-label" id="payout-label">
            Payout preference
          </p>
          <div className="grid grid-cols-2 gap-2" role="group" aria-labelledby="payout-label">
            {(
              [
                { id: "upi", label: "UPI", note: "Fastest · usually instant" },
                { id: "bank", label: "Bank transfer", note: "IMPS / NEFT" },
              ] as const
            ).map((option) => {
              const active = form.payoutMethod === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    update("payoutMethod", option.id);
                    setErrors((previous) => ({ ...previous, upiId: [] }));
                  }}
                  className={`rounded-2xl border px-3.5 py-3 text-left transition ${
                    active
                      ? "border-gold/60 bg-gold/[0.08] shadow-[0_0_0_1px_rgba(42,157,244,0.25)]"
                      : "border-[#DADADA] bg-[#F6F6F6] hover:border-[#111111]"
                  }`}
                >
                  <span className="flex items-center gap-2 text-[13px] font-semibold text-cream">
                    <Wallet size={14} className={active ? "text-gold" : "text-cream/40"} aria-hidden="true" />
                    {option.label}
                  </span>
                  <span className="mt-1 block text-[11px] text-cream/40">{option.note}</span>
                </button>
              );
            })}
          </div>
          <FieldError field="payoutMethod" />
        </div>

        {form.payoutMethod === "upi" ? (
          <div>
            <label htmlFor="affiliate-upi" className="field-label">
              UPI ID
            </label>
            <input
              id="affiliate-upi"
              type="text"
              value={form.upiId}
              onChange={(event) => update("upiId", event.target.value.replace(/\s/g, ""))}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={100}
              placeholder="yourname@bank"
              className="field"
              aria-invalid={Boolean(errors.upiId?.length)}
              aria-describedby={errors.upiId?.length ? "affiliate-upiId-error" : undefined}
            />
            <FieldError field="upiId" />
          </div>
        ) : (
          <div className="flex items-start gap-3 rounded-2xl border border-[#DADADA] bg-[#F6F6F6] p-3.5 text-xs leading-relaxed text-cream/50">
            <Wallet size={15} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
            <p>
              We&apos;ll collect your account number and IFSC after approval, along with a quick KYC check. Bank
              payouts arrive within 1 business day of confirmation.
            </p>
          </div>
        )}

        <div>
          <label htmlFor="affiliate-social" className="field-label">
            Your social handle or channel link
          </label>
          <input
            id="affiliate-social"
            type="text"
            value={form.socialHandle}
            onChange={(event) => update("socialHandle", event.target.value.replace(/[<>]/g, ""))}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={100}
            placeholder="@yourhandle or a link to your page"
            className="field"
            aria-invalid={Boolean(errors.socialHandle?.length)}
            aria-describedby={errors.socialHandle?.length ? "affiliate-socialHandle-error" : undefined}
          />
          <FieldError field="socialHandle" />
        </div>

        <div>
          <label htmlFor="affiliate-terms" className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-cream/55">
            <input
              id="affiliate-terms"
              type="checkbox"
              checked={acceptTerms}
              onChange={(event) => {
                setAcceptTerms(event.target.checked);
                if (errors.acceptTerms?.length) setErrors((previous) => ({ ...previous, acceptTerms: [] }));
              }}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-[#DADADA] bg-[#F6F6F6] accent-[#2A9DF4]"
              aria-invalid={Boolean(errors.acceptTerms?.length)}
              aria-describedby={errors.acceptTerms?.length ? "affiliate-acceptTerms-error" : undefined}
            />
            <span>
              I agree to the{" "}
              <Link href="/terms" className="text-cream/80 underline decoration-[#111111]/20 underline-offset-2 hover:text-gold">
                Terms &amp; Conditions
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="text-cream/80 underline decoration-[#111111]/20 underline-offset-2 hover:text-gold">
                Privacy Policy
              </Link>
              , and confirm the details above are mine.
            </span>
          </label>
          <FieldError field="acceptTerms" />
        </div>

        {error ? (
          <p role="alert" className="rounded-xl border border-red-400/25 bg-red-400/[0.07] px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </p>
        ) : null}

        <button type="submit" disabled={submitting} className="btn btn-gold btn-lg w-full">
          {submitting ? (
            <>
              <Loader2 size={17} className="animate-spin" aria-hidden="true" />
              Submitting application…
            </>
          ) : (
            <>
              Submit partner application
              <Send size={16} aria-hidden="true" />
            </>
          )}
        </button>

        <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-cream/35">
          <ShieldCheck size={12} className="text-emerald" aria-hidden="true" />
          Encrypted in transit and at rest. We never sell your details.
        </p>
      </form>
    </div>
  );
}
