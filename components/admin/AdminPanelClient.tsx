"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  ImagePlus,
  IndianRupee,
  Loader2,
  LogOut,
  Megaphone,
  Nfc,
  Palette,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  X,
  type LucideIcon,
} from "lucide-react";
import { TIER_ORDER, formatINR, type PricingSettings, type TierId } from "@/lib/pricing";
import { validateLogoFile } from "@/lib/logo-rules";
import { fieldErrorsFrom } from "@/lib/schemas";
import {
  editableSettingsFrom,
  siteSettingsInputSchema,
  toSiteConfig,
  type SiteConfig,
  type SiteSettingsInput,
} from "@/lib/site-settings";
import { supabaseBrowser } from "@/lib/supabase/client";
import { removeBrandLogo, saveSiteSettings, SettingsError, uploadBrandLogo } from "@/lib/supabase/settings";

type FieldKey = keyof SiteSettingsInput;
type FieldErrors = Record<string, string[]>;

interface Notice {
  kind: "success" | "error";
  text: string;
}

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const SECTION_LINKS = [
  { href: "#brand", label: "Brand & logo" },
  { href: "#pricing-cards", label: "Pricing cards" },
  { href: "#contact", label: "Contact details" },
  { href: "#promotions", label: "Temporary & offers" },
] as const;

const TIER_LABELS: Record<TierId, string> = {
  personal: "Personal card",
  business: "Business card",
  signature: "Signature card",
};

type PriceDraft = Record<TierId, { price: string; originalPrice: string }>;

type PricingTextField = "name" | "tagline" | "badge";
type PricingPriceField = "price" | "originalPrice";

function priceDraftFrom(pricing: PricingSettings): PriceDraft {
  return {
    personal: { price: String(pricing.personal.price), originalPrice: String(pricing.personal.originalPrice) },
    business: { price: String(pricing.business.price), originalPrice: String(pricing.business.originalPrice) },
    signature: { price: String(pricing.signature.price), originalPrice: String(pricing.signature.originalPrice) },
  };
}

/** Convert the typed price strings to numbers for validation and saving. */
function pricingPayload(values: SiteSettingsInput, draft: PriceDraft): SiteSettingsInput["pricing"] {
  const build = (tier: TierId) => ({
    ...values.pricing[tier],
    price: Number(draft[tier].price === "" ? Number.NaN : draft[tier].price),
    originalPrice: Number(draft[tier].originalPrice === "" ? Number.NaN : draft[tier].originalPrice),
  });
  return { personal: build("personal"), business: build("business"), signature: build("signature") };
}

/** Convert a stored ISO instant to a datetime-local value shown in India Standard Time. */
function istInputFromIso(iso: string): string {
  if (!iso) return "";
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "";
  return new Date(ms + IST_OFFSET_MS).toISOString().slice(0, 16);
}

/** Convert a datetime-local value entered as India Standard Time to a UTC ISO instant. */
function isoFromIstInput(local: string): string {
  if (!local) return "";
  const withSeconds = local.length === 16 ? `${local}:00` : local;
  const ms = Date.parse(`${withSeconds}+05:30`);
  return Number.isFinite(ms) ? new Date(ms).toISOString() : "";
}

function buildPayload(values: SiteSettingsInput, countdownLocal: string, draft: PriceDraft): SiteSettingsInput {
  return { ...values, offerEndsAt: isoFromIstInput(countdownLocal), pricing: pricingPayload(values, draft) };
}

