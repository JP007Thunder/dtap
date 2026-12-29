"use client";

import { useEffect } from "react";

const REFERRAL_STORAGE_KEY = "aurum_ref";
const REFERRAL_PATTERN = /^[A-Z0-9]{4,16}$/;

/**
 * Saves ?ref=CODE from any landing URL (for example /?ref=AARAV7K2) so the
 * checkout can attach the partner's code to the order. The code never changes
 * a price — it only attributes commission to the partner.
 */
export function ReferralCapture() {
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const ref = (params.get("ref") ?? "").trim().toUpperCase();
      if (REFERRAL_PATTERN.test(ref)) {
        window.localStorage.setItem(REFERRAL_STORAGE_KEY, ref);
      }
    } catch {
      // Storage can be blocked in private browsing; referral tracking is optional.
    }
  }, []);

  return null;
}
