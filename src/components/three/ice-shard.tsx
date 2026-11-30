"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

type IceShardProps = {
  position: [number, number, number];
  scale?: number;
  rotationSpeed?: number;
  floatSpeed?: number;
  floatRange?: number;
  variant?: "shard" | "crystal" | "block";
};

/**
 * A single floating ice structure built from procedural geometry.
 * Uses MeshPhysicalMaterial for realistic ice/glass look with transmission.
 */
export function IceShard({
  position,
  scale = 1,
  rotationSpeed = 0.05,
  floatSpeed = 0.5,
  floatRange = 0.3,
  variant = "shard",
}: IceShardProps) {
  const group = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const initialY = position[1];

  const geometry = useMemo(() => {
    if (variant === "crystal") {
      return new THREE.IcosahedronGeometry(1, 0);
    }
    if (variant === "block") {
      return new THREE.BoxGeometry(1.4, 0.5, 1.4);
    }
    return new THREE.OctahedronGeometry(1, 0);
  }, [variant]);

  useFrame((state, delta) => {
    if (!group.current || !mesh.current) return;
    const t = state.clock.elapsedTime;

    // Float
    group.current.position.y = initialY + Math.sin(t * floatSpeed) * floatRange;
    // Slow rotation
    mesh.current.rotation.x += rotationSpeed * delta * 0.3;
    mesh.current.rotation.y += rotationSpeed * delta * 0.5;
    mesh.current.rotation.z += rotationSpeed * delta * 0.15;
  });

  return (
    <group ref={group} position={position} scale={scale}>
      <mesh ref={mesh} geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#cfeaff"
          metalness={0.1}
          roughness={0.08}
          transmission={0.92}
          thickness={1.5}
          ior={1.31}
          clearcoat={1}
          clearcoatRoughness={0.05}
          envMapIntensity={1.4}
          attenuationColor="#bfe3ff"
          attenuationDistance={2}
          transparent
          opacity={0.9}
        />
      </mesh>
      {/* Inner glow core */}
      <mesh scale={0.35}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial color="#7dd3fc" transparent opacity={0.18} />
      </mesh>
    </group>
  );
}
