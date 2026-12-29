// ─────────────────────────────────────────────────────────────────────────────
//  Aurum Tap · payments Edge Function (Supabase / Deno)
//
//  Routes (POST):
//    /functions/v1/payments/checkout  → validates the order, reads the live
//        price from public.site_settings, saves the order, creates a Razorpay
//        order (or returns demo mode when Razorpay keys are not set).
//    /functions/v1/payments/verify    → verifies the Razorpay payment signature
//        and marks the order paid.
//    /functions/v1/payments/webhook   → Razorpay webhook (authoritative):
//        payment.captured, order.paid, payment.failed.
//
//  Deploy:  supabase functions deploy payments --no-verify-jwt
//  Secrets: supabase secrets set RAZORPAY_KEY_ID=... RAZORPAY_KEY_SECRET=... RAZORPAY_WEBHOOK_SECRET=...
//
//  SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically by
//  Supabase inside Edge Functions. Never put the service role key on the website.
// ─────────────────────────────────────────────────────────────────────────────

import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const supabaseAdmin = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  { auth: { persistSession: false, autoRefreshToken: false } },
);

const TIERS = ["personal", "business", "signature"] as const;
type TierId = (typeof TIERS)[number];
const FINISHES = ["matte", "metal", "bamboo"] as const;

interface PriceRow {
  name: string;
  price: number;
  originalPrice: number;
}

const FALLBACK_PRICING: Record<TierId, PriceRow> = {
  personal: { name: "Personal NFC Card", price: 1500, originalPrice: 3000 },
  business: { name: "Business NFC Card", price: 1000, originalPrice: 2000 },
  signature: { name: "Custom Signature NFC Card", price: 1800, originalPrice: 3600 },
};

const encoder = new TextEncoder();

function json(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store", ...extraHeaders },
  });
}

function fail(message: string, status = 400, fieldErrors?: Record<string, string[]>): Response {
  return json({ ok: false, error: message, ...(fieldErrors ? { fieldErrors } : {}) }, status);
}

function env(name: string): string {
  return (Deno.env.get(name) ?? "").trim();
}

const razorpayKeyId = () => env("RAZORPAY_KEY_ID");
const razorpayKeySecret = () => env("RAZORPAY_KEY_SECRET");
const razorpayWebhookSecret = () => env("RAZORPAY_WEBHOOK_SECRET");
const razorpayConfigured = () => Boolean(razorpayKeyId() && razorpayKeySecret());

