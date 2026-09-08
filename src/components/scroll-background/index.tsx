"use client";

import * as React from "react";
import dynamic from "next/dynamic";

/**
 * The WebGL layer is code-split and never server rendered, so nothing here
 * touches the critical path: no markup, no Three.js, no work before paint.
 */
const ScrollBackgroundScene = dynamic(() => import("./scene"), { ssr: false });

/**
 * Scroll position as a 0..1 ref.
 *
 * Deliberately a ref rather than state: the value changes on every scroll
 * frame, and re-rendering React that often would cost far more than the effect
 * is worth. The scene reads it inside `useFrame`.
 */
function useScrollProgress() {
  const progress = React.useRef(0);

  React.useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const max =
        document.documentElement.scrollHeight - window.innerHeight;
      progress.current =
        max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };

    // rAF-throttled: at most one measurement per frame, never per event.
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return progress;
}

type Tier = "pending" | "on" | "off";

/**
 * Mirrors the globe's tiering rather than sharing it, so that component stays
 * untouched. Phones and low-core machines skip the layer entirely: it is
 * decoration, and it is the first thing that should go.
 */
function detectTier(): Tier {
  if (typeof window === "undefined") return "pending";

  const small = window.matchMedia("(max-width: 900px)").matches;
  const lowCore =
    typeof navigator.hardwareConcurrency === "number" &&
    navigator.hardwareConcurrency <= 4;

  if (small || lowCore) return "off";

  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    return gl ? "on" : "off";
  } catch {
    return "off";
  }
}

export function ScrollBackground() {
  const [tier, setTier] = React.useState<Tier>("pending");
  const progress = useScrollProgress();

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

  React.useEffect(() => {
    // Decided after first paint, with a timeout so a busy or backgrounded tab
    // cannot leave the decision pending forever.
    const schedule =
      typeof window.requestIdleCallback === "function"
        ? (cb: () => void) => window.requestIdleCallback(cb, { timeout: 1500 })
        : (cb: () => void) => window.setTimeout(cb, 250);

    const handle = schedule(() => setTier(detectTier()));

    return () => {
      if (typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(handle as number);
      } else {
        window.clearTimeout(handle as number);
      }
    };
  }, []);

  if (tier !== "on") return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10"
      // Negative z-index paints above the body background but below every
      // in-flow element, which is exactly where a backdrop belongs.
    >
      <ScrollBackgroundScene progress={progress} animate={!reducedMotion} />
    </div>
  );
}
