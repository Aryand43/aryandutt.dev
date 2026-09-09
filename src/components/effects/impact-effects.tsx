"use client";

import * as React from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";

import type { ImpactBus } from "./impact-bus";
import type { ParticlePool } from "./particle-pool";

export type ImpactConfig = {
  /** Spark colour. */
  color: string;
  /** Point size in world units. */
  size: number;
  hit: { count: number; speed: number; spread: number };
  big: { count: number; speed: number; spread: number };
  flash: { decay: number; intensity: number; distance: number };
};

/**
 * Particles plus the impact flash, shared by every scene that needs them.
 *
 * All per-frame work happens against preallocated buffers, and impacts arrive
 * through the bus rather than through props, so a burst of clicks never causes
 * a React render.
 */
export function ImpactEffects({
  bus,
  particles,
  animate,
  config,
}: {
  bus: ImpactBus;
  particles: ParticlePool;
  animate: boolean;
  config: ImpactConfig;
}) {
  const points = React.useRef<THREE.Points>(null);
  const flash = React.useRef<THREE.PointLight>(null);
  const flashLife = React.useRef(0);
  const invalidate = useThree((state) => state.invalidate);

  const sparkColor = React.useMemo(
    () => new THREE.Color(config.color),
    [config.color],
  );

  const geometry = React.useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(particles.positions, 3),
    );
    geo.setAttribute("color", new THREE.BufferAttribute(particles.colors, 3));
    geo.setDrawRange(0, particles.capacity);
    return geo;
  }, [particles]);

  React.useEffect(
    () => () => {
      geometry.dispose();
      particles.clear();
    },
    [geometry, particles],
  );

  useFrame((_, rawDelta) => {
    // Clamp: a backgrounded tab hands back a huge delta on return, which would
    // teleport every particle to the end of its arc in a single step.
    const delta = Math.min(rawDelta, 1 / 30);

    if (bus.consumeReset()) {
      particles.clear();
      flashLife.current = 0;
      if (flash.current) flash.current.intensity = 0;
    }

    bus.drain((impact) => {
      const profile = impact.big ? config.big : config.hit;

      particles.emit(
        impact.point,
        impact.normal,
        profile.count,
        profile.speed,
        profile.spread,
      );

      if (flash.current) {
        flash.current.position.copy(impact.point);
        flashLife.current = impact.big ? 1.6 : 1;
      }
    });

    if (flashLife.current > 0) {
      flashLife.current = Math.max(0, flashLife.current - delta / config.flash.decay);
      if (flash.current) {
        flash.current.intensity = flashLife.current * config.flash.intensity;
      }
    }

    const alive = particles.step(delta, sparkColor);

    const position = points.current?.geometry.attributes.position;
    const color = points.current?.geometry.attributes.color;
    if (position) position.needsUpdate = true;
    if (color) color.needsUpdate = true;

    // In demand mode, keep asking for frames only while something is moving.
    if (!animate && (alive || flashLife.current > 0)) invalidate();
  });

  return (
    <>
      <points ref={points} geometry={geometry} frustumCulled={false}>
        <pointsMaterial
          size={config.size}
          sizeAttenuation
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <pointLight
        ref={flash}
        color={config.color}
        intensity={0}
        distance={config.flash.distance}
        decay={2}
      />
    </>
  );
}
