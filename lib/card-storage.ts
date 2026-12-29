import { FINISH_IDS, type FinishId } from "./pricing";
import { sanitizePlainText } from "./sanitize";

/** Design hand-off from the Live Customizer to the checkout, stored on this device only. */
export const CARD_DESIGN_STORAGE_KEY = "aurum_design_v1";
export const REFERRAL_STORAGE_KEY = "aurum_ref";

export interface StoredCardDesign {
  finish: FinishId;
  name: string;
  title: string;
}

export function loadStoredDesign(): StoredCardDesign | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CARD_DESIGN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Record<keyof StoredCardDesign, unknown>>;
    const finish = FINISH_IDS.includes(parsed.finish as FinishId) ? (parsed.finish as FinishId) : "matte";
    const name = typeof parsed.name === "string" ? sanitizePlainText(parsed.name).slice(0, 60) : "";
    const title = typeof parsed.title === "string" ? sanitizePlainText(parsed.title).slice(0, 70) : "";
    if (name.length < 2 || title.length < 2) return null;
    return { finish, name, title };
  } catch {
    return null;
  }
}

export function saveStoredDesign(design: StoredCardDesign): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CARD_DESIGN_STORAGE_KEY, JSON.stringify(design));
  } catch {
    // Storage blocked or full — the customizer still works for this session.
  }
}

export function clearStoredDesign(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(CARD_DESIGN_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
