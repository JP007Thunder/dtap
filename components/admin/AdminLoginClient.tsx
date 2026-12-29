"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, Loader2, LockKeyhole, ShieldCheck } from "lucide-react";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function AdminLoginClient({ configured }: { configured: boolean }) {
  const settings = useSiteSettings();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Already signed in? Go straight to the panel.
  useEffect(() => {
    const supabase = supabaseBrowser();
    if (!supabase) return;
    let cancelled = false;
    void supabase.auth.getSession().then(({ data }) => {
      if (!cancelled && data.session) window.location.replace("/admin/");
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (submitting) return;
    setError(null);

    if (!email.trim() || !password) {
      setError("Enter your admin email and password.");
      return;
    }

    const supabase = supabaseBrowser();
    if (!supabase) {
      setError("Supabase is not configured in this build. Add the Supabase URL and anon key, then rebuild the site.");
      return;
    }

    setSubmitting(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (signInError) {
        setError(
          signInError.message.toLowerCase().includes("invalid login")
            ? "Incorrect email or password."
            : signInError.message,
        );
        setSubmitting(false);
        return;
      }
      // Full navigation so the admin panel starts with the new session.
      window.location.assign("/admin/");
    } catch {
      setError("Could not reach the sign-in service. Check your connection and try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-5 py-12">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-grid mask-fade-b opacity-40" />
        <div className="absolute left-1/2 top-0 h-[28rem] w-[40rem] -translate-x-1/2 -translate-y-1/3 rounded-full bg-gold/[0.13] blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-emerald/[0.08] blur-[110px]" />
      </div>

      <div className="relative w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full text-xs font-medium text-cream/50 transition hover:text-gold"
        >
          <ArrowLeft size={13} aria-hidden="true" />
          Back to {settings.name}
        </Link>

        <div className="glass-strong mt-5 rounded-[2rem] p-6 sm:p-8">
          <span className="grid h-12 w-12 place-items-center rounded-2xl border border-gold/25 bg-gold/[0.1] text-gold">
            <LockKeyhole size={22} aria-hidden="true" />
          </span>
          <span className="eyebrow mt-5">Store owner access</span>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.035em] text-cream">Admin sign in</h1>
          <p className="mt-2 text-sm leading-relaxed text-cream/55">
            Manage the {settings.name} logo, website name, contact details and temporary offers.
          </p>

          {!configured ? (
            <div className="mt-6 rounded-2xl border border-gold/25 bg-gold/[0.06] p-4 text-sm leading-relaxed text-cream/70">
              <p className="font-semibold text-cream">Admin sign-in is not set up in this build.</p>
              <p className="mt-2 text-[13px]">
                Add{" "}
                <code className="rounded bg-[#F6F6F6] px-1.5 py-0.5 text-[12px] text-gold-light">
                  NEXT_PUBLIC_SUPABASE_URL
                </code>{" "}
                and{" "}
                <code className="rounded bg-[#F6F6F6] px-1.5 py-0.5 text-[12px] text-gold-light">
                  NEXT_PUBLIC_SUPABASE_ANON_KEY
                </code>{" "}
                to <span className="text-cream/85">.env.local</span>, then run{" "}
                <code className="rounded bg-[#F6F6F6] px-1.5 py-0.5 text-[12px] text-gold-light">npm run build</code>. Create
                your admin user in Supabase → Authentication → Users. See{" "}
                <span className="text-cream/85">SUPABASE_SETUP.md</span> for the full steps.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4" autoComplete="on">
              <div>
                <label htmlFor="admin-email" className="field-label">
                  Admin email
                </label>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={120}
                  placeholder="owner@aurumtap.in"
                  className="field"
                  required
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="field-label">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    maxLength={200}
                    placeholder="Your admin password"
                    className="field pr-12"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-cream/45 transition hover:bg-[#F6F6F6] hover:text-gold"
                  >
                    {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                  </button>
                </div>
              </div>

              {error ? (
                <p role="alert" className="rounded-xl border border-red-400/25 bg-red-400/[0.07] px-3.5 py-2.5 text-sm leading-relaxed text-red-700">
                  {error}
                </p>
              ) : null}

              <button type="submit" disabled={submitting} className="btn btn-gold btn-lg w-full">
                {submitting ? (
                  <>
                    <Loader2 size={17} className="animate-spin" aria-hidden="true" />
                    Signing in…
                  </>
                ) : (
                  <>
                    Sign in
                    <ShieldCheck size={17} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          )}

          <p className="mt-5 flex items-start gap-2 text-[11px] leading-relaxed text-cream/35">
            <ShieldCheck size={13} className="mt-0.5 shrink-0 text-emerald/80" aria-hidden="true" />
            Sign-in and sessions are handled by Supabase Auth. The session is stored only in this browser, and only
            signed-in admins can change website settings.
          </p>
        </div>
      </div>
    </div>
  );
}
