"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { IceShard } from "./ice-shard";
import { Snow } from "./snow";

type ShardConfig = {
  position: [number, number, number];
  scale: number;
  variant: "shard" | "crystal" | "block";
  rotationSpeed: number;
  floatSpeed: number;
  floatRange: number;
};

/**
 * Curated set of floating ice structures arranged in a path the camera
 * travels through. Positions are spread across Z so different sections
 * reveal different shards.
 */
function useShardLayout(): ShardConfig[] {
  return useMemo(
    () => [
      // Hero cluster — large central crystals
      { position: [0, 1.5, 0], scale: 2.4, variant: "crystal", rotationSpeed: 0.08, floatSpeed: 0.4, floatRange: 0.35 },
      { position: [-4, 0.5, -2], scale: 1.6, variant: "shard", rotationSpeed: 0.12, floatSpeed: 0.5, floatRange: 0.4 },
      { position: [4, 2.2, -3], scale: 1.8, variant: "shard", rotationSpeed: 0.1, floatSpeed: 0.45, floatRange: 0.3 },
      { position: [-2.5, 3.5, -1], scale: 0.9, variant: "crystal", rotationSpeed: 0.18, floatSpeed: 0.6, floatRange: 0.5 },
      { position: [3, -1, 1], scale: 1.1, variant: "block", rotationSpeed: 0.06, floatSpeed: 0.35, floatRange: 0.25 },

      // Mid scene — scattered
      { position: [-6, 1, -8], scale: 1.4, variant: "shard", rotationSpeed: 0.1, floatSpeed: 0.5, floatRange: 0.4 },
      { position: [5, -0.5, -10], scale: 1.2, variant: "crystal", rotationSpeed: 0.14, floatSpeed: 0.55, floatRange: 0.35 },
      { position: [0, 4, -12], scale: 1.0, variant: "shard", rotationSpeed: 0.16, floatSpeed: 0.6, floatRange: 0.45 },

      // Deep scene
      { position: [-3, 0, -18], scale: 1.5, variant: "block", rotationSpeed: 0.07, floatSpeed: 0.4, floatRange: 0.3 },
      { position: [4, 2, -22], scale: 1.3, variant: "crystal", rotationSpeed: 0.12, floatSpeed: 0.5, floatRange: 0.4 },
      { position: [-5, -1, -25], scale: 0.9, variant: "shard", rotationSpeed: 0.18, floatSpeed: 0.65, floatRange: 0.5 },
      { position: [2, 3, -28], scale: 1.1, variant: "shard", rotationSpeed: 0.1, floatSpeed: 0.45, floatRange: 0.35 },
    ],
    []
  );
}

/**
 * A faint reflective "ground" plane far below to anchor the scene.
 */
function GroundPlane() {
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -6, -10]}
      receiveShadow
    >
      <planeGeometry args={[120, 120]} />
      <meshStandardMaterial
        color="#0a1428"
        metalness={0.4}
        roughness={0.3}
        transparent
        opacity={0.6}
      />
    </mesh>
  );
}

type IceSceneContentProps = {
  scrollProgress: number;
  mouse: { x: number; y: number };
};

/**
 * The inner scene contents (lights, fog, shards, snow).
 * Rendered inside <Canvas>.
 */
export function IceSceneContent({ scrollProgress, mouse }: IceSceneContentProps) {
  const shards = useShardLayout();

  return (
    <>
      {/* Fog for atmospheric depth — cool blue */}
      <fog attach="fog" args={["#0a1020", 8, 45]} />

      {/* Lighting — cinematic cool tones */}
      <ambientLight intensity={0.35} color="#b0d4ff" />
      <directionalLight
        position={[6, 10, 4]}
        intensity={1.4}
        color="#cfe8ff"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-8, 2, -5]} intensity={2.5} color="#7dd3fc" distance={25} />
      <pointLight position={[8, -2, -15]} intensity={2} color="#a5f3fc" distance={22} />
      <spotLight
        position={[0, 15, 0]}
        angle={0.5}
        penumbra={1}
        intensity={1.5}
        color="#e0f2fe"
        distance={40}
      />

      {/* Ice shards */}
      {shards.map((s, i) => (
        <IceShard key={i} {...s} />
      ))}

      {/* Snow + ground */}
      <Snow count={1000} area={70} />
      <GroundPlane />
    </>
  );
}
