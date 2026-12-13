import * as THREE from "three";

/** Impacts that can ripple at once. Older ones are overwritten. */
const MAX_HITS = 4;

/** Seconds for the dots to fly apart, and to spiral back. */
const BREAK_DURATION = 1.2;
const RETURN_DURATION = 1.8;

const VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uScale;
  uniform float uSize;
  uniform float uBreak;
  uniform vec3 uHitDir[${MAX_HITS}];
  uniform float uHitTime[${MAX_HITS}];

  varying float vGlow;
  varying float vFade;

  float hash(vec3 p) {
    return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
  }

  void main() {
    vec3 normal = normalize(position);

    // Stable per-dot randomness, derived from the dot's own position so no
    // extra attribute has to be shipped.
    float seed = hash(position * 17.0);
    float seed2 = hash(position * 31.0 + 3.1);
    vec3 scatter = normalize(
      vec3(hash(position * 5.3), seed2, hash(position * 9.7 + 1.7)) - 0.5 + 1e-4
    );

    // Impacts: dots at the strike are thrown up and settle, and a ring of
    // lifted, brightened dots travels outward across the surface.
    float lift = 0.0;
    float glow = 0.0;

    for (int i = 0; i < ${MAX_HITS}; i++) {
      float age = uTime - uHitTime[i];
      if (age < 0.0 || age > 4.0) continue;

      float angle = acos(clamp(dot(normal, uHitDir[i]), -1.0, 1.0));

      float ring = exp(-pow((angle - age * 1.5) / 0.085, 2.0)) * exp(-age * 1.1);
      float blast =
        smoothstep(0.42, 0.0, angle) *
        (1.0 - exp(-age * 18.0)) * exp(-age * 2.2) *
        (0.5 + seed);

      lift += ring * 0.05 + blast * 0.28;
      glow += ring + blast;
    }

    // Break-up: every dot leaves along its own direction, drifts, and the whole
    // cloud twists about the axis so the return reads as a spiral.
    vec3 direction = normalize(normal + scatter * 0.7);
    vec3 p =
      position +
      normal * lift +
      direction * uBreak * (0.12 + 0.8 * seed) +
      scatter * uBreak * 0.05 * sin(uTime * 0.9 + seed * 6.2832);

    float twist = uBreak * (0.7 + 1.8 * seed2);
    float c = cos(twist);
    float s = sin(twist);
    p = vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float size = uSize * (1.0 + min(glow, 1.5) * 1.6 + uBreak * 1.3);
    gl_PointSize = min(size * uScale / -mvPosition.z, 14.0);

    vGlow = clamp(glow, 0.0, 1.0);

    // Fade in a circle well before the edge of the canvas, so escaping dots
    // dissolve into a round cloud. The globe's own rim sits at about 0.64.
    vFade = 1.0 - smoothstep(0.7, 0.97, length(gl_Position.xy / gl_Position.w));
  }
`;

const FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uGlowColor;
  uniform float uOpacity;

  varying float vGlow;
  varying float vFade;

  void main() {
    vec3 color = mix(uColor, uGlowColor, vGlow);
    gl_FragColor = vec4(color, uOpacity * vFade);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

/**
 * Drives the land dots' reaction to impacts and to the globe breaking apart.
 *
 * All motion happens in the vertex shader from a handful of uniforms, so twelve
 * thousand dots move without a single per-frame buffer upload. This object owns
 * those uniforms and the small amount of timing state behind them; the scene
 * calls `update` once a frame.
 */
export class LandFx {
  readonly material: THREE.ShaderMaterial;

  /** 0 when the globe is whole, 1 when the dots are fully scattered. */
  amount = 0;

  private now = 0;
  private nextHit = 0;
  private target = 0;
  private from = 0;
  private start = 0;
  private pending: number | null = null;

  constructor(options: {
    color: string;
    glow: string;
    size: number;
    opacity: number;
  }) {
    this.material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uScale: { value: 1 },
        uSize: { value: options.size },
        uBreak: { value: 0 },
        uOpacity: { value: options.opacity },
        uColor: { value: new THREE.Color(options.color) },
        uGlowColor: { value: new THREE.Color(options.glow) },
        uHitDir: {
          value: Array.from(
            { length: MAX_HITS },
            () => new THREE.Vector3(0, 1, 0),
          ),
        },
        uHitTime: { value: Array.from({ length: MAX_HITS }, () => -1000) },
      },
    });
  }

  /** Register a strike. `direction` is a unit vector in the globe's own space. */
  hit(direction: THREE.Vector3) {
    const uniforms = this.material.uniforms;
    const slot = this.nextHit;

    (uniforms.uHitDir!.value as THREE.Vector3[])[slot]!.copy(direction);
    (uniforms.uHitTime!.value as number[])[slot] = this.now;

    this.nextHit = (slot + 1) % MAX_HITS;
  }

  /** Ask for the dots to scatter (true) or to come home (false). */
  setBroken(broken: boolean) {
    this.pending = broken ? 1 : 0;
  }

  /**
   * Advance one frame. `scale` converts world size to pixels for point sizing;
   * `animate` false snaps straight to the end state for reduced motion.
   */
  update(now: number, scale: number, animate: boolean) {
    this.now = now;

    if (this.pending !== null && this.pending !== this.target) {
      this.target = this.pending;
      this.from = this.amount;
      this.start = now;
    }
    this.pending = null;

    if (!animate) {
      this.amount = this.target;
    } else if (this.amount !== this.target) {
      const breaking = this.target === 1;
      const duration = breaking ? BREAK_DURATION : RETURN_DURATION;
      const t = Math.min(1, (now - this.start) / duration);
      const eased = breaking ? easeOutCubic(t) : easeInOutCubic(t);
      this.amount = this.from + (this.target - this.from) * eased;
    }

    const uniforms = this.material.uniforms;
    uniforms.uTime!.value = now;
    uniforms.uScale!.value = scale;
    uniforms.uBreak!.value = this.amount;

    return this.amount;
  }

  dispose() {
    this.material.dispose();
  }
}
