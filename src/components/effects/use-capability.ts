"use client";

import * as React from "react";

/**
 * Runs a capability probe after first paint, without ever getting stranded.
 *
 * Three things can starve a naive `requestIdleCallback`:
 *   - a tab opened in the background,
 *   - a page prerendered by the browser before the user navigates to it,
 *   - a busy main thread.
 *
 * The `timeout` option only covers the third. A hidden document does not run
 * idle callbacks at all, so a page that initialises while hidden would keep
 * whatever the probe returned at that moment, forever. This races the idle
 * callback against a real timer and re-probes whenever the page becomes
 * visible, so the answer corrects itself once the page is actually on screen.
 */
export function useCapability<T>(probe: () => T, initial: T): T {
  const [value, setValue] = React.useState<T>(initial);

  React.useEffect(() => {
    let settled = false;

    const run = () => {
      if (settled) return;
      settled = true;
      setValue(probe());
    };

    const idle =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(run, { timeout: 1200 })
        : null;

    // Always race a real timer: idle callbacks can be starved entirely.
    const timer = window.setTimeout(run, 600);

    // If the first probe happened while hidden, redo it once visible. Viewport
    // and WebGL answers can both differ between those two states.
    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      settled = false;
      run();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      if (idle !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idle);
      }
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [probe]);

  return value;
}
