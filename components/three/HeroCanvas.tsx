"use client";

import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CardModel } from "./CardModel";
import { SceneLights } from "./SceneLights";
import type { FinishId } from "@/lib/pricing";
import type { SceneQuality } from "./useSceneCapability";

interface HeroCanvasProps {
  finish: FinishId;
  name: string;
  title: string;
  logoUrl?: string | null;
  quality?: SceneQuality;
  active?: boolean;
}

/**
 * Hero rig: the card floats gently and tilts toward the pointer (mouse, drag
 * on touch screens) or the phone's gyroscope (deviceorientation). All motion
 * is frame-rate independent and capped for high refresh displays.
 */
function HeroRig({
  finish,
  name,
  title,
  logoUrl,
}: {
  finish: FinishId;
  name: string;
  title: string;
  logoUrl?: string | null;
}) {
  const tiltRef = useRef<THREE.Group>(null);
  const floatRef = useRef<THREE.Group>(null);
  const target = useRef({ x: 0, y: 0 });
  const smooth = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      // On touch, only tilt while a finger is dragging (pointerdown/buttons),
      // so a normal vertical swipe still scrolls the page smoothly.
      if (event.pointerType === "touch" && event.buttons === 0) return;
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      target.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      target.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };
    const onPointerRelease = (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;
      target.current.x = 0;
      target.current.y = 0;
    };
    const onOrientation = (event: DeviceOrientationEvent) => {
      if (event.gamma == null || event.beta == null) return;
      // gamma: left/right tilt (-90..90), beta: front/back tilt
      target.current.x = THREE.MathUtils.clamp(event.gamma / 32, -1, 1);
      target.current.y = THREE.MathUtils.clamp((event.beta - 42) / 32, -1, 1);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerRelease, { passive: true });
    window.addEventListener("pointercancel", onPointerRelease, { passive: true });
    window.addEventListener("deviceorientation", onOrientation, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerRelease);
      window.removeEventListener("pointercancel", onPointerRelease);
      window.removeEventListener("deviceorientation", onOrientation);
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const ease = 1 - Math.exp(-dt * 4.5);
    smooth.current.x = THREE.MathUtils.lerp(smooth.current.x, target.current.x, ease);
    smooth.current.y = THREE.MathUtils.lerp(smooth.current.y, target.current.y, ease);
    const time = state.clock.elapsedTime;

    if (tiltRef.current) {
      // A resting three-quarter angle keeps the card looking like a physical
      // object even before the visitor moves the pointer.
      tiltRef.current.rotation.y = 0.07 + smooth.current.x * 0.46 + Math.sin(time * 0.42) * 0.15;
      tiltRef.current.rotation.x = 0.11 + smooth.current.y * 0.22 + Math.sin(time * 0.5) * 0.035;
      tiltRef.current.rotation.z = -smooth.current.x * 0.05;
    }
    if (floatRef.current) {
      floatRef.current.position.y = Math.sin(time * 0.9) * 0.065;
    }
  });

  return (
    <group ref={tiltRef}>
      <group ref={floatRef} scale={0.9}>
        <CardModel finish={finish} name={name} title={title} logoUrl={logoUrl} pulse />
      </group>
    </group>
  );
}

export default function HeroCanvas({
  finish,
  name,
  title,
  logoUrl = null,
  quality = "high",
  active = true,
}: HeroCanvasProps) {
  return (
    <div
      className="h-full w-full touch-pan-y"
      role="img"
      aria-label={`Interactive 3D preview of the ${finish} NFC card for ${name}, ${title}. Move your cursor or tilt your phone.`}
    >
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={quality === "low" ? [1, 1.35] : [1, 1.75]}
        gl={{
          antialias: quality !== "low",
          alpha: true,
          powerPreference: "high-performance",
        }}
        camera={{ position: [0, 0, 7.4], fov: 30, near: 0.1, far: 50 }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.08;
        }}
      >
        <Suspense fallback={null}>
          <SceneLights quality={quality} />
          <HeroRig finish={finish} name={name} title={title} logoUrl={logoUrl} />
        </Suspense>
      </Canvas>
    </div>
  );
}