/** Input for one pricing card in the admin panel. */
function PricingCardEditor({
  tier,
  name,
  tagline,
  badge,
  price,
  originalPrice,
  errors,
  onText,
  onPrice,
}: {
  tier: TierId;
  name: string;
  tagline: string;
  badge: string;
  price: string;
  originalPrice: string;
  errors: FieldErrors;
  onText: (tier: TierId, field: PricingTextField, value: string) => void;
  onPrice: (tier: TierId, field: PricingPriceField, value: string) => void;
}) {
  const key = (field: string) => `pricing.${tier}.${field}`;
  const priceNumber = Number(price);
  const originalNumber = Number(originalPrice);
  const preview = {
    price: Number.isFinite(priceNumber) ? priceNumber : 0,
    originalPrice: Number.isFinite(originalNumber) ? originalNumber : 0,
  };
  const hasDiscount = preview.originalPrice > preview.price && preview.price > 0;
  const off = hasDiscount ? Math.round(((preview.originalPrice - preview.price) / preview.originalPrice) * 100) : 0;
  const save = hasDiscount ? preview.originalPrice - preview.price : 0;

  function errorFor(field: string) {
    const messages = errors[key(field)];
    return messages?.length ? <p className="field-error">{messages[0]}</p> : null;
  }

  return (
    <div className="rounded-2xl border border-[#DADADA] bg-[#F6F6F6] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-base font-bold tracking-tight text-cream">{TIER_LABELS[tier]}</h3>
        <span className="text-[11px] text-cream/35">Shown on /#pricing</span>
      </div>

      <div className="mt-4 grid gap-4">
        <div>
          <label htmlFor={`pricing-${tier}-name`} className="field-label">
            Card name
          </label>
          <input
            id={`pricing-${tier}-name`}
            type="text"
            value={name}
            onChange={(event) => onText(tier, "name", event.target.value)}
            maxLength={40}
            autoComplete="off"
            spellCheck={false}
            className="field"
            aria-invalid={Boolean(errors[key("name")]?.length)}
          />
          {errorFor("name")}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`pricing-${tier}-price`} className="field-label">
              Price (₹)
            </label>
            <input
              id={`pricing-${tier}-price`}
              type="text"
              inputMode="numeric"
              value={price}
              onChange={(event) => onPrice(tier, "price", event.target.value)}
              maxLength={6}
              autoComplete="off"
              placeholder="1500"
              className="field tabular-nums"
              aria-invalid={Boolean(errors[key("price")]?.length)}
            />
            {errorFor("price")}
          </div>
          <div>
            <label htmlFor={`pricing-${tier}-original`} className="field-label">
              Original price (₹)
            </label>
            <input
              id={`pricing-${tier}-original`}
              type="text"
              inputMode="numeric"
              value={originalPrice}
              onChange={(event) => onPrice(tier, "originalPrice", event.target.value)}
              maxLength={6}
              autoComplete="off"
              placeholder="3000"
              className="field tabular-nums"
              aria-invalid={Boolean(errors[key("originalPrice")]?.length)}
            />
            {errorFor("originalPrice")}
          </div>
        </div>

        <p className="rounded-xl border border-[#DADADA] bg-obsidian/40 px-3 py-2 text-[11px] leading-relaxed text-cream/45">
          {hasDiscount
            ? `Card shows ${formatINR(preview.price)}, ${formatINR(preview.originalPrice)} struck through and “${off}% off · Save ${formatINR(save)}”.`
            : "No discount is shown when both prices are equal."}
        </p>

        <div>
          <label htmlFor={`pricing-${tier}-tagline`} className="field-label">
            Short line
          </label>
          <textarea
            id={`pricing-${tier}-tagline`}
            rows={2}
            value={tagline}
            onChange={(event) => onText(tier, "tagline", event.target.value)}
            maxLength={90}
            className="field resize-y"
            aria-invalid={Boolean(errors[key("tagline")]?.length)}
          />
          {errorFor("tagline")}
        </div>

        <div>
          <label htmlFor={`pricing-${tier}-badge`} className="field-label">
            Badge <span className="font-normal text-cream/35">(optional)</span>
          </label>
          <input
            id={`pricing-${tier}-badge`}
            type="text"
            value={badge}
            onChange={(event) => onText(tier, "badge", event.target.value)}
            maxLength={24}
            autoComplete="off"
            placeholder="Most popular"
            className="field"
            aria-invalid={Boolean(errors[key("badge")]?.length)}
          />
          {errorFor("badge")}
        </div>
      </div>
    </div>
  );
}

function formatBytes(size: number): string {
  if (size >= 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  if (size >= 1024) return `${Math.round(size / 1024)} KB`;
  return `${size} bytes`;
}

function previewNameParts(name: string): [string, string] {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return ["Aurum", "Tap"];
  if (words.length === 1) return ["", words[0]];
  return [words.slice(0, -1).join(" "), words[words.length - 1]];
}

/* ───────────────────────────── small field components ───────────────────────────── */

function FieldMessage({ id, error, helper }: { id: string; error?: string[]; helper?: string }) {
  if (error?.length) {
    return (
      <p id={`${id}-error`} className="field-error">
        {error[0]}
      </p>
    );
  }
  if (helper) {
    return (
      <p id={`${id}-hint`} className="mt-1.5 text-[11px] leading-relaxed text-cream/35">
        {helper}
      </p>
    );
  }
  return null;
}

function TextField({
  id,
  name,
  label,
  value,
  onChange,
  error,
  helper,
  type = "text",
  inputMode,
  placeholder,
  maxLength,
  autoComplete = "off",
  className = "",
}: {
  id: string;
  name: FieldKey;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string[];
  helper?: string;
  type?: "text" | "email" | "tel" | "url";
  inputMode?: "text" | "email" | "tel" | "url" | "numeric";
  placeholder?: string;
  maxLength?: number;
  autoComplete?: string;
  className?: string;
}) {
  const describedBy = error?.length ? `${id}-error` : helper ? `${id}-hint` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        inputMode={inputMode}
        value={value}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        autoComplete={autoComplete}
        spellCheck={false}
        className="field"
        aria-invalid={Boolean(error?.length)}
        aria-describedby={describedBy}
      />
      <FieldMessage id={id} error={error} helper={helper} />
    </div>
  );
}

function TextAreaField({
  id,
  name,
  label,
  value,
  onChange,
  error,
  helper,
  rows = 3,
  maxLength,
  className = "",
}: {
  id: string;
  name: FieldKey;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string[];
  helper?: string;
  rows?: number;
  maxLength?: number;
  className?: string;
}) {
  const describedBy = error?.length ? `${id}-error` : helper ? `${id}-hint` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        rows={rows}
        value={value}
        onChange={(event: ChangeEvent<HTMLTextAreaElement>) => onChange(event.target.value)}
        maxLength={maxLength}
        className="field resize-y"
        aria-invalid={Boolean(error?.length)}
        aria-describedby={describedBy}
      />
      <FieldMessage id={id} error={error} helper={helper} />
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition ${
        checked ? "border-gold/60 bg-gold/80" : "border-[#DADADA] bg-[#EEEEEE]"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-cream shadow transition-transform ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
        aria-hidden="true"
      />
    </button>
  );
}

