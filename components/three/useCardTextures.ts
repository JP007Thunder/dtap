"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import {
  CARD_CANVAS_H,
  CARD_CANVAS_W,
  CARD_HEIGHT,
  CARD_WIDTH,
  paintBack,
  paintFront,
  type CardDesign,
} from "./cardDesign";
import type { FinishId } from "@/lib/pricing";

export interface UseCardTexturesInput {
  finish: FinishId;
  name: string;
  title: string;
  brandName?: string;
  logoUrl?: string | null;
}

/**
 * Draws both card faces on offscreen canvases and wraps them in CanvasTextures
 * mapped to the card's local coordinates (ShapeGeometry UVs are x/y in world
 * units, so repeat = 1/W, 1/H and offset = 0.5, 0.5 normalises them to 0..1).
 */
export function useCardTextures({ finish, name, title, brandName, logoUrl }: UseCardTexturesInput) {
  const frontCanvas = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = CARD_CANVAS_W;
    canvas.height = CARD_CANVAS_H;
    return canvas;
  }, []);

  const backCanvas = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = CARD_CANVAS_W;
    canvas.height = CARD_CANVAS_H;
    return canvas;
  }, []);

  const frontTexture = useMemo(() => {
    if (!frontCanvas) return null;
    const texture = new THREE.CanvasTexture(frontCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.repeat.set(1 / CARD_WIDTH, 1 / CARD_HEIGHT);
    texture.offset.set(0.5, 0.5);
    return texture;
  }, [frontCanvas]);

  const backTexture = useMemo(() => {
    if (!backCanvas) return null;
    const texture = new THREE.CanvasTexture(backCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.repeat.set(1 / CARD_WIDTH, 1 / CARD_HEIGHT);
    texture.offset.set(0.5, 0.5);
    return texture;
  }, [backCanvas]);

  // Load the uploaded logo (data URL or object URL) once; keep it tied to its URL
  // so a removed logo never flashes back for a frame.
  const [loadedLogo, setLoadedLogo] = useState<{ url: string; image: HTMLImageElement } | null>(null);
  useEffect(() => {
    if (!logoUrl) return;
    let active = true;
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (active) setLoadedLogo({ url: logoUrl, image });
    };
    image.onerror = () => {
      if (active) setLoadedLogo(null);
    };
    image.src = logoUrl;
    return () => {
      active = false;
    };
  }, [logoUrl]);

  const logo = loadedLogo && loadedLogo.url === (logoUrl ?? "") ? loadedLogo.image : null;

  const redraw = useCallback(() => {
    if (!frontCanvas || !backCanvas || !frontTexture || !backTexture) return;
    const frontCtx = frontCanvas.getContext("2d");
    const backCtx = backCanvas.getContext("2d");
    if (!frontCtx || !backCtx) return;
    const design: CardDesign = { finish, name, title, brandName };
    paintFront(frontCtx, design, logo);
    paintBack(backCtx, design, logo);
    frontTexture.needsUpdate = true;
    backTexture.needsUpdate = true;
  }, [finish, name, title, brandName, logo, frontCanvas, backCanvas, frontTexture, backTexture]);

  useEffect(() => {
    redraw();
    let active = true;
    // Web fonts may finish loading after the first paint; redraw once they are ready.
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (active) redraw();
        })
        .catch(() => undefined);
    }
    return () => {
      active = false;
    };
  }, [redraw]);

  useEffect(
    () => () => {
      frontTexture?.dispose();
      backTexture?.dispose();
    },
    [frontTexture, backTexture],
  );

  return { frontTexture, backTexture };
}
