"use client";

import { Environment, Lightformer } from "@react-three/drei";

/**
 * Studio lighting rig built entirely from local Lightformers (no remote HDR
 * download, so it works offline and obeys our strict CSP). `frames={1}` bakes
 * the environment once, keeping the scene cheap on mobile GPUs.
 */
export function SceneLights({ quality = "high" }: { quality?: "high" | "low" }) {
  return (
    <>
      <ambientLight intensity={0.8} />
      <directionalLight position={[4, 5, 6]} intensity={2.8} color="#FFFFFF" />
      <directionalLight position={[-5, 2, -4]} intensity={1.2} color="#EAF4FE" />
      <pointLight position={[-4, -3, 4]} intensity={10} color="#2A9DF4" distance={16} decay={2} />

      {/* No <color attach="background"> here: that would tint the main canvas.
          The canvas stays transparent so the light page shows behind the card. */}
      <Environment resolution={quality === "high" ? 256 : 128} frames={1} background={false}>
        <Lightformer form="rect" intensity={7} color="#ffffff" position={[0, 4, -6]} scale={[9, 4, 1]} />
        <Lightformer form="rect" intensity={3.6} color="#eaf4fe" position={[-5, 1, 2]} scale={[2.4, 6, 1]} />
        <Lightformer form="rect" intensity={3.0} color="#2a9df4" position={[5, -1, 2]} scale={[2.4, 5, 1]} />
        <Lightformer form="circle" intensity={2.6} color="#ffffff" position={[2, 3, 4]} scale={1.4} />
      </Environment>
    </>
  );
}
