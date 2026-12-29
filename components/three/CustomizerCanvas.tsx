"use client";

import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CardModel } from "./CardModel";
import { SceneLights } from "./SceneLights";
import type { FinishId } from "@/lib/pricing";
import type { SceneQuality } from "./useSceneCapability";

interface CustomizerCanvasProps {
  finish: FinishId;
  name: string;
  title: string;
  logoUrl?: string | null;
  flip?: boolean;
  quality?: SceneQuality;
  active?: boolean;
}

function ShowcaseRig({
  finish,
  name,
  title,
  logoUrl,
  flip,
}: {
  finish: FinishId;
  name: string;
  title: string;
  logoUrl?: string | null;
  flip: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const dt = Math.min(delta, 0.05);
    const time = state.clock.elapsedTime;
    // Smoothly turn to the back when "View back" is toggled.
    const targetY = flip ? Math.PI + Math.sin(time * 0.4) * 0.035 : Math.sin(time * 0.4) * 0.035;
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetY, 1 - Math.exp(-dt * 5.5));
    group.rotation.x = 0.06 + Math.sin(time * 0.5) * 0.025;
    group.rotation.z = Math.sin(time * 0.35) * 0.015;
    group.position.y = Math.sin(time * 0.85) * 0.045;
  });

  return (
    <group ref={groupRef}>
      <CardModel finish={finish} name={name} title={title} logoUrl={logoUrl} pulse />
    </group>
  );
}

export default function CustomizerCanvas({
  finish,
  name,
  title,
  logoUrl = null,
  flip = false,
  quality = "high",
  active = true,
}: CustomizerCanvasProps) {
  return (
    <div
      className="h-full w-full"
      role="img"
      aria-label={`Live 3D preview of your ${finish} NFC card for ${name}, ${title}.`}
    >
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={quality === "low" ? [1, 1.35] : [1, 1.75]}
        gl={{
          antialias: quality !== "low",
          alpha: true,
          powerPreference: "high-performance",
        }}
        camera={{ position: [0, 0, 7.3], fov: 30, near: 0.1, far: 50 }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.08;
        }}
      >
        <Suspense fallback={null}>
          <SceneLights quality={quality} />
          <ShowcaseRig finish={finish} name={name} title={title} logoUrl={logoUrl} flip={flip} />
        </Suspense>
      </Canvas>
    </div>
  );
}
