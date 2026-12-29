"use client";

import { Suspense, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CardModel } from "./CardModel";
import { SceneLights } from "./SceneLights";
import type { FinishId } from "@/lib/pricing";
import type { SceneQuality } from "./useSceneCapability";

interface ScrollCanvasProps {
  /** 0..1 scroll progress of the sticky story, updated by GSAP ScrollTrigger. */
  progressRef: MutableRefObject<number>;
  finish: FinishId;
  name: string;
  title: string;
  logoUrl?: string | null;
  quality?: SceneQuality;
  active?: boolean;
}

function SpinCard({
  progressRef,
  finish,
  name,
  title,
  logoUrl,
}: {
  progressRef: MutableRefObject<number>;
  finish: FinishId;
  name: string;
  title: string;
  logoUrl?: string | null;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    const progress = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    // A full 360° turn: front → back → front. A small extra yaw and tilt around
    // the back view keeps the card reading as a physical object, not a flat banner.
    const targetY = progress * Math.PI * 2 + Math.sin(progress * Math.PI) * 0.17;
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetY, 0.2);
    group.rotation.x = 0.1 + Math.sin(progress * Math.PI) * 0.18;
    group.rotation.z = Math.sin(progress * Math.PI * 2) * 0.05;
    group.position.y = Math.sin(progress * Math.PI) * 0.07;
  });

  return (
    <group ref={groupRef}>
      <CardModel finish={finish} name={name} title={title} logoUrl={logoUrl} pulse />
    </group>
  );
}

export default function ScrollCanvas({
  progressRef,
  finish,
  name,
  title,
  logoUrl = null,
  quality = "high",
  active = true,
}: ScrollCanvasProps) {
  return (
    <div
      className="h-full w-full"
      role="img"
      aria-label="3D NFC card rotating as you scroll, showing the custom front and back print and a pulsing NFC chip."
    >
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={quality === "low" ? [1, 1.3] : [1, 1.65]}
        gl={{
          antialias: quality !== "low",
          alpha: true,
          powerPreference: "high-performance",
        }}
        camera={{ position: [0, 0, 8.0], fov: 30, near: 0.1, far: 50 }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.08;
        }}
      >
        <Suspense fallback={null}>
          <SceneLights quality={quality} />
          <SpinCard progressRef={progressRef} finish={finish} name={name} title={title} logoUrl={logoUrl} />
        </Suspense>
      </Canvas>
    </div>
  );
}
