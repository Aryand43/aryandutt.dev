/**
 * Shared GLSL for the background field.
 *
 * One 2D value noise, and the curl of a potential built from it. The curl is
 * what makes the motion read as a flow rather than as drift: a divergence-free
 * field has no sources or sinks, so the motes never pile up in one corner or
 * thin out of another.
 *
 * Everything here runs in a vertex shader. The field is decoration, and
 * decoration does not get a per-frame JavaScript loop.
 */
export const FLOW_GLSL = /* glsl */ `
  // Cheap 2D hash. Deterministic, and good enough for motion nobody inspects.
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  // Value noise with a quintic fade, so the first and second derivatives stay
  // continuous and the curl below comes out smooth rather than faceted.
  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  // Two octaves. A third adds detail finer than a mote is wide.
  float potential(vec2 p) {
    return noise2(p) * 0.66 + noise2(p * 2.1 + 7.3) * 0.34;
  }

  // Curl of a scalar potential in 2D: (dpsi/dy, -dpsi/dx), by central
  // difference. Four noise taps, which is the whole cost of the effect.
  vec2 curl2(vec2 p) {
    const float e = 0.12;
    float dx = potential(p + vec2(e, 0.0)) - potential(p - vec2(e, 0.0));
    float dy = potential(p + vec2(0.0, e)) - potential(p - vec2(0.0, e));
    return vec2(dy, -dx) / (2.0 * e);
  }
`;

/**
 * Advection shared by the motes and the filaments, so both read as the same
 * field rather than as two effects that happen to overlap.
 *
 * `uTurbulence` is driven by scroll: near zero at the top and bottom of the
 * page, highest through the middle. The field therefore has three characters
 * over one journey. Calm drift, then flow, then a faster ember rise.
 */
export const ADVECT_GLSL = /* glsl */ `
  vec2 flowAt(vec3 pos) {
    return curl2(pos.xy * 0.19 + vec2(0.0, uTime * 0.035));
  }

  vec3 advect(vec3 seed, float rand) {
    vec3 pos = seed;

    // Rise. Slow while the page is still cool, quicker as the ember takes over.
    float speed = (0.08 + rand * 0.2) * mix(0.5, 1.9, uProgress);
    pos.y =
      mod(pos.y + uTime * speed + uField.y * 0.5, uField.y) - uField.y * 0.5;

    pos.xy += flowAt(pos) * uTurbulence * (0.45 + rand * 0.9);

    return pos;
  }
`;
