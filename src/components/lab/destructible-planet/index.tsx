"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useCapability } from "@/components/effects/use-capability";

import { HITS_TO_DESTROY } from "./constants";

/** Lazily loaded: Three.js stays off the critical path for this route. */
const DestructiblePlanetScene = dynamic(() => import("./scene"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center">
      <p className="label">Loading scene</p>
    </div>
  ),
});

type Tier = "pending" | "on" | "off";

function detectTier(): Tier {
  if (typeof window === "undefined") return "pending";

  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    return gl ? "on" : "off";
  } catch {
    return "off";
  }
}

export function DestructiblePlanet() {
  const tier = useCapability<Tier>(detectTier, "pending");
  const [hits, setHits] = React.useState(0);
  const [strikeNonce, setStrikeNonce] = React.useState(0);
  const [resetNonce, setResetNonce] = React.useState(0);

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


  const destroyed = hits >= HITS_TO_DESTROY;
  const remaining = Math.max(0, HITS_TO_DESTROY - hits);

  const handleHit = React.useCallback(() => {
    setHits((value) => Math.min(HITS_TO_DESTROY, value + 1));
  }, []);

  const reset = React.useCallback(() => {
    setHits(0);
    setResetNonce((value) => value + 1);
  }, []);

  return (
    <div>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-line-soft bg-sunken/60 sm:aspect-[16/9]">
        {tier === "on" ? (
          <DestructiblePlanetScene
            hits={hits}
            destroyed={destroyed}
            animate={!reducedMotion}
            onHit={handleHit}
            strikeNonce={strikeNonce}
            resetNonce={resetNonce}
          />
        ) : tier === "off" ? (
          <div className="grid h-full place-items-center px-6 text-center">
            <p className="max-w-sm text-pretty text-sm leading-relaxed text-ink-muted">
              This demo needs WebGL, which this browser does not appear to
              support. Everything else on the site works without it.
            </p>
          </div>
        ) : null}

        {/* Overlay HUD. Sits above the canvas but never intercepts pointers
            except on its own controls. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-4">
          <p className="label">
            {destroyed ? "Planet destroyed" : `Integrity ${remaining}/${HITS_TO_DESTROY}`}
          </p>
          <div
            aria-hidden
            className="flex gap-1.5 pt-0.5"
          >
            {Array.from({ length: HITS_TO_DESTROY }, (_, index) => (
              <span
                key={index}
                className={`h-1 w-5 rounded-full transition-colors duration-300 ${
                  index < remaining ? "bg-accent/70" : "bg-line"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Controls live outside the canvas so the demo is fully operable by
          keyboard; clicking the planet is an enhancement, not the only route. */}
      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setStrikeNonce((value) => value + 1)}
          disabled={destroyed || tier !== "on"}
          className="rounded-lg border border-accent/40 bg-accent/10 px-4 py-2 text-sm text-accent transition-colors hover:border-accent/70 hover:bg-accent/15 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Strike the planet
        </button>

        <button
          type="button"
          onClick={reset}
          disabled={hits === 0 || tier !== "on"}
          className="rounded-lg border border-line bg-raise px-4 py-2 text-sm text-ink transition-colors hover:border-ink-faint disabled:cursor-not-allowed disabled:opacity-40"
        >
          Reset
        </button>

        <p aria-live="polite" className="label ml-auto">
          {destroyed
            ? "Destroyed. Reset to rebuild."
            : `${remaining} ${remaining === 1 ? "hit" : "hits"} remaining`}
        </p>
      </div>

      {reducedMotion ? (
        <p className="label mt-4">
          Reduced motion is on: impacts resolve without animation.
        </p>
      ) : null}
    </div>
  );
}
