"use client";

import * as React from "react";
import * as THREE from "three";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";

import { DebrisBurst, type DebrisConfig } from "@/components/effects/debris-burst";
import { FireBurst, type FireConfig } from "@/components/effects/fire-burst";
import { ImpactBus } from "@/components/effects/impact-bus";
import {
  ImpactEffects,
  type ImpactConfig,
} from "@/components/effects/impact-effects";
import { ParticlePool } from "@/components/effects/particle-pool";

import {
  COLOR,
  DEBRIS_COUNT,
  FIRE,
  DEBRIS_LIFETIME,
  FLASH_DECAY,
  HITS_TO_DESTROY,
  MAX_PARTICLES,
  PARTICLES_ON_DESTROY,
  PARTICLES_PER_HIT,
  PARTICLE_LIFE,
  PLANET_RADIUS,
} from "./constants";

export type SceneProps = {
  hits: number;
  destroyed: boolean;
  animate: boolean;
  /** Fired once per landed impact so the parent can count damage. */
  onHit: () => void;
  strikeNonce: number;
  resetNonce: number;
};

const IMPACT_CONFIG: ImpactConfig = {
  color: COLOR.spark,
  size: 0.045,
  hit: { count: PARTICLES_PER_HIT, speed: 2.1, spread: 0.55 },
  big: { count: PARTICLES_ON_DESTROY, speed: 3.4, spread: 0.85 },
  flash: { decay: FLASH_DECAY, intensity: 9, distance: 7 },
};

const FIRE_CONFIG: FireConfig = {
  capacity: FIRE.capacity,
  countAtImpact: FIRE.countAtImpact,
  countAround: FIRE.countAround,
  seedCount: FIRE.seedCount,
  radius: PLANET_RADIUS * 0.85,
  speed: FIRE.speed,
  size: FIRE.size,
  life: FIRE.life,
  buoyancy: FIRE.buoyancy,
};

const DEBRIS_CONFIG: DebrisConfig = {
  count: DEBRIS_COUNT,
  lifetime: DEBRIS_LIFETIME,
  innerRadius: PLANET_RADIUS * 0.6,
  scale: { min: 0.05, max: 0.135 },
  speed: { min: 1.1, max: 3 },
  color: COLOR.debris,
  emissive: COLOR.planetRim,
  emissiveIntensity: 0.09,
};

function Planet({
  hits,
  destroyed,
  animate,
  onPointerHit,
}: {
  hits: number;
  destroyed: boolean;
  animate: boolean;
  onPointerHit: (event: ThreeEvent<MouseEvent>) => void;
}) {
  const group = React.useRef<THREE.Group>(null);
  const shake = React.useRef(0);

  React.useEffect(() => {
    if (hits > 0) shake.current = 1;
  }, [hits]);

  useFrame((state, delta) => {
    const node = group.current;
    if (!node) return;

    if (animate) node.rotation.y += delta * 0.16;

    if (shake.current > 0) {
      shake.current = Math.max(0, shake.current - delta * 4);
      const k = shake.current * 0.055;
      const t = state.clock.elapsedTime * 46;
      node.position.set(Math.sin(t) * k, Math.cos(t * 1.3) * k, 0);
      node.scale.setScalar(1 - shake.current * 0.045);
    } else {
      node.position.set(0, 0, 0);
      node.scale.setScalar(1);
    }
  });

  if (destroyed) return null;

  return (
    <group ref={group}>
      <mesh onClick={onPointerHit}>
        <icosahedronGeometry args={[PLANET_RADIUS, 5]} />
        <meshStandardMaterial
          color={COLOR.planet}
          roughness={0.75}
          metalness={0.15}
          flatShading
        />
      </mesh>

      <mesh scale={1.045}>
        <sphereGeometry args={[PLANET_RADIUS, 32, 32]} />
        <meshBasicMaterial
          color={COLOR.planetRim}
          transparent
          opacity={0.07 + hits * 0.035}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <mesh scale={1.002}>
        <icosahedronGeometry args={[PLANET_RADIUS, 2]} />
        <meshBasicMaterial
          color={COLOR.planetRim}
          wireframe
          transparent
          opacity={0.05 + hits * 0.05}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export default function DestructiblePlanetScene({
  hits,
  destroyed,
  animate,
  onHit,
  strikeNonce,
  resetNonce,
}: SceneProps) {
  const bus = React.useMemo(() => new ImpactBus(), []);
  const particles = React.useMemo(
    () =>
      new ParticlePool({ capacity: MAX_PARTICLES, life: PARTICLE_LIFE }),
    [],
  );

  /**
   * `hits` is the count *before* this impact, so the strike that reaches
   * HITS_TO_DESTROY is the one that gets the big burst.
   */
  const strike = React.useCallback(
    (point: THREE.Vector3, normal: THREE.Vector3) => {
      if (destroyed) return;
      bus.push({
        point: point.clone(),
        normal: normal.clone(),
        big: hits + 1 >= HITS_TO_DESTROY,
      });
      onHit();
    },
    [bus, destroyed, hits, onHit],
  );

  const strikeRef = React.useRef(strike);
  React.useEffect(() => {
    strikeRef.current = strike;
  }, [strike]);

  const handlePointerHit = React.useCallback(
    (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation();
      const point = event.point.clone();
      strike(point, point.clone().normalize());
    },
    [strike],
  );

  /*
   * Scripted strikes from the button or keyboard, so the scene works without a
   * pointer. The golden angle spreads successive impacts around the visible
   * hemisphere instead of stacking them.
   */
  React.useEffect(() => {
    if (strikeNonce === 0) return;

    const angle = strikeNonce * 2.399;
    const normal = new THREE.Vector3(
      Math.cos(angle) * 0.6,
      Math.sin(angle) * 0.6,
      0.7,
    ).normalize();

    strikeRef.current(normal.clone().multiplyScalar(PLANET_RADIUS), normal);
  }, [strikeNonce]);

  React.useEffect(() => {
    if (resetNonce === 0) return;
    bus.requestReset();
  }, [bus, resetNonce]);

  return (
    <Canvas
      frameloop={animate ? "always" : "demand"}
      camera={{ position: [0, 0, 4.2], fov: 45 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ background: "transparent" }}
      onCreated={({ gl }) => gl.setClearAlpha(0)}
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 2, 4]} intensity={1.1} />
      <pointLight position={[-4, -2, -3]} intensity={0.4} color={COLOR.planetRim} />

      <Planet
        hits={hits}
        destroyed={destroyed}
        animate={animate}
        onPointerHit={handlePointerHit}
      />
      <DebrisBurst
        active={destroyed}
        resetKey={resetNonce}
        animate={animate}
        config={DEBRIS_CONFIG}
      />
      {/* Fire sits between the debris and the sparks: it observes the same
          impact bus, so nothing above it had to change. */}
      <FireBurst
        bus={bus}
        animate={animate}
        config={FIRE_CONFIG}
        resetKey={resetNonce}
      />
      <ImpactEffects
        bus={bus}
        particles={particles}
        animate={animate}
        config={IMPACT_CONFIG}
      />
    </Canvas>
  );
}
