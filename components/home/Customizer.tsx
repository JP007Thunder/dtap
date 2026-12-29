"use client";

import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useInView } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  FlipHorizontal2,
  ImagePlus,
  RotateCcw,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { FallbackCard } from "@/components/three/FallbackCard";
import { SceneBoundary } from "@/components/three/SceneBoundary";
import { SceneSkeleton } from "@/components/three/SceneSkeleton";
import { useSceneCapability } from "@/components/three/useSceneCapability";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { loadStoredDesign, saveStoredDesign } from "@/lib/card-storage";
import { validateLogoFile } from "@/lib/logo-rules";
import { FINISHES, getFinish, type FinishId } from "@/lib/pricing";

const CustomizerCanvas = dynamic(() => import("@/components/three/CustomizerCanvas"), {
  ssr: false,
  loading: () => <SceneSkeleton />,
});

const DEFAULTS = {
  finish: "matte" as FinishId,
  name: "NAME OF THE CARD",
  title: "Founder, Studio Noor",
};

const NAME_MAX = 60;
const TITLE_MAX = 70;

/** Strip markup characters and control characters while the visitor types. */
function cleanInput(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F<>]/g, "");
}

export default function Customizer() {
  const [finish, setFinish] = useState<FinishId>(DEFAULTS.finish);
  const [name, setName] = useState(DEFAULTS.name);
  const [title, setTitle] = useState(DEFAULTS.title);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoFileName, setLogoFileName] = useState("");
  const [logoError, setLogoError] = useState<string | null>(null);
  const [flip, setFlip] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const previewRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const logoObjectUrlRef = useRef<string | null>(null);
  const inView = useInView(previewRef, { margin: "140px 0px 140px 0px" });
  const capability = useSceneCapability();

  // Load a previously saved design from this device.
  useEffect(() => {
    const stored = loadStoredDesign();
    if (stored) {
      setFinish(stored.finish);
      setName(stored.name);
      setTitle(stored.title);
    }
    setHydrated(true);
  }, []);

  // Auto-save valid designs so pricing → checkout keeps the print details.
  useEffect(() => {
    if (!hydrated) return;
    const cleanName = name.replace(/\s+/g, " ").trim();
    const cleanTitle = title.replace(/\s+/g, " ").trim();
    if (cleanName.length < 2 || cleanName.length > NAME_MAX || cleanTitle.length < 2 || cleanTitle.length > TITLE_MAX) {
      return;
    }
    saveStoredDesign({ finish, name: cleanName, title: cleanTitle });
  }, [hydrated, finish, name, title]);

  // Revoke the logo object URL when the component unmounts.
  useEffect(
    () => () => {
      if (logoObjectUrlRef.current) URL.revokeObjectURL(logoObjectUrlRef.current);
    },
    [],
  );

  // Auto-dismiss the "saved" toast.
  useEffect(() => {
    if (!showToast) return;
    const timer = window.setTimeout(() => setShowToast(false), 4200);
    return () => window.clearTimeout(timer);
  }, [showToast]);

  const persistedName = name.replace(/\s+/g, " ").trim() || "Your Name";
  const persistedTitle = title.replace(/\s+/g, " ").trim() || "Your Title";

  function releaseLogoUrl(): void {
    if (logoObjectUrlRef.current) {
      URL.revokeObjectURL(logoObjectUrlRef.current);
      logoObjectUrlRef.current = null;
    }
  }

  async function handleLogoFile(file: File | null | undefined): Promise<void> {
    setLogoError(null);
    if (!file) return;
    const error = await validateLogoFile(file);
    if (error) {
      setLogoError(error);
      return;
    }
    releaseLogoUrl();
    const url = URL.createObjectURL(file);
    logoObjectUrlRef.current = url;
    setLogoUrl(url);
    setLogoFileName(file.name.slice(0, 70));
    setShowToast(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function removeLogo(): void {
    releaseLogoUrl();
    setLogoUrl(null);
    setLogoFileName("");
    setLogoError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>): void {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    void handleLogoFile(file);
  }

  function handleReset(): void {
    releaseLogoUrl();
    setFinish(DEFAULTS.finish);
    setName(DEFAULTS.name);
    setTitle(DEFAULTS.title);
    setLogoUrl(null);
    setLogoFileName("");
    setLogoError(null);
    setFormError(null);
    setFlip(false);
    setShowToast(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  /**
   * CTA handler: validate, save and allow the anchor to scroll to pricing.
   * If a field is invalid we stop navigation and focus the name input.
   */
  function handleContinue(event: React.MouseEvent<HTMLAnchorElement>): void {
    const cleanName = name.replace(/\s+/g, " ").trim();
    const cleanTitle = title.replace(/\s+/g, " ").trim();
    if (cleanName.length < 2 || cleanName.length > NAME_MAX || cleanTitle.length < 2 || cleanTitle.length > TITLE_MAX) {
      event.preventDefault();
      setFormError("Add a name and a title of at least 2 characters each, then continue.");
      nameInputRef.current?.focus();
      return;
    }
    setFormError(null);
    saveStoredDesign({ finish, name: cleanName, title: cleanTitle });
    setShowToast(true);
  }

  const previewFallback = (
    <div className="flex h-full w-full items-center justify-center">
      <FallbackCard
        finish={finish}
        name={persistedName}
        title={persistedTitle}
        logoUrl={logoUrl}
        side={flip ? "back" : "front"}
        className="w-[86%] sm:w-[76%]"
      />
    </div>
  );

  const activeFinish = getFinish(finish);
  const frontLabel = flip ? "Viewing back side" : "Viewing front side";

  return (
    <section id="customizer" className="section-pad relative scroll-mt-20 border-b border-[#DADADA] bg-white">
      <div className="container-x relative">
        <SectionHeading
          number="03"
          eyebrow="Live customizer"
          title={
            <>
              See your card <span className="text-gold">before you order.</span>
            </>
          }
          description="Switch finishes, type your details and add your logo. The 3D card updates as you go — no design skills needed."
        />

        <div className="mt-12 grid gap-6 lg:mt-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8">
          {/* 3D preview panel */}
          <div ref={previewRef} className="order-2 lg:order-1 lg:sticky lg:top-24 lg:self-start">
            <Reveal variant="slide-right">
            <div className="relative overflow-hidden rounded-[28px] border border-white/70 bg-white/60 p-3 shadow-card backdrop-blur-xl backdrop-saturate-150 sm:p-5">
              <div className="flex items-center justify-between gap-3 px-1 pb-1">
                <span className="inline-flex items-center rounded-full border border-[#DADADA] bg-white px-3.5 py-1.5 text-xs font-medium text-ink/65 backdrop-blur">
                  Live preview
                </span>
                <button
                  type="button"
                  onClick={() => setFlip((value) => !value)}
                  aria-pressed={flip}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DADADA] bg-white px-3.5 py-1.5 text-xs font-semibold text-ink/75 backdrop-blur transition hover:border-[#2A9DF4] hover:text-[#2A9DF4]"
                >
                  <FlipHorizontal2 size={13} aria-hidden="true" />
                  {flip ? "View front" : "View back"}
                </button>
              </div>

              <div className="relative h-[300px] rounded-[20px] bg-[radial-gradient(80%_80%_at_70%_30%,rgba(42,157,244,0.16)_0%,transparent_70%)] sm:h-[390px] lg:h-[450px] xl:h-[490px]">
                <SceneBoundary fallback={previewFallback}>
                  {capability.mode === "full" ? (
                    <CustomizerCanvas
                      finish={finish}
                      name={persistedName}
                      title={persistedTitle}
                      logoUrl={logoUrl}
                      flip={flip}
                      quality={capability.quality}
                      active={inView}
                    />
                  ) : capability.mode === "lite" ? (
                    previewFallback
                  ) : (
                    <SceneSkeleton />
                  )}
                </SceneBoundary>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-1 pt-2 text-xs text-ink/45">
                <span className="font-medium text-ink/65">{activeFinish.name}</span>
                <span>
                  {capability.mode === "full" ? "360° WebGL preview" : "Instant preview"} · {frontLabel}
                </span>
              </div>
            </div>
            </Reveal>
          </div>

          {/* Controls */}
          <div className="order-1 lg:order-2">
            <Reveal variant="slide-left" delay={0.08}>
            <div className="glass rounded-[28px] p-5 sm:p-7">
              <div className="mb-7 flex items-center justify-between gap-4">
                <div>
                  <p className="font-display text-xl font-bold tracking-[-0.03em] text-ink">Make it yours</p>
                  <p className="mt-1 text-sm text-ink/50">Three finishes. Your name, your brand.</p>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DADADA] px-3.5 py-1.5 text-xs font-medium text-ink/60 transition hover:border-[#2A9DF4] hover:text-[#2A9DF4]"
                >
                  <RotateCcw size={12} aria-hidden="true" />
                  Reset
                </button>
              </div>

              {/* Finish */}
              <fieldset>
                <legend className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/45">
                  01 · Card finish
                </legend>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {FINISHES.map((option) => {
                    const active = finish === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setFinish(option.id);
                          setShowToast(false);
                        }}
                        aria-pressed={active}
                        className={`relative flex items-center gap-3 rounded-2xl border p-3.5 text-left transition duration-300 sm:flex-col sm:items-start ${
                          active
                            ? "border-[#2A9DF4] bg-[#EAF4FE]"
                            : "border-[#DADADA] bg-white hover:border-[#111111]"
                        }`}
                      >
                        <span
                          className="h-9 w-9 shrink-0 rounded-full border border-[#111111]/10 shadow-[inset_0_2px_5px_rgba(255,255,255,0.5),0_3px_8px_rgba(17,17,17,0.15)]"
                          style={{ background: option.swatch }}
                          aria-hidden="true"
                        />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-tight text-ink">
                            {option.name}
                          </span>
                          <span className="mt-1 block text-xs leading-snug text-ink/50">{option.note}</span>
                        </span>
                        {active ? (
                          <span
                            className="absolute right-2 top-2 grid h-4 w-4 place-items-center rounded-full bg-gold text-white"
                            aria-hidden="true"
                          >
                            <CheckCircle2 size={11} strokeWidth={3} />
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Print text */}
              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="customizer-name" className="field-label">
                    Name on card
                  </label>
                  <input
                    ref={nameInputRef}
                    id="customizer-name"
                    type="text"
                    value={name}
                    onChange={(event: ChangeEvent<HTMLInputElement>) => {
                      setName(cleanInput(event.target.value).slice(0, NAME_MAX));
                      setFormError(null);
                      setShowToast(false);
                    }}
                    maxLength={NAME_MAX}
                    placeholder="NAME OF THE CARD"
                    autoComplete="off"
                    spellCheck={false}
                    className="field"
                  />
                  <p className="mt-1.5 text-right text-[10px] text-ink/40">
                    {name.length}/{NAME_MAX}
                  </p>
                </div>
                <div>
                  <label htmlFor="customizer-title" className="field-label">
                    Title or business
                  </label>
                  <input
                    id="customizer-title"
                    type="text"
                    value={title}
                    onChange={(event: ChangeEvent<HTMLInputElement>) => {
                      setTitle(cleanInput(event.target.value).slice(0, TITLE_MAX));
                      setFormError(null);
                      setShowToast(false);
                    }}
                    maxLength={TITLE_MAX}
                    placeholder="e.g. Founder, Studio Noor"
                    autoComplete="off"
                    spellCheck={false}
                    className="field"
                  />
                  <p className="mt-1.5 text-right text-[10px] text-ink/40">
                    {title.length}/{TITLE_MAX}
                  </p>
                </div>
              </div>

              {/* Logo upload */}
              <div className="mt-5">
                <p className="field-label">Logo (optional)</p>
                <input
                  ref={fileInputRef}
                  id="customizer-logo"
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,.png,.jpg,.jpeg,.svg"
                  className="sr-only"
                  onChange={(event) => {
                    void handleLogoFile(event.target.files?.[0]);
                  }}
                />

                {logoUrl ? (
                  <div className="flex items-center gap-3 rounded-2xl border border-[#DADADA] bg-[#F6F6F6] p-3">
                    <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#DADADA] bg-[repeating-conic-gradient(#e9e9e9_0%_25%,#ffffff_0%_50%)] bg-[length:12px_12px] p-1.5">
                      {/* Local object URL preview of the visitor's own file */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={logoUrl} alt="Your logo preview" className="max-h-full max-w-full object-contain" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink/85">{logoFileName || "Logo added"}</p>
                      <p className="text-xs text-emerald-light">Looks good · will be printed on your card</p>
                    </div>
                    <label
                      htmlFor="customizer-logo"
                      className="hidden cursor-pointer rounded-full border border-[#DADADA] bg-white px-3 py-1.5 text-xs font-medium text-ink/65 transition hover:border-[#2A9DF4] hover:text-[#2A9DF4] sm:inline-flex"
                    >
                      Replace
                    </label>
                    <button
                      type="button"
                      onClick={removeLogo}
                      aria-label="Remove logo"
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#DADADA] text-ink/55 transition hover:border-red-400/60 hover:text-red-600"
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <div
                    onDragOver={(event) => {
                      event.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={handleDrop}
                    className={`rounded-2xl border border-dashed p-4 transition ${
                      dragging ? "border-[#2A9DF4] bg-[#EAF4FE]" : "border-[#DADADA] bg-[#F6F6F6]"
                    }`}
                  >
                    <label
                      htmlFor="customizer-logo"
                      className="flex cursor-pointer flex-col items-center gap-3 text-center sm:flex-row sm:text-left"
                    >
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#2A9DF4]/20 bg-[#EAF4FE] text-[#2A9DF4]">
                        <ImagePlus size={18} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-ink/85">
                          Drop your logo here or <span className="text-gold underline decoration-gold/40 underline-offset-4">browse</span>
                        </span>
                        <span className="mt-0.5 block text-xs text-ink/45">PNG, JPG or SVG · max 5 MB</span>
                      </span>
                      <span className="btn btn-outline btn-sm pointer-events-none hidden sm:inline-flex">
                        <Upload size={13} aria-hidden="true" />
                        Choose file
                      </span>
                    </label>
                  </div>
                )}

                {logoError ? (
                  <p role="alert" className="field-error">
                    {logoError}
                  </p>
                ) : null}
              </div>

              {/* Privacy reassurance */}
              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#DADADA] bg-[#F6F6F6] p-3.5 text-xs leading-relaxed text-ink/60">
                <ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald" aria-hidden="true" />
                <p>
                  Your logo is checked for safe file types and used only to print your card. We never sell your
                  data. <Link href="/privacy" className="text-ink underline decoration-ink/20 underline-offset-2 hover:text-gold">Privacy Policy</Link>
                </p>
              </div>

              {formError ? (
                <p role="alert" className="field-error mt-4 rounded-xl border border-red-400/40 bg-red-50 px-3 py-2.5">
                  {formError}
                </p>
              ) : null}

              <Link href="/#pricing" onClick={handleContinue} className="btn btn-gold btn-lg mt-5 w-full">
                Save design &amp; choose plan
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <p className="mt-3 text-center text-xs text-ink/45">
                Saved on this device and pre-filled when you open checkout.
              </p>
            </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* Saved toast */}
      <div
        aria-live="polite"
        className={`fixed bottom-5 left-1/2 z-[80] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 transition-all duration-300 ${
          showToast ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        {showToast ? (
          <div className="flex items-center gap-3 rounded-2xl border border-[#2A9DF4]/30 bg-white px-4 py-3 text-sm text-ink shadow-card">
            <CheckCircle2 size={18} className="shrink-0 text-emerald" aria-hidden="true" />
            <span>Design saved. Pick a plan below — it&apos;s pre-filled at checkout.</span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
