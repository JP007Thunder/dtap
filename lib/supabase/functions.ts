import { isSupabaseConfigured, SUPABASE_ANON_KEY, SUPABASE_URL } from "./client";

/**
 * Call the `payments` Supabase Edge Function (supabase/functions/payments).
 * Actions: "checkout" and "verify". The function holds the Razorpay secrets,
 * re-validates the request and computes the price from the live settings.
 */
export async function callPayments<T>(
  action: "checkout" | "verify",
  body: unknown,
): Promise<{ ok: boolean; status: number; data: T | null }> {
  if (!isSupabaseConfigured) return { ok: false, status: 0, data: null };
  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/payments/${action}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const data = (await response.json().catch(() => null)) as T | null;
    return { ok: response.ok, status: response.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}
