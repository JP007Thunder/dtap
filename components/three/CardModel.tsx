"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  CARD_BEVEL,
  CARD_HEIGHT,
  CARD_RADIUS,
  CARD_THICKNESS,
  CARD_WIDTH,
} from "./cardDesign";
import { useCardTextures } from "./useCardTextures";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import type { FinishId } from "@/lib/pricing";

/**
 * Physical NFC card:
 *  - bevelled rounded-rectangle body (ExtrudeGeometry), centred on z = 0
 *  - two ShapeGeometry print faces sitting a hair above/below the body, with
 *    moveable CanvasTextures (front and back)
 *  - a raised metallic EMV-style gold chip on the front
 *  - animated NFC wave arcs around the chip (additive glow)
 */

interface SurfaceStyle {
  edgeColor: string;
  edgeRoughness: number;
  edgeMetalness: number;
  edgeClearcoat: number;
  edgeEnv: number;
  faceRoughness: number;
  faceMetalness: number;
  faceClearcoat: number;
  faceClearcoatRoughness: number;
  faceEnv: number;
}

const SURFACES: Record<FinishId, SurfaceStyle> = {
  matte: {
    edgeColor: "#DADADA",
    edgeRoughness: 0.4,
    edgeMetalness: 0.15,
    edgeClearcoat: 0.3,
    edgeEnv: 0.9,
    faceRoughness: 0.55,
    faceMetalness: 0.04,
    faceClearcoat: 0.22,
    faceClearcoatRoughness: 0.45,
    faceEnv: 0.75,
  },
  metal: {
    edgeColor: "#A8A7A2",
    edgeRoughness: 0.24,
    edgeMetalness: 1.0,
    edgeClearcoat: 0.3,
    edgeEnv: 1.35,
    faceRoughness: 0.3,
    faceMetalness: 0.55,
    faceClearcoat: 0.5,
    faceClearcoatRoughness: 0.2,
    faceEnv: 1.35,
  },
  bamboo: {
    edgeColor: "#7C4F27",
    edgeRoughness: 0.65,
    edgeMetalness: 0.04,
    edgeClearcoat: 0.15,
    edgeEnv: 0.9,
    faceRoughness: 0.62,
    faceMetalness: 0.02,
    faceClearcoat: 0.15,
    faceClearcoatRoughness: 0.6,
    faceEnv: 0.9,
  },
};

function roundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);
  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  shape.closePath();
  return shape;
}

/** Chip centre in card local coordinates (matches the blank area on the front canvas). */
const CHIP_X = -0.95;
const CHIP_Y = 0.38;

export interface CardModelProps {
  finish: FinishId;
  name: string;
  title: string;
  logoUrl?: string | null;
  pulse?: boolean;
}

