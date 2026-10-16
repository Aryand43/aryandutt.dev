"use client";

import * as React from "react";
import dynamic from "next/dynamic";

import { useCapability } from "@/components/effects/use-capability";
import { GlobeFallback } from "./globe-fallback";
import { locations, plottedRoleCount, type GlobeLocation } from "@/lib/data/locations";

/**
 * The WebGL scene is code-split and never server rendered, so Three.js stays
 * out of the initial bundle entirely and the hero text paints first.
 */
const GlobeScene = dynamic(() => import("./globe-scene"), {
  ssr: false,
  loading: () => <GlobeFallback />,
});

type Capability = "pending" | "full" | "static";

/**
 * Cached because the probe can run several times per session (on resize and on
 * visibility change) and each call would otherwise spin up another WebGL
 * context. Mobile GPUs allow only a handful of live contexts, and the scene
 * itself needs one of them; the answer cannot change within a document anyway.
 */
let webglSupported: boolean | null = null;

function supportsWebGL(): boolean {
  if (webglSupported !== null) return webglSupported;

  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");

    if (gl) {
      // Hand the probe's context straight back rather than waiting for GC.
      (
        gl.getExtension("WEBGL_lose_context") as WEBGL_lose_context | null
      )?.loseContext();
    }

    webglSupported = Boolean(gl);
  } catch {
    webglSupported = false;
  }

  return webglSupported;
}

/**
 * The only question asked is whether WebGL exists.
 *
 * Viewport width and core count used to gate this too, which meant every phone
 * — including current hardware that renders the scene comfortably — got the
 * flat SVG. Screen size is not a proxy for GPU capability, and the globe is the
 * hero: dropping it on the devices most visitors arrive on gave the worst
 * result to the largest audience. The static projection now serves its actual
 * purpose, which is WebGL being unavailable or blocked.
 */
function detectCapability(): Capability {
  if (typeof window === "undefined") return "pending";
  return supportsWebGL() ? "full" : "static";
}

export function Globe() {
  const capability = useCapability<Capability>(detectCapability, "pending");
  const [active, setActive] = React.useState<GlobeLocation | null>(null);

  const reducedMotion = React.useSyncExternalStore(
    (notify) => {
      if (typeof window === "undefined") return () => {};
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", notify);
      return () => query.removeEventListener("change", notify);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );


  return (
    <div className="relative aspect-square w-full">
      <div className="absolute inset-0">
        {capability === "full" ? (
          <GlobeScene
            animate={!reducedMotion}
            onHover={setActive}
            activeId={active?.id ?? null}
          />
        ) : (
          <GlobeFallback />
        )}
      </div>

      {/* Tooltip lives in the DOM, not the canvas, so it inherits site type. */}
      {active ? (
        <div className="pointer-events-none absolute bottom-0 left-0 max-w-[15rem] rounded-lg border border-line bg-raise/95 p-3 backdrop-blur-sm">
          <p className="text-sm font-medium">{active.name}</p>
          <p className="label mt-0.5">{active.region}</p>
          <ul className="mt-2 space-y-1">
            {active.roles.map((role) => (
              <li
                key={`${role.org}-${role.mode}`}
                className="flex gap-2 text-xs text-ink-muted"
              >
                <span className="truncate">{role.org}</span>
                <span className="ml-auto shrink-0 text-ink-faint">
                  {role.mode}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/*
        The same information in text. Hover is an enhancement here, never the
        only route to the content, and this is what a screen reader announces.
      */}
      <div className="sr-only">
        <h3>Work locations</h3>
        <p>{plottedRoleCount} roles across three cities.</p>
        <ul>
          {locations.map((location) => (
            <li key={location.id}>
              {location.name}:{" "}
              {location.roles
                .map((role) => `${role.org} (${role.mode})`)
                .join(", ")}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
