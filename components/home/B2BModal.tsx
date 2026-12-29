"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Building2,
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { Modal } from "@/components/ui/Modal";
import { B2B_QUANTITIES, b2bSchema, fieldErrorsFrom } from "@/lib/schemas";
import { mailtoLink, whatsappLinkFor } from "@/lib/site-settings";
import { supabaseBrowser } from "@/lib/supabase/client";

interface B2BResult {
  ok: true;
  reference: string;
  message: string;
  whatsappUrl: string;
  mailtoUrl: string;
}

type FieldErrors = Record<string, string[]>;

const INITIAL_FORM = {
  companyName: "",
  contactName: "",
  email: "",
  phone: "",
  quantity: "",
  message: "",
};

type FormField = keyof typeof INITIAL_FORM;

/**
 * B2B / bulk inquiry modal (25+ cards).
 * Validates on the client for instant feedback, then sends the lead to the
 * Supabase function public.create_b2b_lead(), which re-validates and stores it.
 * On success it offers direct WhatsApp and email callback buttons pre-filled
 * with the lead reference.
 */
export function B2BModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const settings = useSiteSettings();
  const [form, setForm] = useState(INITIAL_FORM);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<B2BResult | null>(null);

  function reset(): void {
    setForm(INITIAL_FORM);
    setHoneypot("");
    setErrors({});
    setError(null);
    setSubmitting(false);
    setResult(null);
  }

  function handleClose(): void {
    onClose();
    if (result) reset();
  }

  // If the parent closes the modal programmatically after a successful request, clear it for next time.
  useEffect(() => {
    if (!open && result) reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function update(field: FormField, value: string): void {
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

    const payload = { ...form, website: honeypot };
    const checked = b2bSchema.safeParse(payload);
    if (!checked.success) {
      setErrors(fieldErrorsFrom(checked.error));
      setError("Please check the highlighted fields and try again.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = supabaseBrowser();
      if (!supabase) throw new Error("This form is not connected yet. Please try again later.");

      const { data: rpcData, error: rpcError } = await supabase.rpc("create_b2b_lead", {
        p_company_name: checked.data.companyName,
        p_contact_name: checked.data.contactName,
        p_email: checked.data.email,
        p_phone: checked.data.phone,
        p_quantity: checked.data.quantity,
        p_message: checked.data.message ?? "",
      });
      if (rpcError) throw new Error("We could not send your request. Please try again.");

      const data = rpcData as {
        ok?: boolean;
        field?: string;
        error?: string;
        reference?: string;
        message?: string;
      } | null;

      if (!data?.ok) {
        if (data?.field && data.error) {
          setErrors({ [data.field]: [data.error] });
          throw new Error(data.error);
        }
        throw new Error(data?.error || "We could not send your request. Please try again.");
      }

      const reference = data.reference ?? "";
      const summary = [
        `Bulk quote request: ${reference}`,
        `Company: ${checked.data.companyName}`,
        `Contact: ${checked.data.contactName}`,
        `Email: ${checked.data.email}`,
        `Phone: +91 ${checked.data.phone}`,
        `Quantity: ${checked.data.quantity} cards`,
        checked.data.message ? `Message: ${checked.data.message}` : "",
      ]
        .filter(Boolean)
        .join("\n");
      const waMessage = `Hi ${settings.name}, I just requested a bulk NFC card quote (${reference}) for ${checked.data.companyName}. Quantity: ${checked.data.quantity} cards. Please call me back.`;

      setResult({
        ok: true,
        reference,
        message: data.message ?? "Request received. Our enterprise team will call or email you within one business day.",
        whatsappUrl: whatsappLinkFor(settings.whatsappNumber, waMessage),
        mailtoUrl: mailtoLink(
          settings.enterpriseEmail,
          `Bulk NFC card quote — ${checked.data.companyName} (${reference})`,
          `${summary}\n\nPlease call or email me back.`,
        ),
      });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "We could not send your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function FieldError({ field }: { field: FormField }) {
    const messages = errors[field];
    if (!messages?.length) return null;
    return (
      <p id={`b2b-${field}-error`} className="field-error">
        {messages[0]}
      </p>
    );
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      eyebrow="Enterprise & bulk"
      title={result ? "Your bulk quote request" : "Let's build your card program"}
      maxWidthClass="sm:max-w-2xl"
    >
      {result ? (
        <div className="py-2 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald/15 text-emerald">
            <CheckCircle2 size={28} aria-hidden="true" />
          </span>
          <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-cream">Request received.</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-cream/60">{result.message}</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#DADADA] bg-[#F6F6F6] px-4 py-1.5 text-xs text-cream/55">
            Reference
            <span className="font-mono text-[13px] font-semibold tracking-wide text-gold">{result.reference}</span>
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <a href={result.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-emerald">
              <MessageCircle size={16} aria-hidden="true" />
              Continue on WhatsApp
            </a>
            <a href={result.mailtoUrl} className="btn btn-outline">
              <Mail size={16} aria-hidden="true" />
              Email the details
            </a>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="mt-5 text-xs text-cream/45 underline decoration-[#111111]/20 underline-offset-4 transition hover:text-cream"
          >
            Close
          </button>
        </div>
      ) : (
        <>
          <p className="text-sm leading-relaxed text-cream/55">
            For teams, franchises, events and bulk orders of 25+ cards. Share a few details and we&apos;ll send a
            custom quote with volume pricing.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {/* Honeypot — hidden from people, tempting to bots */}
            <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
              <label htmlFor="b2b-website">Website</label>
              <input
                id="b2b-website"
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
                <label htmlFor="b2b-company" className="field-label">
                  Company name
                </label>
                <input
                  id="b2b-company"
                  type="text"
                  value={form.companyName}
                  onChange={(event) => update("companyName", event.target.value)}
                  autoComplete="organization"
                  maxLength={100}
                  placeholder="e.g. Kettle & Clay Pvt. Ltd."
                  className="field"
                  aria-invalid={Boolean(errors.companyName?.length)}
                  aria-describedby={errors.companyName?.length ? "b2b-companyName-error" : undefined}
                />
                <FieldError field="companyName" />
              </div>

              <div>
                <label htmlFor="b2b-contact" className="field-label">
                  Your name
                </label>
                <input
                  id="b2b-contact"
                  type="text"
                  value={form.contactName}
                  onChange={(event) => update("contactName", event.target.value)}
                  autoComplete="name"
                  maxLength={60}
                  placeholder="Full name"
                  className="field"
                  aria-invalid={Boolean(errors.contactName?.length)}
                  aria-describedby={errors.contactName?.length ? "b2b-contactName-error" : undefined}
                />
                <FieldError field="contactName" />
              </div>

              <div>
                <label htmlFor="b2b-email" className="field-label">
                  Work email
                </label>
                <input
                  id="b2b-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => update("email", event.target.value)}
                  autoComplete="email"
                  maxLength={120}
                  placeholder="you@company.com"
                  className="field"
                  aria-invalid={Boolean(errors.email?.length)}
                  aria-describedby={errors.email?.length ? "b2b-email-error" : undefined}
                />
                <FieldError field="email" />
              </div>

              <div>
                <label htmlFor="b2b-phone" className="field-label">
                  Phone / WhatsApp
                </label>
                <input
                  id="b2b-phone"
                  type="tel"
                  inputMode="tel"
                  value={form.phone}
                  onChange={(event) => update("phone", event.target.value)}
                  autoComplete="tel"
                  maxLength={20}
                  placeholder="+91 98765 43210"
                  className="field"
                  aria-invalid={Boolean(errors.phone?.length)}
                  aria-describedby={errors.phone?.length ? "b2b-phone-error" : undefined}
                />
                <FieldError field="phone" />
              </div>
            </div>

            <div>
              <label htmlFor="b2b-quantity" className="field-label">
                How many cards do you need?
              </label>
              <select
                id="b2b-quantity"
                value={form.quantity}
                onChange={(event) => update("quantity", event.target.value)}
                className="field"
                aria-invalid={Boolean(errors.quantity?.length)}
                aria-describedby={errors.quantity?.length ? "b2b-quantity-error" : undefined}
              >
                <option value="">Select quantity</option>
                {B2B_QUANTITIES.map((quantity) => (
                  <option key={quantity} value={quantity}>
                    {quantity} cards
                  </option>
                ))}
              </select>
              <FieldError field="quantity" />
            </div>

            <div>
              <label htmlFor="b2b-message" className="field-label">
                Anything else? <span className="font-normal text-cream/35">(optional)</span>
              </label>
              <textarea
                id="b2b-message"
                rows={3}
                value={form.message}
                onChange={(event) => update("message", event.target.value)}
                maxLength={1000}
                placeholder="Timeline, branding needs, delivery cities…"
                className="field resize-y"
                aria-invalid={Boolean(errors.message?.length)}
                aria-describedby={errors.message?.length ? "b2b-message-error" : undefined}
              />
              <FieldError field="message" />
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
                  Sending request…
                </>
              ) : (
                <>
                  Request bulk quote
                  <Send size={16} aria-hidden="true" />
                </>
              )}
            </button>

            <div className="flex flex-col items-center justify-between gap-2 text-xs text-cream/40 sm:flex-row">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-emerald" aria-hidden="true" />
                Encrypted in transit. Never sold.
              </span>
              <a
                href={whatsappLinkFor(settings.whatsappNumber, `Hi ${settings.name}, I'd like to discuss a bulk NFC card order (25+ cards).`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-cream/65 transition hover:text-gold"
              >
                <Building2 size={13} aria-hidden="true" />
                Prefer to talk now? WhatsApp us
              </a>
            </div>
          </form>
        </>
      )}
    </Modal>
  );
}
