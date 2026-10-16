"use client";

import * as React from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";

import { ADVECT_GLSL, FLOW_GLSL } from "./flow";

/**
 * Palette.
 *
 * WebGL cannot read CSS custom properties, so these mirror the tokens in
 * `globals.css`. They are raw sRGB triples: the shaders write them straight to
 * the framebuffer with no colour management, so the base matches
 * `--color-base` exactly and the canvas has no visible seam against the CSS
 * gradient it replaces on load.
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

/**
 * The motes moved from a JavaScript loop into a vertex shader, which is why
 * there are now a few thousand of them rather than a few hundred: the cost per
 * particle went from a CPU write plus a buffer upload to a handful of ALU ops.
 */
const MOTE_COUNT = 2600;
/** Streaks are the expensive read, visually. Far fewer, and only mid-page. */
const FILAMENT_COUNT = 220;
const FIELD = { x: 20, y: 13, z: 9 } as const;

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

/**
 * How turbulent the field is at a given point in the page: still at the top,
 * churning through the middle, settling into a straight rise at the end. One
 * uniform, and it gives the whole layer three characters over one scroll.
 */
const turbulenceAt = (t: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 1.3;

/**
 * Clock shared by every layer.
 *
 * Each layer advancing its own `uTime` would be enough to desynchronise the
 * motes from the filaments, and then they stop reading as one field.
 */
function useFieldClock(progress: React.RefObject<number>, animate: boolean) {
  const ease = useEasedProgress(progress, animate);
  const time = React.useRef(0);
  const scroll = React.useRef(0);

  return {
    time,
    scroll,
    tick: (delta: number) => {
      scroll.current = ease(delta);
      if (animate) time.current += delta;
      return scroll.current;
    },
  };
}

const QUAD_VERTEX = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    // Full-screen quad in clip space: the camera is irrelevant to it.
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const GRADIENT_FRAGMENT = /* glsl */ `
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

type Clock = ReturnType<typeof useFieldClock>;

/**
 * The gradient itself: one full-screen quad and a small fragment shader.
 * Cool at the top of the page, neutral through the middle, ember at the end.
 */
function Gradient({ clock }: { clock: Clock }) {
  const material = React.useRef<THREE.ShaderMaterial>(null);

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

  useFrame((state) => {
    const u = material.current?.uniforms;
    if (!u) return;

    // The clock is ticked once per frame by the layer below; this reads it.
    if (u.uProgress) u.uProgress.value = clock.scroll.current;
    if (u.uTime) u.uTime.value = clock.time.current;
    if (u.uAspect) {
      u.uAspect.value = state.size.width / Math.max(1, state.size.height);
    }
  });

  return (
    <mesh frustumCulled={false} renderOrder={-2}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        vertexShader={QUAD_VERTEX}
        fragmentShader={GRADIENT_FRAGMENT}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

const MOTE_VERTEX = /* glsl */ `
  attribute float aRand;

  uniform float uTime;
  uniform float uProgress;
  uniform float uTurbulence;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec3 uField;

  varying float vAlpha;
  varying float vTint;

  ${FLOW_GLSL}
  ${ADVECT_GLSL}

  void main() {
    vec3 pos = advect(position, aRand);
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);

    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.45 + aRand) * uPixelRatio * (9.0 / max(0.1, -mv.z));

    // Fade out approaching the top and bottom of the field, so a mote that
    // wraps around never pops into existence mid-screen.
    float edge =
      1.0 - smoothstep(uField.y * 0.3, uField.y * 0.5, abs(pos.y));

    vAlpha = edge * (0.35 + aRand * 0.65);
    // Scatter the tint a little either side of the page position, so the
    // cool-to-warm hand-off looks like a crowd turning rather than a switch.
    vTint = clamp(uProgress + (aRand - 0.5) * 0.4, 0.0, 1.0);
  }
`;

const MOTE_FRAGMENT = /* glsl */ `
  precision mediump float;

  uniform vec3 uCool;
  uniform vec3 uWarm;
  uniform float uOpacity;

  varying float vAlpha;
  varying float vTint;

  void main() {
    // Gaussian point sprite, computed rather than sampled: no texture upload,
    // and it stays sharp at any point size.
    vec2 d = gl_PointCoord - 0.5;
    float falloff = exp(-dot(d, d) * 13.0) - 0.039;
    if (falloff <= 0.0) discard;

    // Pushed toward white so they read as specks of light, not coloured dots.
    vec3 color = mix(mix(uCool, uWarm, vTint), vec3(1.0), 0.42);

    gl_FragColor = vec4(color, falloff * vAlpha * uOpacity);
  }
