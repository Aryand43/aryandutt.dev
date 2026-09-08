"use client";

import * as React from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";

/**
 * Palette literals.
 *
 * WebGL materials cannot read CSS custom properties, so these mirror the tokens
 * in `globals.css` the same way `globe-scene.tsx` does. `EMBER` is a
 * desaturated amber, chosen to sit under graphite without competing with the
 * cyan accent that carries meaning elsewhere on the site.
 */
const BASE = new THREE.Color("#0e0f12");
const EMBER = new THREE.Color("#c9702e");
const MOTE_TINT = new THREE.Color("#ffffff");

const PARTICLE_COUNT = 900;
const FIELD = { x: 18, y: 12, z: 9 };

/**
 * Deterministic PRNG (mulberry32).
 *
 * `Math.random` inside a memo is impure: React may re-run it, and the field
 * would silently rearrange. A fixed seed makes the layout reproducible and
 * keeps the memo honest.
 */
function seededRandom(seed: number) {
  let state = seed;

  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Soft radial falloff, generated once and shared by the glow and the motes. */
function useRadialTexture() {
  const texture = React.useMemo(() => {
    const size = 128;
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
    gradient.addColorStop(0.45, "rgba(255,255,255,0.28)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);

    return new THREE.CanvasTexture(canvas);
  }, []);

  React.useEffect(() => () => texture?.dispose(), [texture]);

  return texture;
}

type SceneProps = {
  progress: React.RefObject<number>;
  animate: boolean;
};

/**
 * The warm wash. One large additive plane whose colour and opacity follow
 * smoothed scroll progress, so the shift reads as a gradient across the whole
 * page rather than a change at any one section boundary.
 */
function Glow({ progress, animate }: SceneProps) {
  const material = React.useRef<THREE.MeshBasicMaterial>(null);
  const mesh = React.useRef<THREE.Mesh>(null);
  const texture = useRadialTexture();

  const eased = React.useRef(0);
  const color = React.useMemo(() => new THREE.Color(), []);

  useFrame((_, delta) => {
    const k = animate ? 1 - Math.exp(-delta * 3.2) : 1;
    eased.current += (progress.current - eased.current) * k;

    const t = eased.current;

    if (material.current) {
      color.copy(BASE).lerp(EMBER, Math.min(1, t * 1.15));
      material.current.color.copy(color);
      /*
       * Starts at exactly zero and ramps super-linearly, so the top of every
       * page is the graphite the rest of the design assumes. A linear ramp
       * with a non-zero floor read as "orange page" immediately.
       */
      material.current.opacity = Math.pow(t, 1.5) * 0.28;
    }

    if (mesh.current) {
      mesh.current.scale.setScalar(1 + t * 0.16);
      /*
       * Stays in frame throughout. Parking it far below meant nothing was
       * visible until the last stretch of the page, which made the shift
       * abrupt; opacity alone now carries the transition, and the small rise
       * only adds parallax.
       */
      mesh.current.position.y = -1.2 + t * 1.4;
    }
  });

  if (!texture) return null;

  return (
    <mesh ref={mesh} position={[0, -1.5, -4]}>
      <planeGeometry args={[26, 18]} />
      <meshBasicMaterial
        ref={material}
        map={texture}
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

/** Sparse motes. Depth without imagery: a texture, not a visualisation. */
function Motes({ progress, animate }: SceneProps) {
  const points = React.useRef<THREE.Points>(null);
  const material = React.useRef<THREE.PointsMaterial>(null);
  const texture = useRadialTexture();

  const { geometry, drift } = React.useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const speeds = new Float32Array(PARTICLE_COUNT);
    const random = seededRandom(0x5eed);

    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      positions[i * 3] = (random() - 0.5) * FIELD.x;
      positions[i * 3 + 1] = (random() - 0.5) * FIELD.y;
      positions[i * 3 + 2] = (random() - 0.5) * FIELD.z - 3;
      speeds[i] = 0.15 + random() * 0.4;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    return { geometry: geo, drift: speeds };
  }, []);

  React.useEffect(() => () => geometry.dispose(), [geometry]);

  const eased = React.useRef(0);
  const color = React.useMemo(() => new THREE.Color(), []);

  useFrame((_, delta) => {
    const k = animate ? 1 - Math.exp(-delta * 3.2) : 1;
    eased.current += (progress.current - eased.current) * k;

    const t = eased.current;

    if (material.current) {
      // Motes stay cooler than the wash so the two layers read as depth.
      color.copy(BASE).lerp(EMBER, Math.min(1, t * 0.8)).lerp(MOTE_TINT, 0.35);
      material.current.color.copy(color);
      material.current.opacity = 0.1 + t * 0.14;
    }

    if (!points.current) return;

    // Parallax: the field slides against the page, far slower than the copy.
    points.current.position.y = t * 3.4;

    if (!animate) return;

    const attr = points.current.geometry.attributes.position;
    if (!attr) return;

    const array = attr.array as Float32Array;

    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      const index = i * 3 + 1;
      const next = (array[index] ?? 0) + delta * (drift[i] ?? 0) * 0.14;
      // Wrap rather than respawn: no allocation inside the frame loop.
      array[index] = next > FIELD.y / 2 ? -FIELD.y / 2 : next;
    }

    attr.needsUpdate = true;
  });

  if (!texture) return null;

  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial
        ref={material}
        map={texture}
        size={0.075}
        sizeAttenuation
        transparent
        opacity={0.16}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/**
 * Under `frameloop="demand"` (the reduced-motion path) nothing renders unless
 * something asks for it. Scroll is the only thing that changes, so it asks.
 */
function InvalidateOnScroll() {
  const invalidate = useThree((state) => state.invalidate);

  React.useEffect(() => {
    let frame = 0;

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        invalidate();
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [invalidate]);

  return null;
}

export default function ScrollBackgroundScene({ progress, animate }: SceneProps) {
  return (
    <Canvas
      frameloop={animate ? "always" : "demand"}
      camera={{ position: [0, 0, 6], fov: 50 }}
      // Background texture, not a subject: extra pixels here buy nothing.
      dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
      style={{ background: "transparent", pointerEvents: "none" }}
    >
      {animate ? null : <InvalidateOnScroll />}
      <Glow progress={progress} animate={animate} />
      <Motes progress={progress} animate={animate} />
    </Canvas>
  );
}
