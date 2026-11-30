"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, Preload } from "@react-three/drei";
import { IceSceneContent } from "./ice-scene";
import { CameraRig } from "./camera-rig";
import { useScrollProgress, useMousePosition, useReducedMotion, useIsMobile } from "@/hooks/use-motion";

/**
 * The full-screen fixed 3D canvas that sits behind all content.
 * - Disabled entirely for reduced-motion users (CSS fallback shown).
 * - Reduced shard count / dpr on mobile for performance.
 */
export function IceCanvas() {
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();
  const scrollProgress = useScrollProgress();
  const mouse = useMousePosition();

  if (reduced) {
    // Static gradient fallback for reduced-motion users
    return (
      <div
        className="fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 30%, oklch(0.2 0.05 240) 0%, oklch(0.11 0.025 245) 70%)",
        }}
        aria-hidden
      />
    );
  }

  return (
    <div className="fixed inset-0 -z-10" aria-hidden>
      <Canvas
        shadows
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        gl={{
          antialias: !isMobile,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: 2, // ACESFilmicToneMapping
          toneMappingExposure: 1.1,
        }}
        camera={{ position: [0, 3, 14], fov: 55, near: 0.1, far: 80 }}
      >
        <Suspense fallback={null}>
          <IceSceneContent scrollProgress={scrollProgress} mouse={mouse} />
          <CameraRig scrollProgress={scrollProgress} mouse={mouse} />
          <Preload all />
        </Suspense>
        <AdaptiveDpr pixelated />
      </Canvas>
      {/* Subtle vignette overlay for cinematic depth */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 100% 80% at 50% 50%, transparent 40%, oklch(0.11 0.025 245 / 0.6) 100%)",
        }}
      />
    </div>
  );
}
