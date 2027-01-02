"use client";

import * as React from "react";
import * as THREE from "three";
import {
  Canvas,
  events as createPointerEvents,
  useFrame,
  type ThreeEvent,
} from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";

import {
  DebrisBurst,
  type DebrisConfig,
} from "@/components/effects/debris-burst";
import { FireBurst, type FireConfig } from "@/components/effects/fire-burst";
import { ImpactBus } from "@/components/effects/impact-bus";
import {
  ImpactEffects,
  type ImpactConfig,
} from "@/components/effects/impact-effects";
import { ParticlePool } from "@/components/effects/particle-pool";

import {
  connections,
  getLocation,
  locations,
  type GlobeLocation,
} from "@/lib/data/locations";
import { GLOBE_RADIUS, buildArc, latLngToVector3 } from "./geo";
import { LandFx } from "./land-fx";
import { LAND_POINTS } from "./land-points";

/* Palette mirrors the site tokens. Kept as literals because WebGL materials
   cannot read CSS custom properties. */
const COLOR = {
  /** Ocean: a touch lighter than the page so the sphere reads as a body. */
  ocean: "#242b35",
  /** Land dots: warm off-white, the brightest thing on the sphere. */
  land: "#eef1f5",
  graticule: "#3a4049",
  accent: "#5cc8f0",
  node: "#a9e6fb",
} as const;

const ARC_SEGMENTS = 64;

/*
 * Opening sequence. Once the globe is on screen the home node appears, each arc
 * draws itself outward from it in turn, and the far node lands as its arc
 * arrives. The same sequence replays after the globe reassembles.
 */
const ARC_DRAW = 1.15;
const ARC_FIRST = 0.35;
const ARC_STAGGER = 0.4;
const NODE_POP = 0.55;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
/** Overshoots slightly, so a node lands with a small bounce. */
const easeOutBack = (t: number) =>
  1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;

/** Clock time at which the current opening sequence started. */
type Reveal = React.RefObject<number>;

/*
 * The canvas is drawn larger than the globe's layout box (see the bleed wrapper
 * at the bottom of this file) so sparks and scattered dots have room to fade
 * out instead of being cut off in a square. The field of view is widened by the
 * same factor, which keeps the globe exactly the size it was: perspective
 * depends on camera distance, and that has not changed.
 */
const BLEED = 1.5;
const BASE_FOV = 38;
const HALF_FOV_TAN = Math.tan((BASE_FOV / 2) * (Math.PI / 180));
const CAMERA_FOV = (2 * Math.atan(HALF_FOV_TAN * BLEED) * 180) / Math.PI;

/**
 * Pointer events are taken from the globe's own square, not from the oversized
 * canvas, so the bleed never blocks clicks on the page around it. The pointer
 * is therefore mapped against the canvas rectangle by hand.
 */
function eventManager(store: Parameters<typeof createPointerEvents>[0]) {
  return {
    ...createPointerEvents(store),
    compute(
      event: { clientX: number; clientY: number },
      state: ReturnType<typeof store.getState>,
    ) {
      const rect = state.gl.domElement.getBoundingClientRect();
      state.pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      state.raycaster.setFromCamera(state.pointer, state.camera);
    },
  };
}

/** Impacts the globe absorbs before it breaks apart. */
const HITS_TO_DESTROY = 5;
/** Seconds the globe stays broken before reassembling itself. */
const REBUILD_DELAY = 3.2;

const IMPACT_CONFIG: ImpactConfig = {
  color: COLOR.node,
  size: 0.03 / BLEED,
  hit: { count: 90, speed: 1.5, spread: 0.55 },
  big: { count: 420, speed: 2.5, spread: 0.85 },
  flash: { decay: 0.26, intensity: 6, distance: 5 },
};

/*
 * Fire for the globe break-up.
 *
 * Deliberately smaller and shorter-lived than the lab's: the hero runs a
 * monochrome-plus-cyan palette, so warm colour here is a guest. It reads as
 * heat on the break-up frame and is gone before it can register as a second
 * accent.
 */