async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function safeEqualHex(a: string, b: string): boolean {
  if (!a || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function randomHex(bytes: number): string {
  const values = new Uint8Array(bytes);
  crypto.getRandomValues(values);
  return Array.from(values, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function newOrderId(): string {
  const date = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  return `AT-${date}-${randomHex(4).toUpperCase()}`;
}

/** Strip angle brackets and control characters, trim and cap the length. */
function clean(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, max);
}

function isEmail(value: string): boolean {
  return value.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function asObject(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

/** Live admin pricing from Supabase, falling back to the defaults above. */
async function loadPricing(): Promise<Record<TierId, PriceRow>> {
  const pricing: Record<TierId, PriceRow> = JSON.parse(JSON.stringify(FALLBACK_PRICING));
  try {
    const { data } = await supabaseAdmin.from("site_settings").select("data").eq("id", 1).maybeSingle();
    const stored = asObject(asObject(data)?.data)?.pricing as Record<string, unknown> | undefined;
    if (!stored) return pricing;
    for (const tier of TIERS) {
      const entry = asObject(stored[tier]);
      if (!entry) continue;
      const price =
        typeof entry.price === "number" && Number.isInteger(entry.price) && entry.price >= 1 && entry.price <= 500000
          ? entry.price
          : pricing[tier].price;
      const originalPrice =
        typeof entry.originalPrice === "number" &&
        Number.isInteger(entry.originalPrice) &&
        entry.originalPrice >= price &&
        entry.originalPrice <= 500000
          ? entry.originalPrice
          : Math.max(price, pricing[tier].originalPrice);
      const name =
        typeof entry.name === "string" && entry.name.trim().length >= 2
          ? entry.name.trim().slice(0, 40)
          : pricing[tier].name;
      pricing[tier] = { name, price, originalPrice };
    }
  } catch (error) {
    console.error("loadPricing failed; using defaults:", error instanceof Error ? error.message : error);
  }
  return pricing;
}

async function handleCheckout(req: Request): Promise<Response> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return fail("Invalid request body.");
  }
  const input = asObject(raw);
  if (!input) return fail("Invalid request body.");

  // Honeypot: real visitors never fill the hidden field.
  if (typeof input.website === "string" && input.website.trim().length > 0) {
    return fail("Invalid submission.", 422);
  }

  const fieldErrors: Record<string, string[]> = {};
  const err = (key: string, message: string) => {
    (fieldErrors[key] ??= []).push(message);
  };

  const customer = asObject(input.customer) ?? {};
  const custom = asObject(input.customization) ?? {};

  const tier =
    typeof input.tier === "string" && (TIERS as readonly string[]).includes(input.tier) ? (input.tier as TierId) : null;
  if (!tier) err("tier", "Choose a valid card plan.");

  const fullName = clean(customer.fullName, 60);
  if (fullName.length < 2 || fullName.length > 60) err("customer.fullName", "Full name must be 2 to 60 characters.");

  const email = (typeof customer.email === "string" ? customer.email : "").trim().toLowerCase();
  if (!isEmail(email)) err("customer.email", "Enter a valid email address.");

  const phoneRaw = (typeof customer.phone === "string" ? customer.phone : "").replace(/[\s\-().]/g, "");
  const phone = phoneRaw.replace(/^(?:\+?91|0)/, "").slice(-10);
  if (!/^(?:\+?91|0)?[6-9]\d{9}$/.test(phoneRaw) || !/^[6-9]\d{9}$/.test(phone)) {
    err("customer.phone", "Enter a valid 10-digit Indian mobile number.");
  }

  const addressLine = clean(customer.addressLine, 160);
  if (addressLine.length < 6 || addressLine.length > 160) err("customer.addressLine", "Address must be 6 to 160 characters.");

  const city = clean(customer.city, 60);
  if (city.length < 2 || city.length > 60) err("customer.city", "City must be 2 to 60 characters.");

  const state = clean(customer.state, 80);
  if (state.length < 2 || state.length > 80) err("customer.state", "Select your state.");

  const pincode = typeof customer.pincode === "string" ? customer.pincode.trim() : "";
  if (!/^[1-9][0-9]{5}$/.test(pincode)) err("customer.pincode", "Enter a valid 6-digit PIN code.");

  const printName = clean(custom.printName, 60);
  if (printName.length < 2 || printName.length > 60) err("customization.printName", "Name on card must be 2 to 60 characters.");

  const printTitle = clean(custom.printTitle, 70);
  if (printTitle.length < 2 || printTitle.length > 70) err("customization.printTitle", "Title on card must be 2 to 70 characters.");

  const finish =
    typeof custom.finish === "string" && (FINISHES as readonly string[]).includes(custom.finish) ? custom.finish : null;
  if (!finish) err("customization.finish", "Choose a valid card finish.");

  const logoUploadId = typeof custom.logoUploadId === "string" ? custom.logoUploadId : "";
  if (logoUploadId && !/^[a-f0-9]{32}$/.test(logoUploadId)) {
    err("customization.logoUploadId", "Upload the logo again.");
  }

  const referralRaw = typeof input.referralCode === "string" ? input.referralCode.trim().toUpperCase() : "";
  const referralCode = referralRaw === "" ? undefined : referralRaw;
  if (referralCode && !/^[A-Z0-9]{4,16}$/.test(referralCode)) err("referralCode", "Enter a valid referral code.");

  if (input.acceptTerms !== true) err("acceptTerms", "Please accept the Terms and Refund Policy to continue.");

  if (Object.keys(fieldErrors).length > 0 || !tier || !finish) {
    return fail("Please check the highlighted fields and try again.", 422, fieldErrors);
  }

  // Optional partner referral code — tracked for commission, never changes price.
  let affiliateCode: string | undefined;
  if (referralCode) {
    const { data: affiliate } = await supabaseAdmin
      .from("affiliates")
      .select("referral_code")
      .eq("referral_code", referralCode)
      .maybeSingle();
    if (!affiliate) {
      return fail("That partner referral code was not found. Check the code or leave it blank.", 422, {
        referralCode: ["Referral code not found."],
      });
    }
    affiliateCode = String(affiliate.referral_code);
  }

  // Price comes only from the stored admin pricing — never from the request.
  const pricing = await loadPricing();
  const product = pricing[tier];
  const orderId = newOrderId();
  const now = new Date().toISOString();

  const { error: insertError } = await supabaseAdmin.from("orders").insert({
    id: orderId,
    created_at: now,
    updated_at: now,
    status: "payment_pending",
    tier,
    tier_name: product.name,
    amount: product.price,
    original_price: Math.max(product.originalPrice, product.price),
    currency: "INR",
    customer: { fullName, email, phone, addressLine, city, state, pincode },
    customization: { printName, printTitle, finish, ...(logoUploadId ? { logoUploadId } : {}) },
    referral_code: affiliateCode ?? null,
    demo: false,
  });
  if (insertError) {
    console.error("order insert failed:", insertError.message);
    return fail("We could not save your order. Please try again in a moment.", 500);
  }

  const summary = {
    tier,
    name: product.name,
    finish,
    total: product.price,
    originalPrice: Math.max(product.originalPrice, product.price),
    shipping: 0,
  };

  // No Razorpay keys yet → transparent demo mode (no money moves).
  if (!razorpayConfigured()) {
    await supabaseAdmin
      .from("orders")
      .update({ status: "demo", demo: true, updated_at: new Date().toISOString() })
      .eq("id", orderId);
    return json({ ok: true, orderId, demo: true, amount: product.price, currency: "INR", summary });
  }

  try {
    const auth = btoa(`${razorpayKeyId()}:${razorpayKeySecret()}`);
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: product.price * 100,
        currency: "INR",
        receipt: orderId,
        notes: { orderId, tier, finish },
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(`Razorpay order creation failed (${response.status}): ${detail.slice(0, 200)}`);
    }
    const razpOrder = (await response.json()) as { id?: string };
    if (!razpOrder.id) throw new Error("Razorpay returned an unexpected response.");

    await supabaseAdmin
      .from("orders")
      .update({ status: "payment_pending", razorpay_order_id: razpOrder.id, updated_at: new Date().toISOString() })
      .eq("id", orderId);

    return json({
      ok: true,
      orderId,
      demo: false,
      keyId: razorpayKeyId(), // public key id only
      razorpayOrderId: razpOrder.id,
      amount: product.price,
      currency: "INR",
      summary,
    });
  } catch (error) {
    console.error("Razorpay order failed:", error instanceof Error ? error.message : error);
    await supabaseAdmin
      .from("orders")
      .update({ status: "payment_failed", updated_at: new Date().toISOString() })
      .eq("id", orderId);
    return fail("We could not reach the payment gateway. No money was deducted. Please try again in a moment.", 502);
  }
}

async function handleVerify(req: Request): Promise<Response> {
  if (!razorpayConfigured()) return fail("Live payments are not configured yet.", 503);

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return fail("Invalid payment confirmation.", 400);
  }
  const body = asObject(raw);
  if (!body) return fail("Invalid payment confirmation.");

  const orderId = asString(body.orderId) ?? "";
  const rzpOrderId = asString(body.razorpay_order_id) ?? "";
  const rzpPaymentId = asString(body.razorpay_payment_id) ?? "";
  const signature = (asString(body.razorpay_signature) ?? "").toLowerCase();

  if (
    !/^AT-[A-Z0-9-]{6,24}$/.test(orderId) ||
    !/^[A-Za-z0-9_]{6,64}$/.test(rzpOrderId) ||
    !/^[A-Za-z0-9_]{6,64}$/.test(rzpPaymentId) ||
    !/^[a-f0-9]{64}$/.test(signature)
  ) {
    return fail("Invalid payment confirmation.", 400);
  }

  const { data: order, error } = await supabaseAdmin
    .from("orders")
    .select("id, razorpay_order_id, status, amount, currency")
    .eq("id", orderId)
    .maybeSingle();
  if (error) {
    console.error("verify lookup failed:", error.message);
    return fail("Something went wrong on our side. Please try again in a moment.", 500);
  }
  if (!order) return fail("Order not found.", 404);
  if (!order.razorpay_order_id || order.razorpay_order_id !== rzpOrderId) {
    return fail("Payment does not match this order.", 400);
  }

  const expected = await hmacHex(razorpayKeySecret(), `${rzpOrderId}|${rzpPaymentId}`);
  if (!safeEqualHex(expected, signature)) {
    console.warn(`Invalid payment signature for order ${orderId}`);
    return fail("We could not verify this payment. If money was deducted, contact support with your order ID.", 400);
  }

  if (order.status !== "paid") {
    await supabaseAdmin
      .from("orders")
      .update({ status: "paid", razorpay_payment_id: rzpPaymentId, updated_at: new Date().toISOString() })
      .eq("id", orderId);
  }

  return json({ ok: true, orderId, amount: order.amount, currency: order.currency, status: "paid" });
}

async function handleWebhook(req: Request): Promise<Response> {
  const secret = razorpayWebhookSecret();
  if (!secret) return json({ ok: false, error: "Webhook secret is not configured." }, 503);

  const signature = (req.headers.get("x-razorpay-signature") ?? "").toLowerCase();
  const rawBody = await req.text();
  const expected = await hmacHex(secret, rawBody);
  if (!safeEqualHex(expected, signature)) {
    return json({ ok: false, error: "Invalid webhook signature." }, 401);
  }

  let event: Record<string, unknown> | null = null;
  try {
    event = asObject(JSON.parse(rawBody));
  } catch {
    return json({ ok: false, error: "Invalid webhook JSON." }, 400);
  }
  if (!event) return json({ ok: false, error: "Invalid webhook payload." }, 400);

  const eventName = asString(event.event);
  const payload = asObject(event.payload);
  const payment = asObject(asObject(payload?.payment)?.entity);
  const rzpOrderId = asString(payment?.order_id);
  const paymentId = asString(payment?.id);
  const notes = asObject(payment?.notes);
  const noteOrderId = asString(notes?.orderId);
  const amount = typeof payment?.amount === "number" ? payment.amount : undefined;
  const currency = asString(payment?.currency);

  async function findOrder(): Promise<{ id: string; status: string; amount: number; razorpay_order_id: string | null; demo: boolean } | null> {
    if (rzpOrderId) {
      const { data } = await supabaseAdmin
        .from("orders")
        .select("id, status, amount, razorpay_order_id, demo")
        .eq("razorpay_order_id", rzpOrderId)
        .maybeSingle();
      if (data) return data;
    }
    if (noteOrderId) {
      const { data } = await supabaseAdmin
        .from("orders")
        .select("id, status, amount, razorpay_order_id, demo")
        .eq("id", noteOrderId)
        .maybeSingle();
      if (data) return data;
    }
    return null;
  }

  try {
    if (eventName === "payment.captured" || eventName === "order.paid") {
      const order = await findOrder();
      if (!order) return json({ received: true, ignored: "order_not_found" });
      if (order.status === "paid") return json({ received: true, duplicate: true });
      if (order.demo) return json({ received: true, ignored: "demo_order" });

      if (rzpOrderId && order.razorpay_order_id && order.razorpay_order_id !== rzpOrderId) {
        console.warn(`Webhook order id mismatch for ${order.id}`);
        return json({ received: true, ignored: "order_mismatch" });
      }
      if (amount !== order.amount * 100 || currency !== "INR") {
        console.warn(`Webhook amount/currency mismatch for ${order.id}`);
        return json({ received: true, ignored: "amount_mismatch" });
      }

      await supabaseAdmin
        .from("orders")
        .update({
          status: "paid",
          razorpay_payment_id: paymentId,
          razorpay_order_id: rzpOrderId ?? order.razorpay_order_id,
          updated_at: new Date().toISOString(),
        })
        .eq("id", order.id);
      return json({ received: true });
    }

    if (eventName === "payment.failed") {
      const order = await findOrder();
      // Never downgrade a paid order because of a late or duplicate failure event.
      if (order && order.status !== "paid" && !order.demo) {
        await supabaseAdmin
          .from("orders")
          .update({ status: "payment_failed", updated_at: new Date().toISOString() })
          .eq("id", order.id);
      }
      return json({ received: true });
    }

    return json({ received: true, ignored: "unhandled_event" });
  } catch (error) {
    console.error("webhook handling failed:", error instanceof Error ? error.message : error);
    return json({ ok: false, error: "Something went wrong on our side. Please try again in a moment." }, 500);
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return fail("Method not allowed.", 405);

  const action = new URL(req.url).pathname.split("/").filter(Boolean).pop() ?? "";
  try {
    if (action === "checkout") return await handleCheckout(req);
    if (action === "verify") return await handleVerify(req);
    if (action === "webhook") return await handleWebhook(req);
    return fail("Not found.", 404);
  } catch (error) {
    console.error("payments function error:", error instanceof Error ? error.message : error);
    return fail("Something went wrong on our side. Please try again in a moment.", 500);
  }
});
