/** Tuning for the destructible planet scene. All caps are hard caps. */
export const PLANET_RADIUS = 1.15;

/** Hits the planet absorbs before it breaks apart. */
export const HITS_TO_DESTROY = 5;

/**
 * Particle pool size. Allocated once at mount and reused through a ring
 * buffer, so a burst never allocates and the cost is bounded no matter how
 * fast someone clicks.
 */
export const MAX_PARTICLES = 1200;

/** Particles emitted per impact, and for the final break-up. */
export const PARTICLES_PER_HIT = 110;
export const PARTICLES_ON_DESTROY = 520;

/** Chunky fragments thrown out when the planet breaks. */
export const DEBRIS_COUNT = 14;
export const DEBRIS_LIFETIME = 2.6;

/** Seconds a particle lives. Everything self-clears well inside 3s. */
export const PARTICLE_LIFE = { min: 0.45, max: 1.15 } as const;

/** Flash light decay, in seconds. */
export const FLASH_DECAY = 0.28;

export const COLOR = {
  planet: "#1b1f26",
  planetRim: "#5cc8f0",
  spark: "#8fe3ff",
  ember: "#5cc8f0",
  debris: "#242a33",
} as const;