const FIRE_CONFIG: FireConfig = {
  capacity: 600,
  countAtImpact: 170,
  countAround: 260,
  seedCount: 16,
  radius: GLOBE_RADIUS * 0.85,
  speed: 1.1,
  size: 0.085 / BLEED,
  life: { min: 0.7, max: 1.5 },
  buoyancy: -0.4,
};

const DEBRIS_CONFIG: DebrisConfig = {
  count: 14,
  lifetime: 2.4,
  innerRadius: GLOBE_RADIUS * 0.55,
  scale: { min: 0.035, max: 0.085 },
  speed: { min: 0.8, max: 2.1 },
  color: "#20262e",
  emissive: COLOR.accent,
  emissiveIntensity: 0.09,
};

type SceneProps = {
  animate: boolean;
  onHover: (location: GlobeLocation | null) => void;
  activeId: string | null;
};

/**
 * Rotation pauses while the pointer is over the canvas. A node moving away
 * from the cursor as you reach for it is the fastest way to make an
 * interactive globe feel broken.
 */
const PausedContext = React.createContext<React.RefObject<boolean> | null>(
  null,
);

/**
 * Continents, drawn as a dot matrix.
 *
 * Positions are precomputed at build time (see scripts/generate-land-points.mjs)
 * and shipped as quantised integers, so the browser only converts degrees to
 * vectors once. No texture is fetched and no political borders are drawn: the
 * landmass silhouette alone carries the recognition.
 *
 * The material comes from LandFx, which moves the dots in the vertex shader:
 * they ripple under an impact, scatter when the globe breaks, and spiral home.
 */
