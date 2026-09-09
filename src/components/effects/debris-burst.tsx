"use client";

import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

export type DebrisConfig = {
  count: number;
  /** Seconds from break-up to fully faded. */
  lifetime: number;
  /** Distance from origin the shards start at. */
  innerRadius: number;
  scale: { min: number; max: number };
  speed: { min: number; max: number };
  color: string;
  emissive: string;
  emissiveIntensity: number;
};

/** Deterministic PRNG so a break-up looks identical every run. */
function seededRandom(seed: number) {
  let state = seed;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Tumbling shards thrown outward when something breaks apart.
 *
 * Driven by the `active` flag rather than by the impact queue, so the caller
 * owns the state machine and this component only animates.
 */
export function DebrisBurst({
  active,
  resetKey,
  animate,
  config,
}: {
  active: boolean;
  /** Change this to rewind the burst. */
  resetKey: number;
  animate: boolean;
  config: DebrisConfig;
}) {
  const group = React.useRef<THREE.Group>(null);
  const elapsed = React.useRef<number | null>(null);

  const shards = React.useMemo(() => {
    const random = seededRandom(0x2545f491);

    return Array.from({ length: config.count }, () => {
      const theta = random() * Math.PI * 2;
      const z = random() * 2 - 1;
      const r = Math.sqrt(Math.max(0, 1 - z * z));

      return {
        direction: new THREE.Vector3(Math.cos(theta) * r, Math.sin(theta) * r, z),
        speed:
          config.speed.min + random() * (config.speed.max - config.speed.min),
        scale:
          config.scale.min + random() * (config.scale.max - config.scale.min),
        spin: new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5)
          .normalize()
          .multiplyScalar(1.8 + random() * 2.4),
      };
    });
  }, [config.count, config.scale, config.speed]);

  React.useEffect(() => {
    elapsed.current = active ? 0 : null;
  }, [active, resetKey]);

  useFrame((_, delta) => {
    const node = group.current;
    if (!node) return;

    if (elapsed.current === null) {
      node.visible = false;
      return;
    }

    node.visible = true;
    // Reduced motion jumps straight to the settled (invisible) end state.
    elapsed.current += animate ? Math.min(delta, 1 / 30) : config.lifetime;

    const age = elapsed.current;
    const t = Math.min(1, age / config.lifetime);

    if (t >= 1) {
      node.visible = false;
      return;
    }

    node.children.forEach((child, index) => {
      const shard = shards[index];
      if (!shard) return;

      const distance = shard.speed * age * (1 - t * 0.35);

      child.position
        .copy(shard.direction)
        .multiplyScalar(config.innerRadius + distance);
      child.position.y -= 0.35 * age * age;

      child.rotation.x += shard.spin.x * delta;
      child.rotation.y += shard.spin.y * delta;
      child.rotation.z += shard.spin.z * delta;

      const material = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
      material.opacity = 1 - t * t;
    });
  });

  return (
    <group ref={group} visible={false}>
      {shards.map((shard, index) => (
        <mesh key={index} scale={shard.scale}>
          <tetrahedronGeometry args={[1, 0]} />
          {/*
            Kept dark and barely emissive on purpose. At higher emissive values
            the shards read as flat bright triangles, which fights a restrained
            palette; the accent should catch edges, not fill them.
          */}
          <meshStandardMaterial
            color={config.color}
            emissive={config.emissive}
            emissiveIntensity={config.emissiveIntensity}
            roughness={0.85}
            metalness={0.1}
            transparent
            opacity={1}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}
