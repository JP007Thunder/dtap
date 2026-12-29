"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  MessageCircle,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { FallbackCard } from "@/components/three/FallbackCard";
import {
  REFERRAL_STORAGE_KEY,
  clearStoredDesign,
  loadStoredDesign,
} from "@/lib/card-storage";
import { validateLogoFile } from "@/lib/logo-rules";
import { callPayments } from "@/lib/supabase/functions";
import { uploadCustomerLogo } from "@/lib/supabase/settings";
import {
  FINISHES,
  TIER_ORDER,
  discountPercent,
  formatINR,
  getFinish,
  resolveProducts,
  savingsFor,
  type FinishId,
  type TierId,
} from "@/lib/pricing";
import { checkoutSchema, fieldErrorsFrom } from "@/lib/schemas";
import { whatsappLinkFor } from "@/lib/site-settings";
import { INDIAN_STATES } from "@/lib/states";

type FieldErrors = Record<string, string[]>;

interface CheckoutFormState {
  fullName: string;
  email: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  printName: string;
  printTitle: string;
  referralCode: string;
}

const INITIAL_FORM: CheckoutFormState = {
  fullName: "",
  email: "",
  phone: "",
  addressLine: "",
  city: "",
  state: "",
  pincode: "",
  printName: "",
  printTitle: "",
  referralCode: "",
};

const FIELD_IDS: Record<string, string> = {
  "customer.fullName": "co-full-name",
  "customer.email": "co-email",
  "customer.phone": "co-phone",
  "customer.addressLine": "co-address",
  "customer.city": "co-city",
  "customer.state": "co-state",
  "customer.pincode": "co-pincode",
  "customization.printName": "co-print-name",
  "customization.printTitle": "co-print-title",
  referralCode: "co-referral",
  acceptTerms: "co-terms",
};

interface SuccessState {
  orderId: string;
  demo: boolean;
  amount: number;
  tier: TierId;
  finish: FinishId;
  email: string;
}

interface CheckoutApiResponse {
  ok?: boolean;
  error?: string;
  fieldErrors?: FieldErrors;
  orderId?: string;
  demo?: boolean;
  keyId?: string;
  razorpayOrderId?: string;
  amount?: number;
  currency?: string;
}

interface VerifyApiResponse {
  ok?: boolean;
  error?: string;
  orderId?: string;
  amount?: number;
}

/** Dynamically load Razorpay Checkout only when a live order exists. */
function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>("script[data-razorpay-checkout]");
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.dataset.razorpayCheckout = "true";
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
    // Safety net in case the script hangs on a poor connection.
    window.setTimeout(() => resolve(Boolean(window.Razorpay)), 12_000);
  });
}

