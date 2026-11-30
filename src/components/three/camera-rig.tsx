"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

type CameraRigProps = {
  scrollProgress: number;
  mouse: { x: number; y: number };
};

/**
 * Cinematic camera that moves through the ice landscape based on scroll,
 * with subtle parallax from mouse movement.
 */
export function CameraRig({ scrollProgress, mouse }: CameraRigProps) {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3());
  const lookTarget = useRef(new THREE.Vector3());

  useFrame(() => {
    // Camera path: starts high looking at the hero shards,
    // descends and moves forward through the scene as you scroll.
    const p = scrollProgress;

    const startX = 0;
    const startY = 3;
    const startZ = 14;

    const endX = 0;
    const endY = -1;
    const endZ = -8;

    const camX = startX + (endX - startX) * p;
    const camY = startY + (endY - startY) * p;
    const camZ = startZ + (endZ - startZ) * p;

    // Mouse parallax (subtle)
    const px = camX + mouse.x * 1.2;
    const py = camY + -mouse.y * 0.8;

    target.current.set(px, py, camZ);
    camera.position.lerp(target.current, 0.06);

    // Look slightly forward and toward the scene center
    lookTarget.current.set(
      mouse.x * 0.5,
      -mouse.y * 0.3 + (1.5 - p * 2),
      camZ - 10
    );
    camera.lookAt(lookTarget.current);
  });

  return null;
}