`;

/** Sparse motes. Depth without imagery: a texture, not a visualisation. */
function Motes({ clock }: { clock: Clock }) {
  const material = React.useRef<THREE.ShaderMaterial>(null);
  const { viewport } = useThree();

  const geometry = React.useMemo(() => {
    const positions = new Float32Array(MOTE_COUNT * 3);
    const randoms = new Float32Array(MOTE_COUNT);
    const random = seededRandom(0x5eed);

    for (let i = 0; i < MOTE_COUNT; i += 1) {
      positions[i * 3] = (random() - 0.5) * FIELD.x;
      positions[i * 3 + 1] = (random() - 0.5) * FIELD.y;
      positions[i * 3 + 2] = (random() - 0.5) * FIELD.z - 3;
      randoms[i] = random();
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aRand", new THREE.BufferAttribute(randoms, 1));

    return geo;
  }, []);

  React.useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = React.useMemo(
    () => ({
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uTurbulence: { value: 0 },
      uSize: { value: 0.055 },
      uPixelRatio: { value: 1 },
      uOpacity: { value: 0.15 },
      uField: { value: new THREE.Vector3(FIELD.x, FIELD.y, FIELD.z) },
      uCool: { value: srgb(GRADIENT.cool) },
      uWarm: { value: srgb(GRADIENT.warm) },
    }),
    [],
  );

  // This layer owns the tick, and every other layer reads the result. Ticking
  // in more than one place would drift them apart.
  useFrame((_, delta) => {
    const t = clock.tick(delta);
    const u = material.current?.uniforms;
    if (!u) return;

    if (u.uTime) u.uTime.value = clock.time.current;
    if (u.uProgress) u.uProgress.value = t;
    if (u.uTurbulence) u.uTurbulence.value = turbulenceAt(t) * 1.15;
    if (u.uPixelRatio) u.uPixelRatio.value = viewport.dpr;
    if (u.uOpacity) u.uOpacity.value = 0.13 + t * 0.14;
  });

  return (
    <points geometry={geometry} frustumCulled={false} renderOrder={-1}>
      <shaderMaterial
        ref={material}
        vertexShader={MOTE_VERTEX}
        fragmentShader={MOTE_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthTest={false}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

const FILAMENT_VERTEX = /* glsl */ `
  attribute float aRand;
  /** 0 at the head of a streak, 1 at its tail. */
  attribute float aSide;

  uniform float uTime;
  uniform float uProgress;
  uniform float uTurbulence;
  uniform float uLength;
  uniform vec3 uField;

  varying float vAlpha;
  varying float vTint;

  ${FLOW_GLSL}
  ${ADVECT_GLSL}

  void main() {
    vec3 pos = advect(position, aRand);

    // Trail the tail back along the local flow, biased downward so a streak
    // reads as something rising rather than as a loose line.
    vec2 dir = normalize(flowAt(pos) + vec2(0.0, 0.9));
    pos.xy -= dir * aSide * uLength * (0.5 + aRand);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);

    float edge =
      1.0 - smoothstep(uField.y * 0.3, uField.y * 0.5, abs(pos.y));

    // Bright at the head, gone by the tail.
    vAlpha = edge * (1.0 - aSide) * (0.3 + aRand * 0.7);
    vTint = clamp(uProgress + (aRand - 0.5) * 0.4, 0.0, 1.0);
  }
`;

const FILAMENT_FRAGMENT = /* glsl */ `
  precision mediump float;

  uniform vec3 uCool;
  uniform vec3 uWarm;
  uniform float uOpacity;

  varying float vAlpha;
  varying float vTint;

  void main() {
    vec3 color = mix(mix(uCool, uWarm, vTint), vec3(1.0), 0.3);
    gl_FragColor = vec4(color, vAlpha * uOpacity);
  }
`;

/**
 * Streamlines through the same field.
 *
 * They exist to make the flow legible: motes alone show that something moves,
 * but a streak aligned with the local velocity shows the shape of it. They are
 * tied to turbulence, so they fade in through the middle of the page and are
 * absent at both ends.
 */
function Filaments({ clock }: { clock: Clock }) {
  const material = React.useRef<THREE.ShaderMaterial>(null);

  const geometry = React.useMemo(() => {
    const vertices = FILAMENT_COUNT * 2;
    const positions = new Float32Array(vertices * 3);
    const randoms = new Float32Array(vertices);
    const sides = new Float32Array(vertices);
    const random = seededRandom(0xbeef);

    for (let i = 0; i < FILAMENT_COUNT; i += 1) {
      const x = (random() - 0.5) * FIELD.x;
      const y = (random() - 0.5) * FIELD.y;
      const z = (random() - 0.5) * FIELD.z - 3;
      const r = random();

      // Both ends share a seed; the shader separates them with `aSide`.
      for (let end = 0; end < 2; end += 1) {
        const v = i * 2 + end;
        positions[v * 3] = x;
        positions[v * 3 + 1] = y;
        positions[v * 3 + 2] = z;
        randoms[v] = r;
        sides[v] = end;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aRand", new THREE.BufferAttribute(randoms, 1));
    geo.setAttribute("aSide", new THREE.BufferAttribute(sides, 1));

    return geo;
  }, []);

  React.useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = React.useMemo(
    () => ({
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uTurbulence: { value: 0 },
      uLength: { value: 0.5 },
      uOpacity: { value: 0 },
      uField: { value: new THREE.Vector3(FIELD.x, FIELD.y, FIELD.z) },
      uCool: { value: srgb(GRADIENT.cool) },
      uWarm: { value: srgb(GRADIENT.warm) },
    }),
    [],
  );

  useFrame(() => {
    const u = material.current?.uniforms;
    if (!u) return;

    const t = clock.scroll.current;
    const turbulence = turbulenceAt(t);

    if (u.uTime) u.uTime.value = clock.time.current;
    if (u.uProgress) u.uProgress.value = t;
    if (u.uTurbulence) u.uTurbulence.value = turbulence * 1.15;
    if (u.uLength) u.uLength.value = 0.35 + turbulence * 0.75;
    // Present only where the field is actually flowing.
    if (u.uOpacity) u.uOpacity.value = turbulence * 0.14;
  });

  return (
    <lineSegments geometry={geometry} frustumCulled={false} renderOrder={-1}>
      <shaderMaterial
        ref={material}
        vertexShader={FILAMENT_VERTEX}
        fragmentShader={FILAMENT_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthTest={false}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </lineSegments>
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

function Field({ progress, animate }: SceneProps) {
  const clock = useFieldClock(progress, animate);

  // Order matters: `Motes` ticks the clock, and the other two read it, so it
  // is mounted first and both of them are a frame behind at most.
  return (
    <>
      <Motes clock={clock} />
      <Gradient clock={clock} />
      <Filaments clock={clock} />
    </>
  );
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
      <Field progress={progress} animate={animate} />
    </Canvas>
  );
}