export function CardModel({ finish, name, title, logoUrl = null, pulse = true }: CardModelProps) {
  const { name: brandName } = useSiteSettings();
  const { frontTexture, backTexture } = useCardTextures({ finish, name, title, brandName, logoUrl });
  const pulseRings = useRef<Array<THREE.Mesh | null>>([]);

  const { bodyGeometry, faceGeometry, halfDepth } = useMemo(() => {
    // Print faces use the full card outline.
    const face = new THREE.ShapeGeometry(roundedRectShape(CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS), 24);

    // Body is inset by the bevel so its widest point equals the full card size.
    const bodyShape = roundedRectShape(
      CARD_WIDTH - CARD_BEVEL * 2,
      CARD_HEIGHT - CARD_BEVEL * 2,
      Math.max(0.04, CARD_RADIUS - CARD_BEVEL),
    );
    const body = new THREE.ExtrudeGeometry(bodyShape, {
      depth: CARD_THICKNESS,
      bevelEnabled: true,
      bevelThickness: CARD_BEVEL,
      bevelSize: CARD_BEVEL,
      bevelSegments: 4,
      curveSegments: 24,
    });
    body.computeBoundingBox();
    if (body.boundingBox) {
      const centerZ = (body.boundingBox.min.z + body.boundingBox.max.z) / 2;
      body.translate(0, 0, -centerZ);
    }
    body.computeBoundingBox();
    const depth = body.boundingBox
      ? Math.max(Math.abs(body.boundingBox.min.z), Math.abs(body.boundingBox.max.z))
      : CARD_THICKNESS / 2 + CARD_BEVEL;

    return { bodyGeometry: body, faceGeometry: face, halfDepth: depth };
  }, []);

  useEffect(
    () => () => {
      bodyGeometry.dispose();
      faceGeometry.dispose();
    },
    [bodyGeometry, faceGeometry],
  );

  useFrame(({ clock }) => {
    if (!pulse) return;
    const time = clock.getElapsedTime();
    pulseRings.current.forEach((ring, index) => {
      if (!ring) return;
      const cycle = (time * 0.55 + index * 0.17) % 1;
      const scale = 0.92 + cycle * 0.34;
      ring.scale.setScalar(scale);
      const material = ring.material as THREE.MeshBasicMaterial;
      material.opacity = (1 - cycle) * 0.55;
    });
  });

  // Canvas is only rendered on the client (ssr: false), so textures exist here.
  // The guard keeps TypeScript and any future server render safe.
  if (!frontTexture || !backTexture) return null;

  const surface = SURFACES[finish];
  const faceZ = halfDepth + 0.0016;
  const chipZ = faceZ + 0.012;

  return (
    <group>
      {/* Bevelled card body / edge finish */}
      <mesh geometry={bodyGeometry}>
        <meshPhysicalMaterial
          color={surface.edgeColor}
          roughness={surface.edgeRoughness}
          metalness={surface.edgeMetalness}
          clearcoat={surface.edgeClearcoat}
          clearcoatRoughness={0.3}
          envMapIntensity={surface.edgeEnv}
        />
      </mesh>

      {/* Front print */}
      <mesh geometry={faceGeometry} position={[0, 0, faceZ]}>
        <meshPhysicalMaterial
          map={frontTexture}
          roughness={surface.faceRoughness}
          metalness={surface.faceMetalness}
          clearcoat={surface.faceClearcoat}
          clearcoatRoughness={surface.faceClearcoatRoughness}
          envMapIntensity={surface.faceEnv}
        />
      </mesh>

      {/* Back print (flipped so it reads correctly when the card turns 180°) */}
      <mesh geometry={faceGeometry} position={[0, 0, -faceZ]} rotation={[0, Math.PI, 0]}>
        <meshPhysicalMaterial
          map={backTexture}
          roughness={surface.faceRoughness}
          metalness={surface.faceMetalness}
          clearcoat={surface.faceClearcoat}
          clearcoatRoughness={surface.faceClearcoatRoughness}
          envMapIntensity={surface.faceEnv}
        />
      </mesh>

      {/* Gold NFC chip on the front */}
      <group position={[CHIP_X, CHIP_Y, chipZ]}>
        <mesh>
          <boxGeometry args={[0.46, 0.36, 0.03]} />
          <meshPhysicalMaterial
            color="#E8C36E"
            metalness={0.85}
            roughness={0.24}
            clearcoat={1}
            clearcoatRoughness={0.12}
            envMapIntensity={2.0}
          />
        </mesh>
        {/* Contact pad separators */}
        <mesh position={[0, 0, 0.0164]}>
          <boxGeometry args={[0.012, 0.31, 0.003]} />
          <meshBasicMaterial color="#6B4E1D" />
        </mesh>
        <mesh position={[-0.105, 0, 0.0164]}>
          <boxGeometry args={[0.21, 0.012, 0.003]} />
          <meshBasicMaterial color="#6B4E1D" />
        </mesh>
        <mesh position={[0.105, 0, 0.0164]}>
          <boxGeometry args={[0.21, 0.012, 0.003]} />
          <meshBasicMaterial color="#6B4E1D" />
        </mesh>
        <mesh position={[0, 0.085, 0.0164]}>
          <boxGeometry args={[0.21, 0.012, 0.003]} />
          <meshBasicMaterial color="#6B4E1D" />
        </mesh>
        <mesh position={[0, -0.085, 0.0164]}>
          <boxGeometry args={[0.21, 0.012, 0.003]} />
          <meshBasicMaterial color="#6B4E1D" />
        </mesh>
      </group>

      {/* Pulsing NFC wave arcs radiating from the chip */}
      {pulse
        ? [0, 1, 2].map((index) => {
            const inner = 0.3 + index * 0.08;
            const outer = inner + 0.024;
            return (
              <mesh
                key={index}
                ref={(element) => {
                  pulseRings.current[index] = element;
                }}
                position={[CHIP_X, CHIP_Y, faceZ + 0.006]}
              >
                <ringGeometry
                  args={[inner, outer, 48, 1, Math.PI * 0.66, Math.PI * 0.68]}
                />
                <meshBasicMaterial
                  color="#2A9DF4"
                  transparent
                  opacity={0.55}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                  toneMapped={false}
                />
              </mesh>
            );
          })
        : null}
    </group>
  );
}