function SectionHeader({
  icon: Icon,
  eyebrow,
  title,
  description,
}: {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3.5">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-gold/20 bg-gold/[0.08] text-gold">
        <Icon size={18} aria-hidden="true" />
      </span>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold/80">{eyebrow}</p>
        <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-cream sm:text-2xl">{title}</h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-cream/50">{description}</p>
      </div>
    </div>
  );
}

/* ───────────────────────────── admin panel ───────────────────────────── */

export default function AdminPanelClient({ initialConfig }: { initialConfig: SiteConfig }) {
  const [config, setConfig] = useState<SiteConfig>(initialConfig);
  const [form, setForm] = useState<SiteSettingsInput>(() => editableSettingsFrom(initialConfig));
  const [countdownLocal, setCountdownLocal] = useState(() => istInputFromIso(initialConfig.offerEndsAt));
  const [priceDrafts, setPriceDrafts] = useState<PriceDraft>(() => priceDraftFrom(initialConfig.pricing));
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    JSON.stringify(
      buildPayload(
        editableSettingsFrom(initialConfig),
        istInputFromIso(initialConfig.offerEndsAt),
        priceDraftFrom(initialConfig.pricing),
      ),
    ),
  );

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [logoBusy, setLogoBusy] = useState(false);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [logoNotice, setLogoNotice] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [now, setNow] = useState<number | null>(null);

  const payload = useMemo(() => buildPayload(form, countdownLocal, priceDrafts), [form, countdownLocal, priceDrafts]);
  const dirty = JSON.stringify(payload) !== savedSnapshot;
  const fixedIso = isoFromIstInput(countdownLocal);
  const countdownInPast = now !== null && Boolean(fixedIso) && Date.parse(fixedIso) <= now;

  const announcementOn = form.announcementEnabled && form.announcementText.trim().length > 0;

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (notice?.kind !== "success") return;
    const timer = window.setTimeout(() => setNotice(null), 6000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function redirectToLogin(): void {
    window.location.assign("/admin/login/");
  }

  /** Tell the storefront settings provider to refresh right away. */
  function announceSettingsChanged(): void {
    window.dispatchEvent(new Event("aurum:settings-updated"));
  }

  function update<K extends FieldKey>(key: K, value: SiteSettingsInput[K]): void {
    setForm((previous) => ({ ...previous, [key]: value }));
    setFieldErrors((previous) => {
      if (!previous[key]?.length) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }

  function updateCountdown(value: string): void {
    setCountdownLocal(value);
    clearFieldError("offerEndsAt");
  }

  function clearFieldError(key: string): void {
    setFieldErrors((previous) => {
      if (!previous[key]?.length) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }

  function updatePricingText(tier: TierId, field: PricingTextField, value: string): void {
    setForm((previous) => ({
      ...previous,
      pricing: { ...previous.pricing, [tier]: { ...previous.pricing[tier], [field]: value } },
    }));
    clearFieldError(`pricing.${tier}.${field}`);
  }

  function updatePricingPrice(tier: TierId, field: PricingPriceField, raw: string): void {
    const digits = raw.replace(/\D/g, "").slice(0, 6);
    setPriceDrafts((previous) => ({ ...previous, [tier]: { ...previous[tier], [field]: digits } }));
    clearFieldError(`pricing.${tier}.${field}`);
    if (field === "price") clearFieldError(`pricing.${tier}.originalPrice`);
  }

  function discardChanges(): void {
    setForm(editableSettingsFrom(config));
    setCountdownLocal(istInputFromIso(config.offerEndsAt));
    setPriceDrafts(priceDraftFrom(config.pricing));
    setFieldErrors({});
    setNotice(null);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (saving) return;

    setNotice(null);
    setFieldErrors({});

    if (countdownLocal && !fixedIso) {
      setFieldErrors({ offerEndsAt: ["Enter a valid countdown date and time, or leave it blank."] });
      setNotice({ kind: "error", text: "The countdown end time is not valid." });
      return;
    }

    const candidate = { ...buildPayload(form, countdownLocal, priceDrafts), offerEndsAt: fixedIso };
    const checked = siteSettingsInputSchema.safeParse(candidate);
    if (!checked.success) {
      const errors = fieldErrorsFrom(checked.error);
      setFieldErrors(errors);
      const first = Object.values(errors)[0]?.[0];
      setNotice({
        kind: "error",
        text: first ? `${first} Check the highlighted fields.` : "Please check the highlighted fields and try again.",
      });
      return;
    }

    setSaving(true);
    try {
      const saved = await saveSiteSettings(checked.data, config.logo);
      const nextConfig = toSiteConfig(saved);
      const nextForm = editableSettingsFrom(nextConfig);
      const nextDrafts = priceDraftFrom(nextConfig.pricing);
      const nextCountdown = istInputFromIso(nextConfig.offerEndsAt);
      setConfig(nextConfig);
      setForm(nextForm);
      setCountdownLocal(nextCountdown);
      setPriceDrafts(nextDrafts);
      setSavedSnapshot(JSON.stringify(buildPayload(nextForm, nextCountdown, nextDrafts)));
      setFieldErrors({});
      setNotice({ kind: "success", text: "Saved. Your changes are live on the website." });
      announceSettingsChanged();
    } catch (error) {
      if (error instanceof SettingsError && error.unauthorized) {
        redirectToLogin();
        return;
      }
      setNotice({
        kind: "error",
        text: error instanceof Error ? error.message : "Could not save your changes. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleLogoFile(file: File | null | undefined): Promise<void> {
    setLogoError(null);
    setLogoNotice(null);
    if (!file) return;

    const validationError = await validateLogoFile(file);
    if (validationError) {
      setLogoError(validationError);
      if (logoInputRef.current) logoInputRef.current.value = "";
      return;
    }

    setLogoBusy(true);
    try {
      const saved = await uploadBrandLogo(file);
      const nextConfig = toSiteConfig(saved);
      setConfig((previous) => ({ ...previous, logo: nextConfig.logo, logoUrl: nextConfig.logoUrl }));
      setLogoNotice("Logo uploaded. It is live in the navigation, footer and metadata.");
      announceSettingsChanged();
    } catch (error) {
      if (error instanceof SettingsError && error.unauthorized) {
        redirectToLogin();
        return;
      }
      setLogoError(error instanceof Error ? error.message : "Could not upload the logo. Check your connection and try again.");
    } finally {
      setLogoBusy(false);
      if (logoInputRef.current) logoInputRef.current.value = "";
    }
  }

  async function handleRemoveLogo(): Promise<void> {
    if (logoBusy) return;
    if (!window.confirm("Remove the custom logo and show the default brand mark again?")) return;
    setLogoError(null);
    setLogoNotice(null);
    setLogoBusy(true);
    try {
      const saved = await removeBrandLogo();
      const nextConfig = toSiteConfig(saved);
      setConfig((previous) => ({ ...previous, logo: nextConfig.logo, logoUrl: nextConfig.logoUrl }));
      setLogoNotice("Custom logo removed. The default brand mark is live again.");
      announceSettingsChanged();
    } catch (error) {
      if (error instanceof SettingsError && error.unauthorized) {
        redirectToLogin();
        return;
      }
      setLogoError(error instanceof Error ? error.message : "Could not remove the logo. Check your connection and try again.");
    } finally {
      setLogoBusy(false);
    }
  }

  async function handleLogout(): Promise<void> {
    if (loggingOut) return;
    if (dirty && !window.confirm("You have unsaved changes. Sign out anyway?")) return;
    setLoggingOut(true);
    setNotice(null);
    try {
      const supabase = supabaseBrowser();
      if (supabase) await supabase.auth.signOut();
      window.location.assign("/admin/login/");
    } catch (error) {
      setNotice({
        kind: "error",
        text: error instanceof Error ? error.message : "Could not sign out. Please try again.",
      });
      setLoggingOut(false);
    }
  }

  const [brandFirst, brandLast] = previewNameParts(form.name || config.name);
  const logoName = config.logo?.originalName ?? "";

  return (
    <div className="min-h-screen bg-obsidian pb-24">
      {/* Sticky admin header */}
      <header className="sticky top-0 z-40 border-b border-[#DADADA] bg-obsidian/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-5 py-3.5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-gold/30 bg-gold/[0.1] text-gold">
              <ShieldCheck size={17} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.2em] text-gold/80">Admin panel</p>
              <p className="truncate font-display text-sm font-bold tracking-tight text-cream">{config.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View site (opens in a new tab)"
              className="btn btn-outline btn-sm px-3 sm:px-4"
            >
              <span className="hidden sm:inline">View site</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
            <button type="button" onClick={handleLogout} disabled={loggingOut} className="btn btn-outline btn-sm px-3 sm:px-4">
              {loggingOut ? (
                <Loader2 size={14} className="animate-spin" aria-hidden="true" />
              ) : (
                <LogOut size={14} aria-hidden="true" />
              )}
              Sign out
            </button>
          </div>
        </div>

        {dirty ? (
          <div className="border-t border-gold/15 bg-gold/[0.08]">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-2.5 text-xs">
              <span className="inline-flex items-center gap-2 font-medium text-gold-light">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" aria-hidden="true" />
                Unsaved changes
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={discardChanges}
                  disabled={saving}
                  className="rounded-full px-3 py-1.5 font-medium text-cream/60 transition hover:text-cream disabled:opacity-50"
                >
                  Discard
                </button>
                <button type="submit" form="settings-form" disabled={saving} className="btn btn-gold btn-sm">
                  {saving ? (
                    <Loader2 size={13} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Save size={13} aria-hidden="true" />
                  )}
                  {saving ? "Saving…" : "Save changes"}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </header>

      <main className="mx-auto w-full max-w-6xl px-5 pt-8">
        {/* Intro */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="eyebrow">Website settings</span>
            <h1 className="mt-3 text-balance font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-cream sm:text-4xl">
              Manage your <span className="gold-text">storefront.</span>
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-cream/55">
              Change the logo, pricing cards, contact details and temporary promotions. Saved changes go live for every
              visitor right away — no rebuild needed.
            </p>
          </div>
          <nav aria-label="Settings sections" className="flex flex-wrap gap-2">
            {SECTION_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-full border border-[#DADADA] bg-[#F6F6F6] px-3.5 py-2 text-xs font-medium text-cream/65 transition hover:border-gold/40 hover:text-gold"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <form id="settings-form" onSubmit={handleSave} noValidate className="mt-8 space-y-6">
          {/* ───────────── Brand & logo ───────────── */}
          <section
            id="brand"
            className="scroll-mt-36 rounded-[1.75rem] border border-[#DADADA] bg-[#F6F6F6] p-5 sm:p-7"
          >
            <SectionHeader
              icon={Palette}
              eyebrow="Brand identity"
              title="Logo & website name"
              description="The logo and name appear in the navigation, footer, page titles, card previews and checkout."
            />

            <div className="mt-6 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="rounded-2xl border border-[#DADADA] bg-[#F6F6F6] p-4 sm:p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/35">Logo</p>

                <div className="mt-3 flex min-h-[116px] items-center justify-center rounded-2xl border border-[#DADADA] bg-[radial-gradient(120%_120%_at_50%_0%,rgba(42,157,244,0.12),transparent_60%),#0C0C0F] px-5 py-5">
                  {logoBusy ? (
                    <span className="inline-flex items-center gap-2 text-sm text-cream/55">
                      <Loader2 size={16} className="animate-spin text-gold" aria-hidden="true" />
                      Updating logo…
                    </span>
                  ) : config.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={config.logoUrl}
                      alt={`Current logo for ${config.name}`}
                      className="max-h-24 w-auto max-w-full object-contain"
                    />
                  ) : (
                    <span className="inline-flex items-center gap-3">
                      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gold-gradient text-white shadow-glow-gold">
                        <Nfc size={22} strokeWidth={2.3} aria-hidden="true" />
                      </span>
                      <span className="font-display text-2xl font-extrabold tracking-[-0.035em] text-cream">
                        {brandFirst ? `${brandFirst} ` : ""}
                        <span className="text-gold">{brandLast}</span>
                      </span>
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <input
                    ref={logoInputRef}
                    id="brand-logo-input"
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml,.png,.jpg,.jpeg,.svg"
                    className="sr-only"
                    disabled={logoBusy}
                    onChange={(event) => {
                      void handleLogoFile(event.target.files?.[0]);
                    }}
                  />
                  <label
                    htmlFor="brand-logo-input"
                    aria-disabled={logoBusy}
                    className={`btn btn-gold btn-sm cursor-pointer ${
                      logoBusy ? "pointer-events-none opacity-50" : ""
                    }`}
                  >
                    <Upload size={14} aria-hidden="true" />
                    {config.logoUrl ? "Replace logo" : "Upload logo"}
                  </label>
                  {config.logoUrl ? (
                    <button
                      type="button"
                      onClick={() => void handleRemoveLogo()}
                      disabled={logoBusy}
                      className="btn btn-outline btn-sm text-red-700 hover:border-red-400/40"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      Remove logo
                    </button>
                  ) : null}
                </div>

                <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-cream/40">
                  <ImagePlus size={13} className="mt-0.5 shrink-0 text-gold/80" aria-hidden="true" />
                  PNG, JPG or safe SVG, up to 5 MB. A transparent PNG or SVG with a light logo works best on the dark site.
                  Logo uploads apply immediately — other fields need Save changes.
                </p>

                {config.logo && config.logoUrl ? (
                  <p className="mt-2 break-all text-[11px] text-cream/35">
                    Current file: <span className="text-cream/60">{logoName}</span> · {config.logo.mime.replace("image/", "").toUpperCase()} ·{" "}
                    {formatBytes(config.logo.size)}
                  </p>
                ) : null}

                {logoError ? (
                  <p role="alert" className="field-error">
                    {logoError}
                  </p>
                ) : null}
                {logoNotice ? (
                  <p role="status" className="mt-2 flex items-center gap-1.5 text-xs text-emerald-light">
                    <CheckCircle2 size={13} aria-hidden="true" />
                    {logoNotice}
                  </p>
                ) : null}
              </div>

              <div className="grid content-start gap-4">
                <TextField
                  id="brand-name"
                  name="name"
                  label="Website name"
                  value={form.name}
                  onChange={(value) => update("name", value)}
                  error={fieldErrors.name}
                  helper="Shown in the wordmark, page titles, WhatsApp messages, legal pages and card artwork."
                  maxLength={40}
                  placeholder="Aurum Tap"
                />
                <TextField
                  id="brand-tagline"
                  name="tagline"
                  label="Tagline"
                  value={form.tagline}
                  onChange={(value) => update("tagline", value)}
                  error={fieldErrors.tagline}
                  helper="Short line used in social share titles."
                  maxLength={90}
                  placeholder="One tap. Your world opens."
                />
                <TextField
                  id="brand-legal-name"
                  name="legalName"
                  label="Legal business name"
                  value={form.legalName}
                  onChange={(value) => update("legalName", value)}
                  error={fieldErrors.legalName}
                  helper="Used in policies, invoices and the footer copyright line."
                  maxLength={90}
                  placeholder="Aurum Tap Technologies"
                />
              </div>
            </div>
          </section>

          {/* ───────────── Pricing cards ───────────── */}
          <section
            id="pricing-cards"
            className="scroll-mt-36 rounded-[1.75rem] border border-[#DADADA] bg-[#F6F6F6] p-5 sm:p-7"
          >
            <SectionHeader
              icon={IndianRupee}
              eyebrow="Pricing cards"
              title="Card names, prices & badges"
              description="These values update the pricing cards, hero price, checkout, structured data and llms.txt. Checkout always recalculates the amount on the server from these saved prices."
            />

            <div className="mt-6 grid gap-4 lg:grid-cols-3">
              {TIER_ORDER.map((tier) => (
                <PricingCardEditor
                  key={tier}
                  tier={tier}
                  name={form.pricing[tier].name}
                  tagline={form.pricing[tier].tagline}
                  badge={form.pricing[tier].badge}
                  price={priceDrafts[tier].price}
                  originalPrice={priceDrafts[tier].originalPrice}
                  errors={fieldErrors}
                  onText={updatePricingText}
                  onPrice={updatePricingPrice}
                />
              ))}
            </div>

            <p className="mt-4 flex items-start gap-2 rounded-xl border border-[#DADADA] bg-obsidian/40 px-3.5 py-3 text-[11px] leading-relaxed text-cream/40">
              <AlertCircle size={13} className="mt-0.5 shrink-0 text-gold/80" aria-hidden="true" />
              Prices are in Indian Rupees and apply to new orders after you save. Set the original price equal to the
              price to hide the strike-through and discount label.
            </p>
          </section>

          {/* ───────────── Contact details ───────────── */}
          <section
            id="contact"
            className="scroll-mt-36 rounded-[1.75rem] border border-[#DADADA] bg-[#F6F6F6] p-5 sm:p-7"
          >
            <SectionHeader
              icon={Phone}
              eyebrow="Contact & compliance"
              title="Email, WhatsApp & business details"
              description="These details feed every contact button, WhatsApp chat link, mail link and legal policy page."
            />

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <TextField
                id="contact-support-email"
                name="supportEmail"
                label="Support email"
                type="email"
                inputMode="email"
                value={form.supportEmail}
                onChange={(value) => update("supportEmail", value)}
                error={fieldErrors.supportEmail}
                helper="Order help, footer, FAQ, checkout and policies."
                maxLength={120}
                placeholder="hello@yourdomain.in"
              />
              <TextField
                id="contact-sales-email"
                name="enterpriseEmail"
                label="Sales / bulk email"
                type="email"
                inputMode="email"
                value={form.enterpriseEmail}
                onChange={(value) => update("enterpriseEmail", value)}
                error={fieldErrors.enterpriseEmail}
                helper="Bulk quote form, enterprise card and shipping policy."
                maxLength={120}
                placeholder="sales@yourdomain.in"
              />
              <TextField
                id="contact-grievance-email"
                name="grievanceEmail"
                label="Grievance Officer email"
                type="email"
                inputMode="email"
                value={form.grievanceEmail}
                onChange={(value) => update("grievanceEmail", value)}
                error={fieldErrors.grievanceEmail}
                helper="Shown on the contact page and in all legal policies."
                maxLength={120}
                placeholder="grievance@yourdomain.in"
              />
              <TextField
                id="contact-whatsapp"
                name="whatsappNumber"
                label="WhatsApp number"
                type="tel"
                inputMode="tel"
                value={form.whatsappNumber}
                onChange={(value) => update("whatsappNumber", value)}
                error={fieldErrors.whatsappNumber}
                helper="Digits with country code, e.g. 919876543210. A 10-digit Indian number gets 91 added automatically."
                maxLength={24}
                placeholder="919876543210"
              />
              <TextField
                id="contact-phone-display"
                name="phoneDisplay"
                label="Phone number shown on site"
                type="tel"
                inputMode="tel"
                value={form.phoneDisplay}
                onChange={(value) => update("phoneDisplay", value)}
                error={fieldErrors.phoneDisplay}
                helper="Formatted number shown on the contact page."
                maxLength={24}
                placeholder="+91 98765 43210"
              />
              <TextField
                id="contact-hours"
                name="hours"
                label="Support hours"
                value={form.hours}
                onChange={(value) => update("hours", value)}
                error={fieldErrors.hours}
                helper="Shown on contact and legal pages."
                maxLength={90}
                placeholder="Monday to Saturday, 10:00 AM – 7:00 PM IST"
              />
              <TextField
                id="contact-address"
                name="address"
                label="Business address"
                value={form.address}
                onChange={(value) => update("address", value)}
                error={fieldErrors.address}
                helper="Shown in the footer, contact page and policies."
                maxLength={160}
                placeholder="Bengaluru, Karnataka, India"
              />
              <TextField
                id="contact-city"
                name="city"
                label="City and state for legal disputes"
                value={form.city}
                onChange={(value) => update("city", value)}
                error={fieldErrors.city}
                helper="Used in the governing-law section of the Terms."
                maxLength={80}
                placeholder="Bengaluru, Karnataka"
              />
              <TextField
                id="contact-gstin"
                name="gstin"
                label="GSTIN or invoice note"
                value={form.gstin}
                onChange={(value) => update("gstin", value)}
                error={fieldErrors.gstin}
                helper="Shown as the GSTIN on the contact page and footer. Use your real GSTIN when available."
                maxLength={60}
                placeholder="29ABCDE1234F1Z5"
                className="sm:col-span-2"
              />
            </div>
          </section>

          {/* ───────────── Temporary & promotional content ───────────── */}
          <section
            id="promotions"
            className="scroll-mt-36 rounded-[1.75rem] border border-[#DADADA] bg-[#F6F6F6] p-5 sm:p-7"
          >
            <SectionHeader
              icon={Megaphone}
              eyebrow="Temporary & seasonal"
              title="Announcements, offer banner & countdown"
              description="Change the slim announcement bar, the launch-offer headline and the countdown deadline at any time. Use the announcement bar for holidays, dispatch delays or limited-time notices."
            />

            {/* Live preview */}
            <div className="mt-6 rounded-2xl border border-[#DADADA] bg-[#F6F6F6] p-3 sm:p-4">
              <p className="px-1 pb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/35">
                Preview (saved values go live)
              </p>
              <div className="overflow-hidden rounded-xl border border-[#DADADA]">
                {announcementOn ? (
                  <div className="flex min-h-10 items-center justify-center gap-2 border-b border-gold/20 bg-[linear-gradient(90deg,#EAF4FE_0%,#F6F6F6_55%,#EAF4FE_100%)] px-4 py-2 text-center text-[12px] font-medium leading-snug text-gold-light">
                    <Megaphone size={13} className="hidden shrink-0 text-gold sm:block" aria-hidden="true" />
                    <span>{form.announcementText.trim()}</span>
                  </div>
                ) : null}
                <div className="bg-[radial-gradient(120%_160%_at_0%_0%,rgba(42,157,244,0.16),transparent_55%),linear-gradient(120deg,#FFFFFF_0%,#F6F6F6_55%,#EAF4FE_100%)] p-4 sm:p-5">
                  <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-white/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                    {form.offerEyebrow.trim() || "Limited time"}
                  </span>
                  <p className="mt-3 text-balance font-display text-xl font-extrabold leading-[1.08] tracking-[-0.03em] text-cream sm:text-2xl">
                    {form.offerHeadline.trim() || "Offer headline"}{" "}
                    <span className="gold-text">{form.offerHighlight.trim()}</span>
                  </p>
                  <p className="mt-2 max-w-xl text-xs leading-relaxed text-cream/55 sm:text-[13px]">
                    {form.offerDescription.trim()}
                  </p>
                  <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-cream/45">
                    <Clock3 size={12} className="text-gold" aria-hidden="true" />
                    {countdownLocal
                      ? `Fixed deadline: ${countdownLocal.replace("T", " at ")} IST`
                      : "Rolling 48-hour timer for each visitor"}
                  </p>
                </div>
              </div>
            </div>

            {/* Announcement bar */}
            <div className="mt-5 rounded-2xl border border-[#DADADA] bg-[#F6F6F6] p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-bold tracking-tight text-cream">Top announcement bar</h3>
                  <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-cream/50">
                    A slim strip above the navigation on every storefront page — ideal for temporary notices like
                    holiday dispatch dates, free shipping or a sale.
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-medium text-cream/55">{form.announcementEnabled ? "On" : "Off"}</span>
                  <Toggle
                    checked={form.announcementEnabled}
                    onChange={(value) => update("announcementEnabled", value)}
                    label="Show announcement bar"
                  />
                </div>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <TextField
                  id="promo-announcement-text"
                  name="announcementText"
                  label="Announcement text"
                  value={form.announcementText}
                  onChange={(value) => update("announcementText", value)}
                  error={fieldErrors.announcementText}
                  helper="Up to 160 characters. Keep it short for phones; two lines show on small screens."
                  maxLength={160}
                  placeholder="Free pan-India shipping on every launch order."
                />
                <TextField
                  id="promo-announcement-href"
                  name="announcementHref"
                  label="Announcement link (optional)"
                  type="url"
                  inputMode="url"
                  value={form.announcementHref}
                  onChange={(value) => update("announcementHref", value)}
                  error={fieldErrors.announcementHref}
                  helper="A site path like /#pricing or a full https:// link. Leave blank to show plain text."
                  maxLength={200}
                  placeholder="/#pricing"
                />
              </div>
            </div>

            {/* Offer banner */}
            <div className="mt-4 rounded-2xl border border-[#DADADA] bg-[#F6F6F6] p-4 sm:p-5">
              <h3 className="font-display text-lg font-bold tracking-tight text-cream">Launch offer banner & countdown</h3>
              <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-cream/50">
                Edit the pricing banner text, the short offer badge and the timer. The banner stays visible; set a timer
                deadline or leave it blank for the rolling 48-hour timer.
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <TextField
                  id="promo-offer-badge"
                  name="offerBadge"
                  label="Short offer badge"
                  value={form.offerBadge}
                  onChange={(value) => update("offerBadge", value)}
                  error={fieldErrors.offerBadge}
                  helper="Shown in the hero chip, final call-to-action and mobile menu."
                  maxLength={48}
                  placeholder="Flat 50% off live"
                />
                <TextField
                  id="promo-offer-eyebrow"
                  name="offerEyebrow"
                  label="Banner eyebrow"
                  value={form.offerEyebrow}
                  onChange={(value) => update("offerEyebrow", value)}
                  error={fieldErrors.offerEyebrow}
                  helper="Small label above the headline, e.g. Limited time or Diwali special."
                  maxLength={32}
                  placeholder="Limited time"
                />
                <TextField
                  id="promo-offer-headline"
                  name="offerHeadline"
                  label="Banner headline"
                  value={form.offerHeadline}
                  onChange={(value) => update("offerHeadline", value)}
                  error={fieldErrors.offerHeadline}
                  helper="First part of the large heading, shown in cream."
                  maxLength={56}
                  placeholder="FLAT 50% OFF"
                />
                <TextField
                  id="promo-offer-highlight"
                  name="offerHighlight"
                  label="Banner highlight"
                  value={form.offerHighlight}
                  onChange={(value) => update("offerHighlight", value)}
                  error={fieldErrors.offerHighlight}
                  helper="Second part of the heading, shown in gold."
                  maxLength={56}
                  placeholder="LAUNCH OFFER"
                />
                <TextAreaField
                  id="promo-offer-description"
                  name="offerDescription"
                  label="Banner description"
                  value={form.offerDescription}
                  onChange={(value) => update("offerDescription", value)}
                  error={fieldErrors.offerDescription}
                  helper="One or two short sentences under the headline."
                  maxLength={240}
                  rows={3}
                  className="sm:col-span-2"
                />

                <div className="sm:col-span-2">
                  <label htmlFor="promo-offer-countdown" className="field-label">
                    Countdown deadline (India Standard Time)
                  </label>
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <input
                      id="promo-offer-countdown"
                      name="offerEndsAt"
                      type="datetime-local"
                      value={countdownLocal}
                      onChange={(event: ChangeEvent<HTMLInputElement>) => updateCountdown(event.target.value)}
                      step={60}
                      className="field sm:max-w-[280px]"
                      aria-invalid={Boolean(fieldErrors.offerEndsAt?.length)}
                      aria-describedby={
                        fieldErrors.offerEndsAt?.length ? "promo-offer-countdown-error" : "promo-offer-countdown-hint"
                      }
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => updateCountdown(istInputFromIso(new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()))}
                        className="rounded-full border border-[#DADADA] bg-[#F6F6F6] px-3 py-2 text-[11px] font-medium text-cream/65 transition hover:border-gold/40 hover:text-gold"
                      >
                        24 hours from now
                      </button>
                      <button
                        type="button"
                        onClick={() => updateCountdown(istInputFromIso(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()))}
                        className="rounded-full border border-[#DADADA] bg-[#F6F6F6] px-3 py-2 text-[11px] font-medium text-cream/65 transition hover:border-gold/40 hover:text-gold"
                      >
                        3 days from now
                      </button>
                      <button
                        type="button"
                        onClick={() => updateCountdown("")}
                        disabled={!countdownLocal}
                        className="rounded-full border border-[#DADADA] bg-[#F6F6F6] px-3 py-2 text-[11px] font-medium text-cream/65 transition hover:border-gold/40 hover:text-gold disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Use rolling 48h timer
                      </button>
                    </div>
                  </div>
                  <FieldMessage
                    id="promo-offer-countdown"
                    error={fieldErrors.offerEndsAt}
                    helper="Leave blank to start a 48-hour timer on each visitor's first view. Set a date and time for a fixed deadline in India Standard Time."
                  />
                  {countdownInPast ? (
                    <p className="mt-2 flex items-start gap-2 rounded-xl border border-gold/25 bg-gold/[0.07] px-3 py-2 text-[11px] leading-relaxed text-gold-light">
                      <AlertCircle size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
                      This deadline is in the past. The timer will show 00:00:00. Pick a future time or clear it to use
                      the rolling timer.
                    </p>
                  ) : null}
                </div>
              </div>

              <p className="mt-4 flex items-start gap-2 rounded-xl border border-[#DADADA] bg-obsidian/40 px-3.5 py-3 text-[11px] leading-relaxed text-cream/40">
                <AlertCircle size={13} className="mt-0.5 shrink-0 text-gold/80" aria-hidden="true" />
                These fields change promotional text and the timer only. Card names, prices, badges and discounts are
                set in the Pricing cards section above. Checkout keeps verifying every amount on the server.
              </p>
            </div>
          </section>

          {/* Bottom actions */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-relaxed text-cream/40">
              {dirty
                ? "You have unsaved changes. Save to publish them to the live website."
                : "All changes are saved. Edit any field to publish an update."}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={discardChanges}
                disabled={!dirty || saving}
                className="btn btn-outline btn-sm"
              >
                <RotateCcw size={14} aria-hidden="true" />
                Discard
              </button>
              <button type="submit" disabled={!dirty || saving} className="btn btn-gold btn-sm">
                {saving ? (
                  <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                ) : (
                  <Save size={14} aria-hidden="true" />
                )}
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </div>
        </form>

        <p className="mt-8 flex items-start gap-2 text-[11px] leading-relaxed text-cream/30">
          <ShieldCheck size={13} className="mt-0.5 shrink-0 text-emerald/70" aria-hidden="true" />
          Admin access is protected by a signed, HttpOnly session that expires after 8 hours. Settings and logos are stored
          encrypted on the server.
        </p>
      </main>

      {/* Toast */}
      {notice ? (
        <div
          role={notice.kind === "error" ? "alert" : "status"}
          aria-live={notice.kind === "error" ? "assertive" : "polite"}
          className={`fixed bottom-5 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-3 rounded-2xl border px-4 py-3 text-sm leading-relaxed shadow-card backdrop-blur-xl ${
            notice.kind === "success"
              ? "border-emerald/30 bg-[#EAF4FE]/95 text-cream"
              : "border-red-400/30 bg-red-50/95 text-red-700"
          }`}
        >
          {notice.kind === "success" ? (
            <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald" aria-hidden="true" />
          ) : (
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-700" aria-hidden="true" />
          )}
          <span className="min-w-0 flex-1">{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss message"
            className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-current opacity-60 transition hover:bg-[#EEEEEE] hover:opacity-100"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
