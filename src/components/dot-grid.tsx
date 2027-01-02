"use client";

import * as React from "react";

const SPACING = 26;
const RADIUS = 190;

/**
 * A field of dots that only exists near the cursor.
 *
 * The page background is empty until the pointer moves; then the dots around it
 * surface, lean away from it and sink back as it passes. It echoes the dot
 * matrix the globe is drawn in. The grid is tied to the page rather than the
 * window, so it scrolls with the content.
 *
 * Mouse and trackpad only, and never under reduced motion. The loop runs only
 * while something is changing, so an idle page costs nothing.
 */
export function DotGrid() {
  const ref = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let width = 0;
    let height = 0;
    // Where the pointer is, where the glow has eased to, and how lit it is.
    let targetX = -1000;
    let targetY = -1000;
    let x = -1000;
    let y = -1000;
    let strength = 0;
    let wanted = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      schedule();
    };

    const draw = () => {
      frame = 0;

      x += (targetX - x) * 0.18;
      y += (targetY - y) * 0.18;
      strength += (wanted - strength) * 0.09;

      context.clearRect(0, 0, width, height);

      if (strength > 0.004) {
        // Offset by the scroll position so the dots belong to the page.
        const offsetY = -(window.scrollY % SPACING);
        const offsetX = ((width % SPACING) / 2) | 0;

        const firstColumn = Math.floor((x - RADIUS - offsetX) / SPACING);
        const lastColumn = Math.ceil((x + RADIUS - offsetX) / SPACING);
        const firstRow = Math.floor((y - RADIUS - offsetY) / SPACING);
        const lastRow = Math.ceil((y + RADIUS - offsetY) / SPACING);

        for (let row = firstRow; row <= lastRow; row += 1) {
          for (let column = firstColumn; column <= lastColumn; column += 1) {
            const baseX = offsetX + column * SPACING;
            const baseY = offsetY + row * SPACING;
            const dx = baseX - x;
            const dy = baseY - y;
            const distance = Math.hypot(dx, dy);
            if (distance > RADIUS) continue;

            const near = 1 - distance / RADIUS;
            const lit = near * near * strength;
            // Dots lean away from the pointer, most of all the nearest ones.
            const push = (near * near * 7) / Math.max(distance, 1);

            context.beginPath();
            context.arc(
              baseX + dx * push,
              baseY + dy * push,
              0.8 + near * 0.9,
              0,
              Math.PI * 2,
            );
            // Cyan at the centre, fading to the ink colour further out.
            context.fillStyle =
              near > 0.72
                ? `rgba(120, 212, 244, ${Math.min(0.9, lit * 1.1)})`
                : `rgba(226, 230, 236, ${lit * 0.6})`;
            context.fill();
          }
        }
      }

      const settled =
        Math.abs(targetX - x) < 0.3 &&
        Math.abs(targetY - y) < 0.3 &&
        Math.abs(wanted - strength) < 0.004;
      if (!settled) schedule();
    };

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      // Arriving from off the page: start at the pointer, do not sweep in.
      if (strength < 0.01) {
        x = event.clientX;
        y = event.clientY;
      }
      targetX = event.clientX;
      targetY = event.clientY;
      wanted = 1;
      schedule();
    };

    const onLeave = () => {
      wanted = 0;
      schedule();
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", schedule);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 size-full"
    />
  );
}