function LandPoints({ fx }: { fx: LandFx }) {
  const geometry = React.useMemo(() => {
    const count = LAND_POINTS.length / 2;
    const positions = new Float32Array(count * 3);
    const radius = GLOBE_RADIUS * 1.003;

    for (let i = 0; i < count; i += 1) {
      const longitude = LAND_POINTS[i * 2]! / 100;
      const latitude = LAND_POINTS[i * 2 + 1]! / 100;

      const phi = (90 - latitude) * (Math.PI / 180);
      const theta = (longitude + 180) * (Math.PI / 180);
      const sinPhi = Math.sin(phi);

      positions[i * 3] = -radius * sinPhi * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi);
      positions[i * 3 + 2] = radius * sinPhi * Math.sin(theta);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  React.useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    // Never culled: the dots travel well outside the geometry's resting bounds
    // while the globe is broken.
    <points geometry={geometry} material={fx.material} frustumCulled={false} />
  );
}

/**
 * Rim light. A slightly larger sphere rendered from the inside with additive
 * blending, so the accent only accumulates where the surface turns away from
 * the camera. That gives the soft edge glow without a custom shader.
 */
function Atmosphere() {
  return (
    <mesh>
      <sphereGeometry args={[GLOBE_RADIUS * 1.055, 64, 64]} />
      <meshBasicMaterial
        color={COLOR.accent}
        side={THREE.BackSide}
        transparent
        opacity={0.14}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * The ocean sphere. Still writes depth, so points and arcs on the far side stay
 * hidden, but it is now lit rather than flat: a single directional light gives
 * the terminator that makes the shape read as a globe instead of a disc.
 */
function Ocean({
  onImpact,
  onPoint,
}: {
  onImpact: (event: ThreeEvent<MouseEvent>) => void;
  onPoint: (point: THREE.Vector3 | null) => void;
}) {
  return (
    // Also the impact target: the solid ocean sphere is the only thing worth
    // raycasting against, since dot clouds and thin rings are awkward to hit.
    <mesh
      onClick={onImpact}
      onPointerMove={(event) => onPoint(event.point)}
      onPointerOut={() => onPoint(null)}
    >
      <sphereGeometry args={[GLOBE_RADIUS * 0.997, 64, 64]} />
      <meshStandardMaterial
        color={COLOR.ocean}
        roughness={0.92}
        metalness={0.05}
      />
    </mesh>
  );
}

/** Faint latitude rings. Structure without cartography. */
function Graticule() {
  const rings = React.useMemo(
    () =>
      [-60, -30, 0, 30, 60].map((latitude) => {
        const phi = (90 - latitude) * (Math.PI / 180);
        return {
          latitude,
          radius: Math.sin(phi) * GLOBE_RADIUS * 1.003,
          y: Math.cos(phi) * GLOBE_RADIUS * 1.003,
        };
      }),
    [],
  );

  return (
    <>
      {rings.map((ring) => (
        <mesh
          key={ring.latitude}
          position={[0, ring.y, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[ring.radius - 0.0016, ring.radius, 128]} />
          <meshBasicMaterial
            color={COLOR.graticule}
            side={THREE.DoubleSide}
            transparent
            opacity={0.3}
          />
        </mesh>
      ))}
    </>
  );
}

function LocationNode({
  location,
  active,
  animate,
  onHover,
  reveal,
  delay,
}: {
  location: GlobeLocation;
  active: boolean;
  animate: boolean;
  onHover: (location: GlobeLocation | null) => void;
  reveal: Reveal;
  delay: number;
}) {
  const groupRef = React.useRef<THREE.Group>(null);
  const haloRef = React.useRef<THREE.Mesh>(null);

  const position = React.useMemo(
    () =>
      latLngToVector3(
        location.coordinates[0],
        location.coordinates[1],
        GLOBE_RADIUS * 1.01,
      ),
    [location.coordinates],
  );

  useFrame(({ clock }) => {
    if (groupRef.current) {
      const t = animate
        ? clamp01((clock.elapsedTime - reveal.current - delay) / NODE_POP)
        : 1;
      // Never exactly zero: a zero scale cannot be inverted for hit testing.
      groupRef.current.scale.setScalar(Math.max(0.0001, easeOutBack(t)));
    }

    const halo = haloRef.current;
    if (!halo) return;

    if (!animate) {
      halo.scale.setScalar(active ? 1.6 : 1.2);
      return;
    }

    // Home base breathes slightly faster to read as the origin.
    const speed = location.home ? 1.6 : 1.1;
    const pulse = 1.25 + Math.sin(clock.elapsedTime * speed) * 0.22;
    halo.scale.setScalar(active ? pulse * 1.35 : pulse);
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={(event) => {
        event.stopPropagation();
        onHover(location);
      }}
      onPointerOut={() => onHover(null)}
    >
      {/* Generous invisible hit area: the visible dot is far too small to hit. */}
      <mesh visible={false}>
        <sphereGeometry args={[0.11, 8, 8]} />
      </mesh>

      <mesh ref={haloRef}>
        <sphereGeometry args={[location.home ? 0.026 : 0.021, 16, 16]} />
        <meshBasicMaterial
          color={COLOR.accent}
          transparent
          opacity={active ? 0.4 : 0.22}
          depthWrite={false}
        />
      </mesh>

      <mesh>
        <sphereGeometry args={[location.home ? 0.013 : 0.0105, 16, 16]} />
        <meshBasicMaterial color={active ? "#ffffff" : COLOR.node} />
      </mesh>
    </group>
  );
}

/** A single dot travelling the arc, used to imply direction of work. */
function Pulse({
  curve,
  offset,
}: {
  curve: THREE.CatmullRomCurve3;
  offset: number;
}) {
  const ref = React.useRef<THREE.Mesh>(null);
  const target = React.useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = (clock.elapsedTime * 0.12 + offset) % 1;
    curve.getPointAt(t, target);
    ref.current.position.copy(target);
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.0085, 8, 8]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.9} />
    </mesh>
  );
}

function Arc({
  from,
  to,
  style,
  animate,
  dimmed,
  reveal,
  delay,
}: {
  from: [number, number];
  to: [number, number];
  style: "solid" | "dashed" | "mixed";
  animate: boolean;
  dimmed: boolean;
  reveal: Reveal;
  delay: number;
}) {
  const lines = React.useRef<THREE.Group>(null);
  const pulses = React.useRef<THREE.Group>(null);

  const points = React.useMemo(() => {
    const start = latLngToVector3(from[0], from[1]);
    const end = latLngToVector3(to[0], to[1]);
    return buildArc(start, end, ARC_SEGMENTS);
  }, [from, to]);

  const curve = React.useMemo(
    () => new THREE.CatmullRomCurve3(points),
    [points],
  );

  const opacity = dimmed ? 0.28 : 0.75;

  useFrame(({ clock }) => {
    const t = animate
      ? clamp01((clock.elapsedTime - reveal.current - delay) / ARC_DRAW)
      : 1;

    // Each line is instanced per segment, so drawing the first N instances
    // draws the arc up to that point without rebuilding any geometry.
    const count = Math.round(easeInOutCubic(t) * ARC_SEGMENTS);
    for (const child of lines.current?.children ?? []) {
      const geometry = (child as THREE.Mesh).geometry as
        THREE.InstancedBufferGeometry | undefined;
      if (geometry) geometry.instanceCount = count;
    }

    if (pulses.current) pulses.current.visible = t >= 1;
  });

  return (
    <group>
      <group ref={lines}>
        {/* `mixed` draws both: a solid arc for the on-site half of the role and a
          dashed overlay for the remote half. */}
        {(style === "solid" || style === "mixed") && (
          <Line
            points={points}
            color={COLOR.accent}
            lineWidth={1.1}
            transparent
            opacity={style === "mixed" ? opacity * 0.55 : opacity}
          />
        )}

        {(style === "dashed" || style === "mixed") && (
          <Line
            points={points}
            color={COLOR.accent}
            lineWidth={1.4}
            dashed
            dashSize={0.035}
            gapSize={0.03}
            transparent
            opacity={opacity}
          />
        )}
      </group>

      {animate ? (
        <group ref={pulses} visible={false}>
          <Pulse curve={curve} offset={0} />
          <Pulse curve={curve} offset={0.5} />
        </group>
      ) : null}
    </group>
  );
}

/**
 * A thin ring of dust circling the globe on a tilted orbit. It passes behind
 * the sphere and back in front, which gives the scene depth, and it keeps the
 * hero moving even when the pointer is holding the globe still.
 */
function DustRing({ animate }: { animate: boolean }) {
  const ref = React.useRef<THREE.Points>(null);

  const geometry = React.useMemo(() => {
    const count = 260;
    const positions = new Float32Array(count * 3);

    // A fixed pseudo-random sequence, so the ring is the same on every visit.
    let seed = 7;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };

    for (let i = 0; i < count; i += 1) {
      const angle = random() * Math.PI * 2;
      const radius = GLOBE_RADIUS * (1.17 + random() * 0.15);
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = (random() - 0.5) * 0.035;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  React.useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    if (animate && ref.current) ref.current.rotation.y += delta * 0.09;
  });

  return (
    <group rotation={[0.42, 0, -0.38]}>
      <points ref={ref} geometry={geometry}>
        <pointsMaterial
          color={COLOR.node}
          size={0.011}
          sizeAttenuation
          transparent
          opacity={0.55}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

function Globe({
  animate,
  onHover,
  activeId,
  hits,
  destroyed,
  onImpact,
}: SceneProps & {
  hits: number;
  destroyed: boolean;
  onImpact: (event: ThreeEvent<MouseEvent>) => void;
}) {
  const group = React.useRef<THREE.Group>(null);
  const core = React.useRef<THREE.Group>(null);
  const details = React.useRef<THREE.Group>(null);
  const paused = React.useContext(PausedContext);
  const shake = React.useRef(0);
  const reveal = React.useRef(Number.POSITIVE_INFINITY);
  const detailsShown = React.useRef(false);

  const fx = React.useMemo(
    () =>
      new LandFx({
        color: COLOR.land,
        glow: COLOR.node,
        hover: COLOR.accent,
        size: 0.0104,
        opacity: 1,
      }),
    [],
  );

  React.useEffect(() => () => fx.dispose(), [fx]);

  React.useEffect(() => {
    if (hits > 0) shake.current = 1;
  }, [hits]);

  React.useEffect(() => {
    fx.setBroken(destroyed);
  }, [destroyed, fx]);

  useFrame((state, delta) => {
    const node = group.current;
    if (!node) return;

    if (animate && !paused?.current) node.rotation.y += delta * 0.055;

    // Half the canvas height in device pixels, as three sizes its own points,
    // divided by the bleed so the dots stay the size they were.
    const amount = fx.update(
      state.clock.elapsedTime,
      (state.size.height * 0.5 * state.viewport.dpr) / BLEED,
      animate,
    );

    /*
     * While the dots are away the solid parts step aside. The ocean shrinks to
     * nothing rather than fading, so it keeps writing depth and still hides
     * far-side dots for as long as any of it is left; arcs, nodes and rings
     * return only once the dots have landed.
     */
    if (core.current) {
      const shrink = Math.min(1, amount * 1.6);
      core.current.scale.setScalar(Math.max(0.0001, 1 - shrink * shrink));
      core.current.visible = amount < 0.62;
    }
    if (details.current) {
      const shown = amount < 0.02;

      // Start the opening sequence whenever the details come into view: after
      // the hero has settled on first load, and again after a reassembly.
      if (shown && !detailsShown.current) {
        const first = reveal.current === Number.POSITIVE_INFINITY;
        reveal.current = state.clock.elapsedTime + (first ? 0.25 : 0.1);
      }

      detailsShown.current = shown;
      details.current.visible = shown;
    }

    // Impact recoil, decaying back to rest. Kept small: this is a hero
    // element, not a toy, and a big shake would read as broken layout.
    if (shake.current > 0) {
      shake.current = Math.max(0, shake.current - delta * 4);
      const k = shake.current * 0.028;
      const t = state.clock.elapsedTime * 46;
      node.position.set(Math.sin(t) * k, Math.cos(t * 1.3) * k, 0);
      node.scale.setScalar(1 - shake.current * 0.028);
    } else if (node.position.lengthSq() > 0) {
      node.position.set(0, 0, 0);
      node.scale.setScalar(1);
    }
  });

  const handleImpact = (event: ThreeEvent<MouseEvent>) => {
    // No strikes while the globe is apart or still reassembling.
    if (!group.current || fx.amount > 0.05) {
      event.stopPropagation();
      return;
    }

    // The ripple is computed in the globe's own space, so it stays pinned to
    // the surface as the globe turns.
    fx.hit(group.current.worldToLocal(event.point.clone()).normalize());
    onImpact(event);
  };

  const handlePoint = (point: THREE.Vector3 | null) => {
    if (!group.current || !point) {
      fx.hover(null);
      return;
    }

    fx.hover(group.current.worldToLocal(point.clone()).normalize());
  };

  return (
    <group ref={group} rotation={[0.32, -1.15, 0.12]}>
      <group ref={core}>
        <Ocean onImpact={handleImpact} onPoint={handlePoint} />
      </group>

      <LandPoints fx={fx} />

      <group ref={details}>
        <Graticule />
        <Atmosphere />

        {connections.map((connection, index) => (
          <Arc
            key={connection.id}
            reveal={reveal}
            delay={ARC_FIRST + index * ARC_STAGGER}
            from={getLocation(connection.from).coordinates}
            to={getLocation(connection.to).coordinates}
            style={connection.style}
            animate={animate}
            dimmed={
              activeId !== null &&
              activeId !== connection.from &&
              activeId !== connection.to
            }
          />
        ))}

        {locations.map((location) => {
          // The home node opens the sequence; every other node waits for the
          // arc that ends on it.
          const arc = connections.findIndex(
            (connection) => connection.to === location.id,
          );
          const delay =
            arc < 0 ? 0 : ARC_FIRST + arc * ARC_STAGGER + ARC_DRAW - 0.2;

          return (
            <LocationNode
              key={location.id}
              reveal={reveal}
              delay={delay}
              location={location}
              active={activeId === location.id}
              animate={animate}
              onHover={onHover}
            />
          );
        })}
      </group>
    </group>
  );
}

export default function GlobeScene({ animate, onHover, activeId }: SceneProps) {
  const paused = React.useRef(false);
  const hitArea = React.useRef<HTMLDivElement>(null!);

  const bus = React.useMemo(() => new ImpactBus(), []);
  const particles = React.useMemo(
    () =>
      new ParticlePool({
        capacity: 900,
        life: { min: 0.4, max: 1 },
        gravity: 0.35,
      }),
    [],
  );

  const [hits, setHits] = React.useState(0);
  const [cycle, setCycle] = React.useState(0);

  const destroyed = hits >= HITS_TO_DESTROY;

  /*
   * Auto-rebuild. The globe is the hero's centrepiece, so it cannot stay
   * broken: after the dots have drifted for a beat they spiral back and the
   * globe reassembles itself, with no control for the visitor to find or miss.
   */
  React.useEffect(() => {
    if (!destroyed) return;

    const timer = window.setTimeout(
      () => {
        setHits(0);
        setCycle((value) => value + 1);
        bus.requestReset();
      },
      animate ? REBUILD_DELAY * 1000 : 600,
    );

    return () => window.clearTimeout(timer);
  }, [animate, bus, destroyed]);

  const handleImpact = React.useCallback(
    (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation();
      if (destroyed) return;

      const point = event.point.clone();

      bus.push({
        point,
        normal: point.clone().normalize(),
        big: hits + 1 >= HITS_TO_DESTROY,
      });

      setHits((value) => Math.min(HITS_TO_DESTROY, value + 1));
    },
    [bus, destroyed, hits],
  );

  return (
    /*
      The globe's layout square. It is the event source: hover, drag and click
      are read here, and OrbitControls attaches here too. `globe-hit` hands
      vertical page scroll back to the browser, because OrbitControls writes
      `touch-action: none` onto whatever it attaches to, and on a phone a swipe
      starting on the globe would otherwise stop the page scrolling.
    */
    <div
      ref={hitArea}
      className="globe-hit absolute inset-0"
      onPointerEnter={() => {
        paused.current = true;
      }}
      onPointerLeave={() => {
        paused.current = false;
        onHover(null);
      }}
    >
      {/* The oversized, edge-faded canvas. It takes no pointer events itself. */}
      <div className="globe-bleed pointer-events-none absolute -inset-1/4">
        <Canvas
          eventSource={hitArea}
          events={eventManager}
          /*
            Distance 3.2, not closer: any nearer and the sphere crops its own
            rim. Radius stays 1, so every coordinate, arc and node in
            `locations.ts` keeps working untouched.
          */
          camera={{ position: [0, 0, 3.2], fov: CAMERA_FOV }}
          // Cap DPR: past 2x the extra pixels cost far more than they show.
          dpr={[1, 2]}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          }}
          style={{ background: "transparent" }}
        >
          <ambientLight intensity={0.85} />
          <PausedContext.Provider value={paused}>
            <Globe
              animate={animate}
              onHover={onHover}
              activeId={activeId}
              hits={hits}
              destroyed={destroyed}
              onImpact={handleImpact}
            />
          </PausedContext.Provider>

          <DustRing animate={animate} />

          <DebrisBurst
            active={destroyed}
            resetKey={cycle}
            animate={animate}
            config={DEBRIS_CONFIG}
          />
          <FireBurst
            bus={bus}
            animate={animate}
            config={FIRE_CONFIG}
            resetKey={cycle}
          />
          <ImpactEffects
            bus={bus}
            particles={particles}
            animate={animate}
            config={IMPACT_CONFIG}
          />

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            rotateSpeed={0.4}
            enableDamping
            dampingFactor={0.08}
          />
        </Canvas>
      </div>
    </div>
  );
}