function StepCard({
  step,
  title,
  description,
  children,
}: {
  step: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="glass rounded-[1.75rem] p-5 sm:p-6">
      <div className="flex items-start gap-3.5">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-gold/30 bg-gold/[0.08] font-display text-[11px] font-bold text-gold">
          {step}
        </span>
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-cream sm:text-xl">{title}</h2>
          {description ? <p className="mt-1 text-[13px] leading-relaxed text-cream/45">{description}</p> : null}
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default function CheckoutClient() {
  const settings = useSiteSettings();
  const [tier, setTier] = useState<TierId>("business");
  const [finish, setFinish] = useState<FinishId>("matte");
  const [form, setForm] = useState<CheckoutFormState>(INITIAL_FORM);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [designApplied, setDesignApplied] = useState(false);

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoName, setLogoName] = useState("");
  const [logoError, setLogoError] = useState<string | null>(null);
  const [logoDragging, setLogoDragging] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [progressLabel, setProgressLabel] = useState("Starting secure checkout…");
  const [success, setSuccess] = useState<SuccessState | null>(null);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const logoObjectUrlRef = useRef<string | null>(null);
  const logoRequestRef = useRef(0);

  // Prefill the print details saved by the Live Customizer + any partner referral code.
  useEffect(() => {
    // ?tier=personal|business|signature picks the starting plan (static build: read in the browser).
    try {
      const requested = new URLSearchParams(window.location.search).get("tier");
      if (requested && (TIER_ORDER as readonly string[]).includes(requested)) setTier(requested as TierId);
    } catch {
      // Ignore malformed URLs and keep the default plan.
    }
    const stored = loadStoredDesign();
    if (stored) {
      setForm((previous) => ({
        ...previous,
        printName: stored.name,
        printTitle: stored.title,
      }));
      setFinish(stored.finish);
      setDesignApplied(true);
    }
    try {
      const ref = (window.localStorage.getItem(REFERRAL_STORAGE_KEY) ?? "").trim().toUpperCase();
      if (/^[A-Z0-9]{4,16}$/.test(ref)) {
        setForm((previous) => ({ ...previous, referralCode: ref }));
      }
    } catch {
      // Storage blocked — visitor can type a partner code manually.
    }
  }, []);

  // Revoke the logo preview URL on unmount.
  useEffect(
    () => () => {
      if (logoObjectUrlRef.current) URL.revokeObjectURL(logoObjectUrlRef.current);
    },
    [],
  );

  const products = resolveProducts(settings.pricing);
  const product = products[tier];
  const finishOption = getFinish(finish);
  const previewName = form.printName.replace(/\s+/g, " ").trim() || "Your Name";
  const previewTitle = form.printTitle.replace(/\s+/g, " ").trim() || "Your Title";

  function clearFieldError(key: string): void {
    setFieldErrors((previous) => {
      if (!previous[key]?.length) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }

  function focusFirstError(errors: FieldErrors): void {
    for (const key of Object.keys(FIELD_IDS)) {
      if (!errors[key]?.length) continue;
      const element = document.getElementById(FIELD_IDS[key]);
      if (element) {
        element.focus({ preventScroll: true });
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
    }
  }

  function updateCustomer(
    field: "fullName" | "email" | "phone" | "addressLine" | "city" | "state" | "pincode",
    value: string,
  ): void {
    setForm((previous) => ({ ...previous, [field]: value }));
    clearFieldError(`customer.${field}`);
  }

  function updatePrint(field: "printName" | "printTitle", value: string): void {
    setForm((previous) => ({ ...previous, [field]: value.replace(/[<>]/g, "") }));
    clearFieldError(`customization.${field}`);
  }

  function releaseLogoUrl(): void {
    if (logoObjectUrlRef.current) {
      URL.revokeObjectURL(logoObjectUrlRef.current);
      logoObjectUrlRef.current = null;
    }
  }

  async function handleLogoFile(file: File | null | undefined): Promise<void> {
    setLogoError(null);
    clearFieldError("customization.logoUploadId");
    if (!file) return;

    const requestId = logoRequestRef.current + 1;
    logoRequestRef.current = requestId;

    const validationError = await validateLogoFile(file);
    if (requestId !== logoRequestRef.current) return; // a newer selection won
    if (validationError) {
      setLogoError(validationError);
      return;
    }

    releaseLogoUrl();
    const url = URL.createObjectURL(file);
    logoObjectUrlRef.current = url;
    setLogoFile(file);
    setLogoPreview(url);
    setLogoName(file.name.slice(0, 70));
    if (logoInputRef.current) logoInputRef.current.value = "";
  }

  function removeLogo(): void {
    logoRequestRef.current += 1;
    releaseLogoUrl();
    setLogoFile(null);
    setLogoPreview(null);
    setLogoName("");
    setLogoError(null);
    clearFieldError("customization.logoUploadId");
    if (logoInputRef.current) logoInputRef.current.value = "";
  }

  function completeOrder(next: SuccessState): void {
    setSuccess(next);
    setSubmitting(false);
    setProgressLabel("");
    clearStoredDesign();
    try {
      window.localStorage.removeItem(REFERRAL_STORAGE_KEY);
    } catch {
      /* ignore */
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function verifyPayment(
    orderId: string,
    fallbackAmount: number,
    response: RazorpaySuccessResponse,
    meta: { tier: TierId; finish: FinishId; email: string },
  ): Promise<void> {
    setProgressLabel("Verifying payment…");
    try {
      const { ok, data } = await callPayments<VerifyApiResponse>("verify", {
        orderId,
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature,
      });
      if (!ok || !data?.ok) {
        setSubmitting(false);
        setError(
          data?.error ||
            `We could not verify this payment. If money was deducted, contact ${settings.supportEmail} with order ID ${orderId}.`,
        );
        return;
      }
      completeOrder({
        orderId,
        demo: false,
        amount: data.amount ?? fallbackAmount,
        tier: meta.tier,
        finish: meta.finish,
        email: meta.email,
      });
    } catch {
      setSubmitting(false);
      setError(
        `We could not verify this payment. If money was deducted, contact ${settings.supportEmail} with order ID ${orderId}.`,
      );
    }
  }

  async function openRazorpay(
    data: { orderId: string; amount: number; keyId: string; razorpayOrderId: string },
    meta: { tier: TierId; finish: FinishId; email: string; customerName: string; phone: string },
  ): Promise<void> {
    setProgressLabel("Opening secure payment…");
    const loaded = await loadRazorpayScript();
    const RazorpayCtor = typeof window !== "undefined" ? window.Razorpay : undefined;
    if (!loaded || !RazorpayCtor) {
      setSubmitting(false);
      setError("Could not load the secure payment window. Check your connection and try again.");
      return;
    }

    try {
      const options: RazorpayOptions = {
        key: data.keyId,
        amount: Math.round(data.amount * 100), // paise — must match the server-created order
        currency: "INR",
        name: settings.name,
        description: `${products[meta.tier].name} · ${getFinish(meta.finish).name}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: meta.customerName,
          email: meta.email,
          contact: `+91${meta.phone}`,
        },
        notes: { orderId: data.orderId },
        theme: { color: "#2A9DF4", backdrop_color: "#FFFFFF" },
        handler: (response) => {
          void verifyPayment(data.orderId, data.amount, response, meta);
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            setError(
              (previous) =>
                previous ??
                "Payment window closed before completion. No money was deducted — you can try again when ready.",
            );
          },
        },
      };
      const instance = new RazorpayCtor(options);
      instance.on("payment.failed", () => {
        setSubmitting(false);
        setError(
          "The payment did not go through. No money was deducted. Retry inside the payment window, or close it and try again.",
        );
      });
      instance.open();
      setProgressLabel("Waiting for payment…");
    } catch {
      setSubmitting(false);
      setError("Could not open the secure payment window. Please try again in a moment.");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (submitting) return;

    setError(null);
    setFieldErrors({});

    // Client-side validation mirrors the server schema. The server validates again.
    const candidate = {
      tier,
      customer: {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        addressLine: form.addressLine,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
      },
      customization: {
        printName: form.printName,
        printTitle: form.printTitle,
        finish,
        logoUploadId: "",
      },
      referralCode: form.referralCode.trim().toUpperCase(),
      acceptTerms,
      website: honeypot,
    };
    const checked = checkoutSchema.safeParse(candidate);
    if (!checked.success) {
      const errors = fieldErrorsFrom(checked.error);
      setFieldErrors(errors);
      setError("Please check the highlighted fields and try again.");
      focusFirstError(errors);
      return;
    }

    setSubmitting(true);
    setProgressLabel("Preparing your order…");

    try {
      // 1. Upload the logo first to private Supabase Storage (validated here, never public).
      let logoUploadId = "";
      if (logoFile) {
        setProgressLabel("Uploading logo securely…");
        try {
          logoUploadId = await uploadCustomerLogo(logoFile);
        } catch (uploadError) {
          const message =
            uploadError instanceof Error ? uploadError.message : "We could not upload your logo. Please try another file.";
          setLogoError(message);
          throw new Error(message);
        }
      }

      // 2. Create the order. Only the tier id is sent — never a price.
      setProgressLabel("Creating your order…");
      const { ok: checkoutOk, status: checkoutStatus, data: checkoutData } = await callPayments<CheckoutApiResponse>(
        "checkout",
        {
          ...checked.data,
          customization: { ...checked.data.customization, logoUploadId },
          referralCode: checked.data.referralCode ?? "",
        },
      );

      if (checkoutStatus === 0) {
        throw new Error("Checkout is not connected yet. Please try again a little later or message us on WhatsApp.");
      }

      if (!checkoutOk || !checkoutData?.ok || !checkoutData.orderId || typeof checkoutData.amount !== "number") {
        if (checkoutData?.fieldErrors) {
          setFieldErrors(checkoutData.fieldErrors);
          focusFirstError(checkoutData.fieldErrors);
        }
        throw new Error(checkoutData?.error || "We could not start checkout. Please try again in a moment.");
      }

      // 3a. Demo mode (no Razorpay keys configured on the server) — no money moves.
      if (checkoutData.demo) {
        completeOrder({
          orderId: checkoutData.orderId,
          demo: true,
          amount: checkoutData.amount,
          tier,
          finish,
          email: checked.data.customer.email,
        });
        return;
      }

      // 3b. Live mode — open Razorpay Checkout using the server-created order.
      if (!checkoutData.keyId || !checkoutData.razorpayOrderId) {
        throw new Error("The payment gateway response was incomplete. Please try again.");
      }
      await openRazorpay(
        {
          orderId: checkoutData.orderId,
          amount: checkoutData.amount,
          keyId: checkoutData.keyId,
          razorpayOrderId: checkoutData.razorpayOrderId,
        },
        {
          tier,
          finish,
          email: checked.data.customer.email,
          customerName: checked.data.customer.fullName,
          phone: checked.data.customer.phone,
        },
      );
    } catch (submitError) {
      setSubmitting(false);
      setError(submitError instanceof Error ? submitError.message : "Something went wrong. Please try again.");
    }
  }

  /* ───────────────────────── Success screen ───────────────────────── */

  if (success) {
    const successProduct = products[success.tier];
    const successFinish = getFinish(success.finish);
    const supportMessage = `Hi ${settings.name}, I need help with my order ${success.orderId} (${successProduct.name}, ${successFinish.name}).`;

    return (
      <section className="relative overflow-hidden pb-24 pt-28 sm:pt-32">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="absolute left-1/2 top-0 h-96 w-[44rem] -translate-x-1/2 rounded-full bg-emerald/[0.12] blur-[120px]" />
          <div className="absolute inset-0 bg-grid mask-fade-b opacity-40" />
        </div>

        <div className="container-x relative">
          <div className="glass-strong mx-auto max-w-3xl rounded-[2rem] p-6 text-center sm:p-10">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald/15 text-emerald">
              <CheckCircle2 size={32} aria-hidden="true" />
            </span>
            <span className="eyebrow mt-5 justify-center">
              {success.demo ? "Demo order reserved" : "Payment successful"}
            </span>
            <h1 className="mt-3 text-balance font-display text-3xl font-extrabold leading-[1.1] tracking-[-0.035em] text-cream sm:text-4xl">
              {success.demo ? (
                <>
                  Your card is reserved. <span className="gold-text">No payment was taken.</span>
                </>
              ) : (
                <>
                  Order confirmed. <span className="gold-text">Let&apos;s make it yours.</span>
                </>
              )}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-cream/60 sm:text-[15px]">
              {success.demo
                ? "Razorpay keys are not configured on this server yet, so this order is saved in transparent demo mode. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to accept live payments."
                : "Your payment is verified and your order is locked in. Our design team will contact you on WhatsApp or email within one business day to collect your links and share a print proof."}
            </p>

            <dl className="mx-auto mt-7 grid max-w-xl gap-px overflow-hidden rounded-2xl border border-[#DADADA] bg-[#DADADA] text-left sm:grid-cols-2">
              <div className="bg-[#F6F6F6] p-4">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/35">Order ID</dt>
                <dd className="mt-1 break-all font-mono text-sm font-semibold text-gold">{success.orderId}</dd>
              </div>
              <div className="bg-[#F6F6F6] p-4">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/35">
                  {success.demo ? "Amount due (not charged)" : "Amount paid"}
                </dt>
                <dd className="mt-1 font-display text-lg font-bold text-cream">{formatINR(success.amount)}</dd>
              </div>
              <div className="bg-[#F6F6F6] p-4">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/35">Card</dt>
                <dd className="mt-1 text-sm text-cream/80">
                  {successProduct.name} · {successFinish.name}
                </dd>
              </div>
              <div className="bg-[#F6F6F6] p-4">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/35">Updates sent to</dt>
                <dd className="mt-1 break-all text-sm text-cream/80">{success.email}</dd>
              </div>
            </dl>

            {success.demo ? (
              <p className="mx-auto mt-5 flex max-w-xl items-start gap-2.5 rounded-2xl border border-gold/20 bg-gold/[0.06] p-3.5 text-left text-xs leading-relaxed text-cream/60">
                <AlertCircle size={15} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                <span>
                  This is a demo confirmation, not a tax invoice or proof of payment. Configure Razorpay keys and the
                  webhook secret in <code className="rounded bg-[#EEEEEE] px-1 py-0.5 text-[11px] text-cream/75">.env.local</code>{" "}
                  to take live UPI and card payments.
                </span>
              </p>
            ) : null}

            <div className="mx-auto mt-7 grid max-w-xl gap-3 text-left sm:grid-cols-3">
              {[
                { title: "We reach out", body: "Within 1 business day on WhatsApp or email to collect your links and brand assets." },
                { title: "You approve the proof", body: "We share a digital design proof. Printing starts only after your yes." },
                { title: "Printed, encoded, shipped", body: "Your card is produced, tap-tested and dispatched with tracking." },
              ].map((item, index) => (
                <div key={item.title} className="rounded-2xl border border-[#DADADA] bg-[#F6F6F6] p-4">
                  <span className="font-display text-[11px] font-bold tracking-[0.16em] text-gold">0{index + 1}</span>
                  <p className="mt-1.5 text-sm font-semibold text-cream">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-cream/45">{item.body}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/" className="btn btn-gold">
                <ArrowLeft size={16} aria-hidden="true" />
                Back to home
              </Link>
              <a href={whatsappLinkFor(settings.whatsappNumber, supportMessage)} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                <MessageCircle size={16} className="text-emerald" aria-hidden="true" />
                WhatsApp support
              </a>
            </div>
            <p className="mt-4 text-xs text-cream/35">
              Need help? Email{" "}
              <a href={`mailto:${settings.supportEmail}`} className="text-cream/60 underline decoration-[#111111]/20 underline-offset-4 hover:text-gold">
                {settings.supportEmail}
              </a>{" "}
              with your order ID.
            </p>
          </div>
        </div>
      </section>
    );
  }

  /* ───────────────────────── Checkout form ───────────────────────── */

  return (
    <section className="relative overflow-hidden pb-24 pt-28 sm:pt-32">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-grid mask-fade-b opacity-40" />
        <div className="absolute right-0 top-0 h-96 w-96 rounded-full bg-gold/[0.09] blur-[120px]" />
        <div className="absolute bottom-20 left-0 h-80 w-80 rounded-full bg-emerald/[0.07] blur-[110px]" />
      </div>

      <div className="container-x relative">
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow justify-center">
            <Lock size={12} aria-hidden="true" />
            Secure checkout
          </span>
          <h1 className="mt-4 text-balance font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.04em] text-cream sm:text-5xl">
            Almost there. <span className="gold-text">Your card is waiting.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-cream/55 sm:text-[15px]">
            Confirm your print details and delivery address. Prices are verified securely on our server before
            payment — what you see here is exactly what you pay.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="chip">
              <Lock size={12} className="text-gold" aria-hidden="true" />
              Server-verified pricing
            </span>
            <span className="chip">
              <ShieldCheck size={12} className="text-emerald" aria-hidden="true" />
              Razorpay · UPI · Cards · Netbanking
            </span>
            <span className="chip">
              <ReceiptText size={12} className="text-gold" aria-hidden="true" />
              GST-ready invoice
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mx-auto mt-10 grid max-w-6xl items-start gap-6 lg:mt-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8">
          <div className="space-y-5">
            {/* Step 01 — plan */}
            <StepCard step="01" title="Choose your card" description="Launch pricing is applied automatically.">
              <fieldset>
                <legend className="sr-only">Card plan</legend>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {TIER_ORDER.map((tierId) => {
                    const option = products[tierId];
                    const active = tier === tierId;
                    return (
                      <label
                        key={tierId}
                        className={`relative cursor-pointer rounded-2xl border p-3.5 transition duration-200 ${
                          active
                            ? "border-gold/60 bg-gold/[0.08] shadow-[0_0_0_1px_rgba(42,157,244,0.25)]"
                            : "border-[#DADADA] bg-[#F6F6F6] hover:border-[#111111]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="tier"
                          value={tierId}
                          checked={active}
                          onChange={() => setTier(tierId)}
                          className="sr-only"
                        />
                        <span className="flex items-start justify-between gap-2">
                          <span className="text-[13px] font-semibold leading-tight text-cream">{option.name}</span>
                          <span
                            className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
                              active ? "border-gold bg-gold text-[#111111]" : "border-[#DADADA]"
                            }`}
                            aria-hidden="true"
                          >
                            {active ? <Check size={10} strokeWidth={3.5} /> : null}
                          </span>
                        </span>
                        <span className="mt-2.5 flex flex-wrap items-baseline gap-x-2">
                          <span className="font-display text-xl font-extrabold tracking-tight text-cream">
                            {formatINR(option.price)}
                          </span>
                          <s className="text-xs text-cream/35">{formatINR(option.originalPrice)}</s>
                        </span>
                        {discountPercent(option) > 0 ? (
                          <span className="mt-1 block text-[11px] text-emerald-light">
                            Save {formatINR(savingsFor(option))} · {discountPercent(option)}% off
                          </span>
                        ) : null}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </StepCard>

            {/* Step 02 — print */}
            <StepCard
              step="02"
              title="Customize your print"
              description="Printed exactly as entered. We send a proof before production."
            >
              {designApplied ? (
                <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald/20 bg-emerald/[0.07] px-3 py-1.5 text-[11px] font-medium text-emerald-light">
                  <CheckCircle2 size={13} aria-hidden="true" />
                  Your customizer design was applied
                </p>
              ) : null}

              <div>
                <p className="field-label">Card finish</p>
                <div className="grid grid-cols-3 gap-2" role="group" aria-label="Card finish">
                  {FINISHES.map((option) => {
                    const active = finish === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setFinish(option.id)}
                        className={`flex flex-col items-center gap-2 rounded-2xl border px-2 py-3 text-center transition sm:flex-row sm:text-left ${
                          active
                            ? "border-gold/60 bg-gold/[0.08]"
                            : "border-[#DADADA] bg-[#F6F6F6] hover:border-[#111111]"
                        }`}
                      >
                        <span
                          className="h-7 w-7 shrink-0 rounded-full border border-[#DADADA]"
                          style={{ background: option.swatch }}
                          aria-hidden="true"
                        />
                        <span className="text-[11px] font-semibold leading-tight text-cream/85 sm:text-xs">
                          {option.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-[11px] text-cream/35">{finishOption.note}</p>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="co-print-name" className="field-label">
                    Name on card
                  </label>
                  <input
                    id="co-print-name"
                    type="text"
                    value={form.printName}
                    onChange={(event: ChangeEvent<HTMLInputElement>) => updatePrint("printName", event.target.value)}
                    maxLength={60}
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="NAME OF THE CARD"
                    className="field"
                    aria-invalid={Boolean(fieldErrors["customization.printName"]?.length)}
                    aria-describedby={fieldErrors["customization.printName"]?.length ? "co-print-name-error" : undefined}
                  />
                  {fieldErrors["customization.printName"]?.length ? (
                    <p id="co-print-name-error" className="field-error">
                      {fieldErrors["customization.printName"][0]}
                    </p>
                  ) : null}
                </div>
                <div>
                  <label htmlFor="co-print-title" className="field-label">
                    Title or business
                  </label>
                  <input
                    id="co-print-title"
                    type="text"
                    value={form.printTitle}
                    onChange={(event: ChangeEvent<HTMLInputElement>) => updatePrint("printTitle", event.target.value)}
                    maxLength={70}
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="e.g. Founder, Studio Noor"
                    className="field"
                    aria-invalid={Boolean(fieldErrors["customization.printTitle"]?.length)}
                    aria-describedby={fieldErrors["customization.printTitle"]?.length ? "co-print-title-error" : undefined}
                  />
                  {fieldErrors["customization.printTitle"]?.length ? (
                    <p id="co-print-title-error" className="field-error">
                      {fieldErrors["customization.printTitle"][0]}
                    </p>
                  ) : null}
                </div>
              </div>

              {/* Logo upload */}
              <div className="mt-5">
                <p className="field-label">
                  Logo <span className="font-normal text-cream/35">(optional)</span>
                </p>
                <input
                  ref={logoInputRef}
                  id="co-logo"
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,.png,.jpg,.jpeg,.svg"
                  className="sr-only"
                  onChange={(event) => {
                    void handleLogoFile(event.target.files?.[0]);
                  }}
                />

                {logoPreview ? (
                  <div className="flex items-center gap-3 rounded-2xl border border-[#DADADA] bg-[#F6F6F6] p-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#DADADA] bg-[repeating-conic-gradient(#e9e9e9_0%_25%,#ffffff_0%_50%)] bg-[length:12px_12px] p-1.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={logoPreview} alt="Your logo preview" className="max-h-full max-w-full object-contain" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-cream/85">{logoName || "Logo added"}</p>
                      <p className="text-[11px] text-cream/40">PNG, JPG or SVG · checked and ready</p>
                    </div>
                    <label
                      htmlFor="co-logo"
                      className="hidden cursor-pointer rounded-full border border-[#DADADA] px-3 py-1.5 text-[11px] font-medium text-cream/65 transition hover:border-gold/40 hover:text-gold sm:inline-flex"
                    >
                      Replace
                    </label>
                    <button
                      type="button"
                      onClick={removeLogo}
                      aria-label="Remove logo"
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#DADADA] text-cream/55 transition hover:border-red-400/40 hover:text-red-300"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <div
                    onDragOver={(event) => {
                      event.preventDefault();
                      setLogoDragging(true);
                    }}
                    onDragLeave={() => setLogoDragging(false)}
                    onDrop={(event) => {
                      event.preventDefault();
                      setLogoDragging(false);
                      void handleLogoFile(event.dataTransfer.files?.[0]);
                    }}
                    className={`rounded-2xl border border-dashed p-4 transition ${
                      logoDragging ? "border-gold/70 bg-gold/[0.07]" : "border-[#DADADA] bg-[#F6F6F6]"
                    }`}
                  >
                    <label
                      htmlFor="co-logo"
                      className="flex cursor-pointer flex-col items-center gap-2.5 text-center sm:flex-row sm:text-left"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-gold/20 bg-gold/[0.08] text-gold">
                        <Upload size={17} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-medium text-cream/85">
                          Drop your logo here or{" "}
                          <span className="text-gold underline decoration-gold/40 underline-offset-4">browse</span>
                        </span>
                        <span className="mt-0.5 block text-[11px] text-cream/40">
                          PNG, JPG or SVG only · max 5 MB
                        </span>
                      </span>
                    </label>
                  </div>
                )}

                {logoError ? (
                  <p role="alert" className="field-error">
                    {logoError}
                  </p>
                ) : null}
                {fieldErrors["customization.logoUploadId"]?.length ? (
                  <p className="field-error">{fieldErrors["customization.logoUploadId"][0]}</p>
                ) : null}
              </div>
            </StepCard>

            {/* Step 03 — delivery */}
            <StepCard step="03" title="Delivery details" description="Pan-India shipping is free on every launch order.">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="co-full-name" className="field-label">
                    Full name
                  </label>
                  <input
                    id="co-full-name"
                    type="text"
                    value={form.fullName}
                    onChange={(event) => updateCustomer("fullName", event.target.value)}
                    autoComplete="name"
                    maxLength={60}
                    placeholder="As it should appear on the invoice"
                    className="field"
                    aria-invalid={Boolean(fieldErrors["customer.fullName"]?.length)}
                    aria-describedby={fieldErrors["customer.fullName"]?.length ? "co-full-name-error" : undefined}
                  />
                  {fieldErrors["customer.fullName"]?.length ? (
                    <p id="co-full-name-error" className="field-error">
                      {fieldErrors["customer.fullName"][0]}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="co-email" className="field-label">
                    Email address
                  </label>
                  <input
                    id="co-email"
                    type="email"
                    value={form.email}
                    onChange={(event) => updateCustomer("email", event.target.value)}
                    autoComplete="email"
                    maxLength={120}
                    placeholder="you@example.com"
                    className="field"
                    aria-invalid={Boolean(fieldErrors["customer.email"]?.length)}
                    aria-describedby={fieldErrors["customer.email"]?.length ? "co-email-error" : undefined}
                  />
                  {fieldErrors["customer.email"]?.length ? (
                    <p id="co-email-error" className="field-error">
                      {fieldErrors["customer.email"][0]}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="co-phone" className="field-label">
                    Mobile number
                  </label>
                  <input
                    id="co-phone"
                    type="tel"
                    inputMode="tel"
                    value={form.phone}
                    onChange={(event) => updateCustomer("phone", event.target.value)}
                    autoComplete="tel"
                    maxLength={20}
                    placeholder="+91 98765 43210"
                    className="field"
                    aria-invalid={Boolean(fieldErrors["customer.phone"]?.length)}
                    aria-describedby={fieldErrors["customer.phone"]?.length ? "co-phone-error" : undefined}
                  />
                  {fieldErrors["customer.phone"]?.length ? (
                    <p id="co-phone-error" className="field-error">
                      {fieldErrors["customer.phone"][0]}
                    </p>
                  ) : null}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="co-address" className="field-label">
                    Shipping address
                  </label>
                  <input
                    id="co-address"
                    type="text"
                    value={form.addressLine}
                    onChange={(event) => updateCustomer("addressLine", event.target.value)}
                    autoComplete="street-address"
                    maxLength={160}
                    placeholder="Flat / house no., building, street, area"
                    className="field"
                    aria-invalid={Boolean(fieldErrors["customer.addressLine"]?.length)}
                    aria-describedby={fieldErrors["customer.addressLine"]?.length ? "co-address-error" : undefined}
                  />
                  {fieldErrors["customer.addressLine"]?.length ? (
                    <p id="co-address-error" className="field-error">
                      {fieldErrors["customer.addressLine"][0]}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="co-city" className="field-label">
                    City
                  </label>
                  <input
                    id="co-city"
                    type="text"
                    value={form.city}
                    onChange={(event) => updateCustomer("city", event.target.value)}
                    autoComplete="address-level2"
                    maxLength={60}
                    placeholder="e.g. Bengaluru"
                    className="field"
                    aria-invalid={Boolean(fieldErrors["customer.city"]?.length)}
                    aria-describedby={fieldErrors["customer.city"]?.length ? "co-city-error" : undefined}
                  />
                  {fieldErrors["customer.city"]?.length ? (
                    <p id="co-city-error" className="field-error">
                      {fieldErrors["customer.city"][0]}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="co-pincode" className="field-label">
                    PIN code
                  </label>
                  <input
                    id="co-pincode"
                    type="text"
                    inputMode="numeric"
                    value={form.pincode}
                    onChange={(event) => updateCustomer("pincode", event.target.value.replace(/\D/g, "").slice(0, 6))}
                    autoComplete="postal-code"
                    maxLength={6}
                    placeholder="6-digit PIN"
                    className="field"
                    aria-invalid={Boolean(fieldErrors["customer.pincode"]?.length)}
                    aria-describedby={fieldErrors["customer.pincode"]?.length ? "co-pincode-error" : undefined}
                  />
                  {fieldErrors["customer.pincode"]?.length ? (
                    <p id="co-pincode-error" className="field-error">
                      {fieldErrors["customer.pincode"][0]}
                    </p>
                  ) : null}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="co-state" className="field-label">
                    State
                  </label>
                  <select
                    id="co-state"
                    value={form.state}
                    onChange={(event) => updateCustomer("state", event.target.value)}
                    autoComplete="address-level1"
                    className="field"
                    aria-invalid={Boolean(fieldErrors["customer.state"]?.length)}
                    aria-describedby={fieldErrors["customer.state"]?.length ? "co-state-error" : undefined}
                  >
                    <option value="">Select your state</option>
                    {INDIAN_STATES.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                  {fieldErrors["customer.state"]?.length ? (
                    <p id="co-state-error" className="field-error">
                      {fieldErrors["customer.state"][0]}
                    </p>
                  ) : null}
                </div>
              </div>

              {/* Referral code */}
              <div className="mt-5">
                <label htmlFor="co-referral" className="field-label">
                  Partner referral code <span className="font-normal text-cream/35">(optional)</span>
                </label>
                <input
                  id="co-referral"
                  type="text"
                  value={form.referralCode}
                  onChange={(event) => {
                    setForm((previous) => ({
                      ...previous,
                      referralCode: event.target.value.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 16),
                    }));
                    clearFieldError("referralCode");
                  }}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  maxLength={16}
                  placeholder="e.g. AARAV7K2"
                  className="field uppercase tracking-[0.08em] placeholder:tracking-normal placeholder:normal-case"
                  aria-invalid={Boolean(fieldErrors.referralCode?.length)}
                  aria-describedby={fieldErrors.referralCode?.length ? "co-referral-error" : undefined}
                />
                <p className="mt-1.5 text-[11px] text-cream/35">
                  Know a partner? Their code credits them — it never changes your price.
                </p>
                {fieldErrors.referralCode?.length ? (
                  <p id="co-referral-error" className="field-error">
                    {fieldErrors.referralCode[0]}
                  </p>
                ) : null}
              </div>

              {/* Terms consent */}
              <div className="mt-5">
                <label htmlFor="co-terms" className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-cream/55">
                  <input
                    id="co-terms"
                    type="checkbox"
                    checked={acceptTerms}
                    onChange={(event) => {
                      setAcceptTerms(event.target.checked);
                      clearFieldError("acceptTerms");
                    }}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-[#DADADA] bg-[#F6F6F6] accent-[#2A9DF4]"
                    aria-invalid={Boolean(fieldErrors.acceptTerms?.length)}
                    aria-describedby={fieldErrors.acceptTerms?.length ? "co-terms-error" : undefined}
                  />
                  <span>
                    I agree to the{" "}
                    <Link
                      href="/terms"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cream/80 underline decoration-[#111111]/20 underline-offset-2 hover:text-gold"
                    >
                      Terms &amp; Conditions
                    </Link>{" "}
                    and the{" "}
                    <Link
                      href="/refunds"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cream/80 underline decoration-[#111111]/20 underline-offset-2 hover:text-gold"
                    >
                      Refund &amp; Cancellation Policy
                    </Link>
                    . I understand each card is custom printed to order.
                  </span>
                </label>
                {fieldErrors.acceptTerms?.length ? (
                  <p id="co-terms-error" className="field-error">
                    {fieldErrors.acceptTerms[0]}
                  </p>
                ) : null}
              </div>
            </StepCard>
          </div>

          {/* Order summary */}
          <aside className="lg:sticky lg:top-24">
            <div className="glass rounded-[1.75rem] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold tracking-tight text-cream">Order summary</h2>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald/20 bg-emerald/[0.07] px-2.5 py-1 text-[10px] font-semibold text-emerald-light">
                  <RefreshCw size={10} aria-hidden="true" />
                  Live
                </span>
              </div>

              <div className="mt-5 rounded-2xl border border-[#DADADA] bg-[radial-gradient(110%_110%_at_50%_0%,rgba(42,157,244,0.14),transparent_60%),#F6F6F6] p-4 sm:p-5">
                <div className="mx-auto w-[88%] max-w-[330px] [perspective:1000px]">
                  <div className="-rotate-2 transition-transform duration-500 hover:rotate-0">
                    <FallbackCard
                      finish={finish}
                      name={previewName}
                      title={previewTitle}
                      logoUrl={logoPreview}
                    />
                  </div>
                </div>
                <p className="mt-4 text-center text-[11px] text-cream/35">
                  Front preview · {finishOption.name}
                </p>
              </div>

              {/* Price breakdown (display only — the server recalculates every amount) */}
              <dl className="mt-5 space-y-2.5 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-cream/55">
                    {product.name}
                    <span className="mt-0.5 block text-[11px] text-cream/35">{product.bestFor}</span>
                  </dt>
                  <dd className="shrink-0 text-right">
                    <span className="block font-medium text-cream">{formatINR(product.price)}</span>
                    <s className="block text-[11px] text-cream/35">{formatINR(product.originalPrice)}</s>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-cream/55">Launch offer saving</dt>
                  <dd className="font-medium text-emerald-light">− {formatINR(savingsFor(product))}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-cream/55">Shipping (pan-India)</dt>
                  <dd className="font-medium text-emerald-light">FREE</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t border-[#DADADA] pt-3.5">
                  <dt className="font-display text-base font-bold text-cream">Total payable</dt>
                  <dd className="font-display text-[1.75rem] font-extrabold leading-none tracking-tight text-gold">
                    {formatINR(product.price)}
                  </dd>
                </div>
              </dl>

              <p className="mt-2 text-right text-[11px] text-cream/35">
                One-time payment · GST-ready invoice included
              </p>

              {error ? (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2.5 rounded-2xl border border-red-400/25 bg-red-400/[0.07] p-3.5 text-[13px] leading-relaxed text-red-700"
                >
                  <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              ) : null}

              <button type="submit" disabled={submitting} className="btn btn-gold btn-lg mt-5 w-full">
                {submitting ? (
                  <>
                    <Loader2 size={17} className="animate-spin" aria-hidden="true" />
                    {progressLabel || "Processing…"}
                  </>
                ) : (
                  <>
                    <Lock size={16} aria-hidden="true" />
                    Pay securely · {formatINR(product.price)}
                  </>
                )}
              </button>

              <ul className="mt-4 space-y-2 text-[11px] leading-relaxed text-cream/40">
                <li className="flex items-start gap-2">
                  <CreditCard size={13} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                  UPI, cards, netbanking and wallets via Razorpay&apos;s secure checkout.
                </li>
                <li className="flex items-start gap-2">
                  <Lock size={13} className="mt-0.5 shrink-0 text-emerald" aria-hidden="true" />
                  Server-verified amount. The browser cannot change or tamper with the price.
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck size={13} className="mt-0.5 shrink-0 text-emerald" aria-hidden="true" />
                  We never see or store your card details. Data is encrypted in transit and at rest.
                </li>
              </ul>

              <p className="mt-4 text-center text-[11px] text-cream/30">
                Changed your mind?{" "}
                <Link href="/#customizer" className="text-cream/60 underline decoration-[#111111]/20 underline-offset-2 hover:text-gold">
                  Edit your design
                </Link>{" "}
                — your form entries stay on this page.
              </p>
            </div>

            <p className="mt-4 px-2 text-center text-[11px] leading-relaxed text-cream/30">
              By placing an order you confirm the print details and artwork are yours to use. Read our{" "}
              <Link href="/privacy" className="text-cream/55 underline decoration-[#111111]/20 underline-offset-2 hover:text-gold">
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link href="/shipping" className="text-cream/55 underline decoration-[#111111]/20 underline-offset-2 hover:text-gold">
                Shipping Policy
              </Link>
              .
            </p>
          </aside>

          {/* Honeypot */}
          <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
            <label htmlFor="co-website">Website</label>
            <input
              id="co-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(event) => setHoneypot(event.target.value)}
            />
          </div>
        </form>
      </div>
    </section>
  );
}
