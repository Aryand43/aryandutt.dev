"use client";

import * as React from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";

/**
 * Palette.
 *
 * WebGL cannot read CSS custom properties, so these mirror the tokens in
 * `globals.css`. The gradient uniforms are raw sRGB triples: the shader writes
 * them straight to the framebuffer with no colour management, so the base
 * matches `--color-base` exactly and the canvas has no visible seam against the
 * CSS gradient it replaces on load. The motes go through three.js colour
 * management like any other material, so they take ordinary `THREE.Color`s.
 */
const srgb = (hex: number) =>
  new THREE.Vector3(
    ((hex >> 16) & 0xff) / 255,
    ((hex >> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  );

const GRADIENT = {
  /** --color-base */
  base: 0x0b0c0e,
  /** --color-accent, as the site's other scenes render it */
  cool: 0x5cc8f0,
  /** --color-ember */
  warm: 0xc9702e,
} as const;

const MOTE = {
  cool: new THREE.Color("#5cc8f0"),
  warm: new THREE.Color("#c9702e"),
  white: new THREE.Color("#ffffff"),
} as const;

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

/** Soft radial falloff for the motes. */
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
 * Eases toward the raw scroll value so fast flicks still glide.
 *
 * Starts from wherever the page already is rather than from 0: the layer mounts
 * after first paint, and a visitor who has already scrolled should not watch
 * the gradient sweep up from the top to meet them.
 */
function useEasedProgress(progress: React.RefObject<number>, animate: boolean) {
  const eased = React.useRef<number | null>(null);

  return (delta: number) => {
    if (eased.current === null) eased.current = progress.current;

    const k = animate ? 1 - Math.exp(-delta * 3.2) : 1;
    eased.current += (progress.current - eased.current) * k;

    return eased.current;
  };
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    // Full-screen quad in clip space: the camera is irrelevant to it.
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uProgress;
  uniform float uTime;
  uniform float uAspect;
  uniform vec3 uBase;
  uniform vec3 uCool;
  uniform vec3 uWarm;

  varying vec2 vUv;

  // Gaussian falloff: smooth all the way out, with no rim for the eye to catch.
  float glow(vec2 p, vec2 centre, float radius) {
    vec2 d = (p - centre) / radius;
    return exp(-dot(d, d));
  }

  // Interleaved gradient noise (Jimenez 2014), used purely as dither.
  float ign(vec2 pixel) {
    return fract(52.9829189 * fract(dot(pixel, vec2(0.06711056, 0.00583715))));
  }

  void main() {
    // Aspect-corrected space so the fields stay round on any window shape.
    vec2 p = vec2(vUv.x * uAspect, vUv.y);
    float drift = sin(uTime * 0.07) * 0.03;

    // Cool haze, top right, behind the globe. Owns the top of the page and is
    // gone by the middle.
    float coolAmount = 1.0 - smoothstep(0.0, 0.55, uProgress);
    float cool = glow(p, vec2(uAspect * 0.8 + drift, 0.95), 0.62) * coolAmount;

    // A broad neutral field, tinted along the journey, so the middle of the page
    // reads as a continuous surface rather than a gap between two lights.
    float mid = glow(p, vec2(uAspect * 0.5, 0.5 - drift), 0.9);

    // Ember rising from the bottom left as the page ends.
    float warmAmount = smoothstep(0.3, 1.0, uProgress);
    float warm =
      glow(p, vec2(uAspect * 0.22 - drift, -0.05 + uProgress * 0.2), 0.8) *
      warmAmount;

    vec3 color = uBase;
    color += uCool * cool * 0.12;
    color += mix(uCool, uWarm, uProgress) * mid * 0.018;
    color += uWarm * warm * 0.26;

    // Dark gradients band badly on 8-bit displays: the steps are wide enough to
    // see as contour lines. Half a code value of noise dissolves them.
    color += (ign(gl_FragCoord.xy) - 0.5) / 255.0;

    gl_FragColor = vec4(color, 1.0);
  }
`;

/**
 * The gradient itself: one full-screen quad and a small fragment shader.
 * Cool at the top of the page, neutral through the middle, ember at the end.
 */
function Gradient({ progress, animate }: SceneProps) {
  const material = React.useRef<THREE.ShaderMaterial>(null);
  const ease = useEasedProgress(progress, animate);

  const uniforms = React.useMemo(
    () => ({
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uAspect: { value: 1 },
      uBase: { value: srgb(GRADIENT.base) },
      uCool: { value: srgb(GRADIENT.cool) },
      uWarm: { value: srgb(GRADIENT.warm) },
    }),
    [],
  );

  useFrame((state, delta) => {
    const u = material.current?.uniforms;
    if (!u) return;

    const t = ease(delta);

    if (u.uProgress) u.uProgress.value = t;
    if (u.uAspect) u.uAspect.value = state.size.width / Math.max(1, state.size.height);
    // Reduced motion freezes the drift; the colour still follows scroll, since
    // a fade is not motion.
    if (animate && u.uTime) u.uTime.value += delta;
  });

  return (
    <mesh frustumCulled={false} renderOrder={-1}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

/** Sparse motes. Depth without imagery: a texture, not a visualisation. */
function Motes({ progress, animate }: SceneProps) {
  const points = React.useRef<THREE.Points>(null);
  const material = React.useRef<THREE.PointsMaterial>(null);
  const texture = useRadialTexture();
  const ease = useEasedProgress(progress, animate);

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

  const color = React.useMemo(() => new THREE.Color(), []);

  useFrame((_, delta) => {
    const t = ease(delta);

    if (material.current) {
      // Motes follow the same cool-to-warm journey, pushed toward white so
      // they read as specks of light rather than coloured dots.
      color.copy(MOTE.cool).lerp(MOTE.warm, t).lerp(MOTE.white, 0.45);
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
        opacity={0.1}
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
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [invalidate]);

  return null;
}

export default function ScrollBackgroundScene({ progress, animate }: SceneProps) {
  return (
    <Canvas
      frameloop={animate ? "always" : "demand"}
      camera={{ position: [0, 0, 6], fov: 50 }}
      // Background, not subject: extra pixels here buy nothing.
      dpr={[1, 1.5]}
      // Alpha stays on so that, until the first frame draws, the CSS gradient
      // underneath shows through instead of a black flash.
      gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
      style={{ background: "transparent", pointerEvents: "none" }}
    >
      {animate ? null : <InvalidateOnScroll />}
      <Gradient progress={progress} animate={animate} />
      <Motes progress={progress} animate={animate} />
    </Canvas>
  );
}
