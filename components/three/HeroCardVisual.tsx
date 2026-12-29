"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { useInView } from "framer-motion";
import { FallbackCard } from "./FallbackCard";
import { SceneBoundary } from "./SceneBoundary";
import { SceneSkeleton } from "./SceneSkeleton";
import { useSceneCapability } from "./useSceneCapability";
import type { FinishId } from "@/lib/pricing";

// ssr:false keeps WebGL out of the server render; the skeleton covers loading.
const HeroCanvas = dynamic(() => import("./HeroCanvas"), {
  ssr: false,
  loading: () => <SceneSkeleton />,
});

export interface HeroCardVisualProps {
  finish: FinishId;
  name: string;
  title: string;
  logoUrl?: string | null;
}

/**
 * Chooses between the live 3D hero, the CSS fallback (low-end / reduced
 * motion / ?lite=1) and a loading skeleton. Pauses WebGL rendering whenever
 * the hero is scrolled out of view to save battery and keep scrolling at 60fps.
 */
export function HeroCardVisual({ finish, name, title, logoUrl = null }: HeroCardVisualProps) {
  const capability = useSceneCapability();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapperRef, { margin: "140px 0px 140px 0px" });

  const fallback = (
    <div className="flex h-full w-full items-center justify-center p-4">
      <div className="w-[min(88%,470px)] -rotate-2 animate-float-soft pb-8">
        <FallbackCard finish={finish} name={name} title={title} logoUrl={logoUrl} />
      </div>
    </div>
  );

  return (
    <div ref={wrapperRef} className="h-full w-full">
      <SceneBoundary fallback={fallback}>
        {capability.mode === "full" ? (
          <HeroCanvas
            finish={finish}
            name={name}
            title={title}
            logoUrl={logoUrl}
            quality={capability.quality}
            active={inView}
          />
        ) : capability.mode === "lite" ? (
          fallback
        ) : (
          <SceneSkeleton />
        )}
      </SceneBoundary>
    </div>
  );
}
