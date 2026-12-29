"use client";

import { useEffect, useState } from "react";

export type SceneMode = "loading" | "full" | "lite";
export type SceneQuality = "high" | "low";

export interface SceneCapability {
  mode: SceneMode;
  quality: SceneQuality;
}

/**
 * Decides whether this device should render the WebGL scene:
 *  - "full": WebGL available and enough CPU/RAM. Quality drops to "low" on
 *    mid-range phones (fewer pixels, no MSAA, smaller environment map).
 *  - "lite": no WebGL, reduced-motion preference, very low RAM/CPU, or the
 *    visitor added ?lite=1. The UI swaps in a styled CSS card instead, so the
 *    page never lags or shows an empty box on low-end phones.
 */
export function useSceneCapability(): SceneCapability {
  const [state, setState] = useState<SceneCapability>({ mode: "loading", quality: "low" });

  useEffect(() => {
    let mode: SceneMode = "full";
    let quality: SceneQuality = "high";

    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("lite") === "1") {
        setState({ mode: "lite", quality: "low" });
        return;
      }

      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      const nav = navigator as Navigator & { deviceMemory?: number };
      const memory = nav.deviceMemory;
      const cores = nav.hardwareConcurrency ?? 8;
      const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

      if (!gl || prefersReduced) {
        mode = "lite";
      } else if ((memory !== undefined && memory <= 2) || cores <= 2) {
        mode = "lite";
      } else if ((memory !== undefined && memory <= 4) || cores <= 4) {
        quality = "low";
      }
    } catch {
      mode = "lite";
      quality = "low";
    }

    setState({ mode, quality });
  }, []);

  return state;
}
