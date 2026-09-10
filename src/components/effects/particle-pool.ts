import * as THREE from "three";

/**
 * Fixed-size particle pool.
 *
 * Positions, velocities and lifetimes live in preallocated typed arrays and
 * new particles claim slots through a ring buffer. Nothing is allocated during
 * a burst or inside the frame loop, and an impatient clicker simply overwrites
 * the oldest particles rather than growing the system without bound.
 */
export type PoolOptions = {
  /** Hard cap on live particles. Allocated once, never grown. */
  capacity: number;
  /** Lifetime range in seconds. */
  life: { min: number; max: number };
  /** Downward acceleration per second. */
  gravity?: number;
};

export class ParticlePool {
  readonly capacity: number;
  readonly positions: Float32Array;
  readonly colors: Float32Array;

  private readonly velocities: Float32Array;
  private readonly life: Float32Array;
  private readonly maxLife: Float32Array;
  private readonly options: PoolOptions;
  private cursor = 0;

  /** Deterministic per-instance RNG keeps bursts reproducible in tests. */
  private seed = 0x9e3779b9;

  private random() {
    this.seed = (this.seed + 0x6d2b79f5) | 0;
    let t = Math.imul(this.seed ^ (this.seed >>> 15), 1 | this.seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  constructor(options: PoolOptions) {
    this.options = options;
    this.capacity = options.capacity;

    this.positions = new Float32Array(options.capacity * 3);
    this.colors = new Float32Array(options.capacity * 3);
    this.velocities = new Float32Array(options.capacity * 3);
    this.life = new Float32Array(options.capacity);
    this.maxLife = new Float32Array(options.capacity);

    // Park every slot far off-screen with zero colour so nothing shows until
    // it is explicitly spawned.
    this.positions.fill(9999);
  }

  /**
   * Emit `count` particles from `origin`, biased outward along `normal`.
   * `spread` widens the cone; `speed` scales the initial velocity.
   */
  emit(
    origin: THREE.Vector3,
    normal: THREE.Vector3,
    count: number,
    speed: number,
    spread: number,
  ) {
    const capped = Math.min(count, this.capacity);

    for (let n = 0; n < capped; n += 1) {
      const i = this.cursor;
      this.cursor = (this.cursor + 1) % this.capacity;

      const i3 = i * 3;

      this.positions[i3] = origin.x;
      this.positions[i3 + 1] = origin.y;
      this.positions[i3 + 2] = origin.z;

      // Random direction, blended toward the surface normal by `spread`.
      const theta = this.random() * Math.PI * 2;
      const z = this.random() * 2 - 1;
      const r = Math.sqrt(Math.max(0, 1 - z * z));

      const dx = Math.cos(theta) * r;
      const dy = Math.sin(theta) * r;

      const mix = spread;
      const vx = normal.x * (1 - mix) + dx * mix;
      const vy = normal.y * (1 - mix) + dy * mix;
      const vz = normal.z * (1 - mix) + z * mix;

      const magnitude = speed * (0.45 + this.random() * 0.85);

      this.velocities[i3] = vx * magnitude;
      this.velocities[i3 + 1] = vy * magnitude;
      this.velocities[i3 + 2] = vz * magnitude;

      const { min, max } = this.options.life;
      const life = min + this.random() * (max - min);

      this.life[i] = life;
      this.maxLife[i] = life;
    }
  }

  /**
   * Advance every live particle. Returns true when anything is still alive,
   * which lets the caller stop asking for frames once the scene settles.
   *
   * `tint` may be a single colour or a ramp sampled across each particle's
   * life, which is what turns a spark into a flame: white-hot at birth,
   * cooling through orange to red before it dies.
   */
  step(delta: number, tint: THREE.Color | THREE.Color[]): boolean {
    let alive = false;
    const ramp = Array.isArray(tint) ? tint : null;
    const flat = ramp ? null : (tint as THREE.Color);

    for (let i = 0; i < this.capacity; i += 1) {
      const remaining = this.life[i] ?? 0;
      if (remaining <= 0) continue;

      const next = remaining - delta;
      const i3 = i * 3;

      if (next <= 0) {
        // Retire: park it and zero the colour. Under additive blending a black
        // particle contributes nothing, so no separate visibility flag is needed.
        this.life[i] = 0;
        this.positions[i3] = 9999;
        this.colors[i3] = 0;
        this.colors[i3 + 1] = 0;
        this.colors[i3 + 2] = 0;
        continue;
      }

      alive = true;
      this.life[i] = next;

      // Slight drag, plus a gentle pull back toward the origin so debris
      // arcs instead of flying dead straight.
      const drag = 1 - Math.min(1, delta * 1.15);

      this.velocities[i3] = (this.velocities[i3] ?? 0) * drag;
      this.velocities[i3 + 1] =
        (this.velocities[i3 + 1] ?? 0) * drag -
        delta * (this.options.gravity ?? 0.55);
      this.velocities[i3 + 2] = (this.velocities[i3 + 2] ?? 0) * drag;

      this.positions[i3] = (this.positions[i3] ?? 0) + (this.velocities[i3] ?? 0) * delta;
      this.positions[i3 + 1] =
        (this.positions[i3 + 1] ?? 0) + (this.velocities[i3 + 1] ?? 0) * delta;
      this.positions[i3 + 2] =
        (this.positions[i3 + 2] ?? 0) + (this.velocities[i3 + 2] ?? 0) * delta;

      // Fade by scaling the colour toward black: the additive blend turns that
      // into a clean dissolve without a per-particle alpha attribute.
      const fade = next / (this.maxLife[i] || 1);
      const eased = fade * fade;

      if (flat) {
        this.colors[i3] = flat.r * eased;
        this.colors[i3 + 1] = flat.g * eased;
        this.colors[i3 + 2] = flat.b * eased;
        continue;
      }

      // Sample the ramp by age, then apply the same fade. Written out rather
      // than using Color.lerp so the loop allocates nothing.
      const stops = ramp as THREE.Color[];
      const age = 1 - fade;
      const scaled = age * (stops.length - 1);
      const index = Math.min(stops.length - 2, Math.floor(scaled));
      const blend = scaled - index;

      const from = stops[index] ?? stops[0]!;
      const to = stops[index + 1] ?? from;

      this.colors[i3] = (from.r + (to.r - from.r) * blend) * eased;
      this.colors[i3 + 1] = (from.g + (to.g - from.g) * blend) * eased;
      this.colors[i3 + 2] = (from.b + (to.b - from.b) * blend) * eased;
    }

    return alive;
  }

  /** Retire everything immediately, used by reset and on unmount. */
  clear() {
    this.life.fill(0);
    this.positions.fill(9999);
    this.colors.fill(0);
  }
}
