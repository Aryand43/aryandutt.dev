"use client";

import * as React from "react";

/**
 * Lets its child lean toward the cursor while the cursor is over it.
 *
 * The outer element keeps its place in the layout and is what the pointer is
 * measured against; only the inner one moves, so the movement can never feed
 * back into the measurement. Mouse only, and off under reduced motion.
 */
export function Magnetic({
  children,
  strength = 0.2,
}: {
  children: React.ReactNode;
  /** Fraction of the cursor's offset from centre that the child travels. */
  strength?: number;
}) {
  const inner = React.useRef<HTMLSpanElement>(null);

  const handleMove = (event: React.PointerEvent<HTMLSpanElement>) => {
    if (event.pointerType !== "mouse" || !inner.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - (rect.left + rect.width / 2)) * strength;
    const y = (event.clientY - (rect.top + rect.height / 2)) * strength;

    inner.current.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  };

  const handleLeave = () => {
    if (inner.current) inner.current.style.transform = "";
  };

  return (
    <span
      className="inline-block"
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <span
        ref={inner}
        className="inline-block transition-transform duration-300 ease-out-quint will-change-transform"
      >
        {children}
      </span>
    </span>
  );
}
