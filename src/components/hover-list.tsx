"use client";

import * as React from "react";

/**
 * A list whose hover highlight glides from row to row instead of blinking on
 * and off: one soft panel that follows the pointer down the list.
 *
 * Rows are found with `row`, a selector matched upward from whatever is under
 * the pointer. Mouse only; touch has no hover to follow.
 */
export function HoverList({
  as: Tag = "div",
  row,
  className = "",
  children,
  ...props
}: {
  as?: "div" | "ol" | "section";
  row: string;
  className?: string;
  children: React.ReactNode;
} & React.AriaAttributes) {
  const panel = React.useRef<HTMLElement>(null);
  // A list may only contain list items, so the panel is one there.
  const Panel = Tag === "ol" ? "li" : "span";
  const shown = React.useRef(false);

  const handleMove = (event: React.PointerEvent<HTMLElement>) => {
    const el = panel.current;
    if (event.pointerType !== "mouse" || !el) return;

    const target = (event.target as HTMLElement).closest<HTMLElement>(row);
    if (!target || !event.currentTarget.contains(target)) return;

    const box = event.currentTarget.getBoundingClientRect();
    const rect = target.getBoundingClientRect();

    // Appearing from nothing: place it first, then fade, so it never slides in
    // from wherever it was last left.
    if (!shown.current) {
      el.style.transition = "opacity 300ms";
      shown.current = true;
    } else {
      el.style.transition = "";
    }

    el.style.transform = `translateY(${rect.top - box.top}px)`;
    el.style.height = `${rect.height}px`;
    el.style.opacity = "1";
  };

  const handleLeave = () => {
    shown.current = false;
    if (panel.current) panel.current.style.opacity = "0";
  };

  return (
    <Tag
      className={`relative isolate ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      {...props}
    >
      <Panel
        ref={panel as React.Ref<HTMLLIElement & HTMLSpanElement>}
        aria-hidden
        className="hover-panel block pointer-events-none absolute -inset-x-4 top-0 -z-10 rounded-xl opacity-0 transition-[transform,height,opacity] duration-300 ease-out-quint"
      />
      {children}
    </Tag>
  );
}
