"use client";

import * as React from "react";

const RADIUS = 170;
const REST = 500;
const PEAK = 820;

/**
 * The name in the hero. Its letters rise into place on load, and afterwards
 * each one thickens as the cursor comes near, so the word swells under the hand
 * and relaxes behind it. This works because the typeface is a variable font:
 * weight is a continuous axis, not a fixed set of files.
 *
 * The heading's accessible name is the plain text; the letters are decoration.
 */
export function HeroName({ name }: { name: string }) {
  const letters = React.useRef<(HTMLSpanElement | null)[]>([]);

  React.useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;

    const paint = () => {
      frame = 0;

      for (const letter of letters.current) {
        if (!letter) continue;
        const rect = letter.getBoundingClientRect();
        const distance = Math.hypot(
          pointerX - (rect.left + rect.width / 2),
          pointerY - (rect.top + rect.height / 2),
        );
        const near = Math.max(0, 1 - distance / RADIUS);
        const weight = Math.round(REST + (PEAK - REST) * near * near);
        letter.style.fontVariationSettings = `"wght" ${weight}`;
      }
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    // The padding keeps descenders inside the clipping mask.
    <h1
      aria-label={name}
      className="overflow-hidden pb-[0.14em] text-hero font-medium"
    >
      <span aria-hidden className="block whitespace-nowrap">
        {Array.from(name).map((letter, index) => (
          <span
            key={index}
            className="animate-unmask inline-block"
            style={{ animationDelay: `${index * 35}ms` }}
          >
            <span
              ref={(el) => {
                letters.current[index] = el;
              }}
              className="inline-block transition-[font-variation-settings] duration-300 ease-out"
            >
              {letter === " " ? "\u00A0" : letter}
            </span>
          </span>
        ))}
      </span>
    </h1>
  );
}
