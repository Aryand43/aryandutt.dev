"use client";

import * as React from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";

import type { ImpactBus } from "./impact-bus";
import { ParticlePool } from "./particle-pool";

export type FireConfig = {
  /** Hard cap on live flame particles. */
  capacity: number;
  /** Emitted at the impact point that triggered the break-up. */
  countAtImpact: number;
  /** Emitted around the body, so the whole thing catches rather than one spot. */
  countAround: number;
  /** Seed points distributed over the surface for the secondary ignition. */
  seedCount: number;
  /** Sphere radius the secondary seeds sit on. */
  radius: number;
  speed: number;
  size: number;
  life: { min: number; max: number };
  /**
   * Negative gravity: flames rise. This is the single change that separates
   * fire from the debris sparks, which fall.
   */
  buoyancy: number;
};

/**
 * Amber, through orange, to a deep red that dies out.
 *
 * Deliberately darker than the colours a flame "should" be. Under additive
 * blending overlapping particles sum, so a near-white hot stop turns any dense
 * cluster into a flat white blob: the hue only survives if each particle
 * contributes a fraction of it.
 */
const FLAME_RAMP = [
  new THREE.Color("#c9762e"),
  new THREE.Color("#b8501a"),
  new THREE.Color("#8f2f0d"),
  new THREE.Color("#4a1204"),
  new THREE.Color("#0d0200"),
];

/** Soft round falloff so each particle reads as an ember, not a dot. */
function useFlameTexture() {
  const texture = React.useMemo(() => {
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const gradient = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    );
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.35, "rgba(255,255,255,0.55)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);

    return new THREE.CanvasTexture(canvas);
  }, []);

  React.useEffect(() => () => texture?.dispose(), [texture]);

  return texture;
}

/** Deterministic seeds so ignition looks the same every run. */
function seedDirections(count: number) {
  const golden = Math.PI * (3 - Math.sqrt(5));

  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (i / Math.max(1, count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;

    return new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r);
  });
}

/**
 * Flame layer for a break-up.
 *
 * Observes the impact bus rather than draining it, so the existing spark and
 * debris layers are untouched. Fire only reacts to the `big` impact, and it
 * reuses the same pooled-particle machinery: one preallocated buffer, a ring
 * buffer for slots, and no allocation inside the frame loop.
 */
export function FireBurst({
  bus,
  animate,
  config,
  resetKey = 0,
}: {
  bus: ImpactBus;
  animate: boolean;
  config: FireConfig;
  /**
   * Change to extinguish immediately. The bus's own reset is consumed by the
   * primary spark layer, so this layer needs its own signal rather than
   * competing for that one.
   */
  resetKey?: number;
}) {
  const points = React.useRef<THREE.Points>(null);
  const texture = useFlameTexture();
  const invalidate = useThree((state) => state.invalidate);

  const particles = React.useMemo(
    () =>
      new ParticlePool({
        capacity: config.capacity,
        life: config.life,
        gravity: config.buoyancy,
      }),
    [config.buoyancy, config.capacity, config.life],
  );

  const seeds = React.useMemo(
    () => seedDirections(config.seedCount),
    [config.seedCount],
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

  React.useEffect(() => {
    if (resetKey === 0) return;
    particles.clear();
  }, [particles, resetKey]);

  React.useEffect(() => {
    const origin = new THREE.Vector3();
    const normal = new THREE.Vector3();

    const unsubscribe = bus.subscribe((impact) => {
      if (!impact.big) return;

      // Reduced motion gets no flames at all: the break-up resolves to its end
      // state instantly, and a burning planet with no animation is just a
      // smear of orange.
      if (!animate) return;

      particles.emit(
        impact.point,
        impact.normal,
        config.countAtImpact,
        config.speed,
        0.7,
      );

      // Secondary ignition spread over the surface, so the whole body catches.
      const perSeed = Math.max(1, Math.round(config.countAround / seeds.length));

      for (const seed of seeds) {
        origin.copy(seed).multiplyScalar(config.radius);
        normal.copy(seed);
        particles.emit(origin, normal, perSeed, config.speed * 0.7, 0.85);
      }
    });

    return unsubscribe;
  }, [
    animate,
    bus,
    config.countAround,
    config.countAtImpact,
    config.radius,
    config.speed,
    particles,
    seeds,
  ]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 30);

    const alive = particles.step(delta, FLAME_RAMP);

    const position = points.current?.geometry.attributes.position;
    const color = points.current?.geometry.attributes.color;
    if (position) position.needsUpdate = true;
    if (color) color.needsUpdate = true;

    if (!animate && alive) invalidate();
  });

  if (!texture) return null;

  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        map={texture}
        size={config.size}
        sizeAttenuation
        vertexColors
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
