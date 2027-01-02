"use client";

import * as React from "react";

export type RailItem = { id: string; label: string };

/**
 * A quiet index in the page margin: one tick per section, the current one drawn
 * longer with its name beside it.
 *
 * Only on wide screens, where the margin is otherwise empty. It is a shortcut,
 * not the navigation, so it is hidden from assistive technology: the same
 * sections are reachable through the headings.
 */
export function SectionRail({ items }: { items: RailItem[] }) {
  const [active, setActive] = React.useState(0);

  React.useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;

      // The current section is the last one whose top has passed a line 40%
      // down the viewport; at the very bottom it is always the final one.
      const line = window.innerHeight * 0.4;
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;

      let current = 0;
      items.forEach((item, index) => {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= line) current = index;
      });

      setActive(atBottom ? items.length - 1 : current);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  return (
    <nav
      aria-hidden
      className="animate-fade fixed top-1/2 left-8 z-10 hidden -translate-y-1/2 flex-col min-[1400px]:flex"
      style={{ animationDelay: "900ms" }}
    >
      {items.map((item, index) => {
        const current = index === active;

        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            tabIndex={-1}
            className="group flex h-7 items-center gap-3"
          >
            <span
              className={`h-px origin-left transition-[width,background-color] duration-500 ease-out-quint group-hover:w-8 group-hover:bg-ink ${
                current ? "w-8 bg-ink" : "w-4 bg-ink-faint/60"
              }`}
            />
            <span
              className={`label transition-[opacity,transform] duration-500 ease-out-quint group-hover:translate-x-0 group-hover:opacity-100 ${
                current
                  ? "translate-x-0 text-ink opacity-100"
                  : "-translate-x-1 opacity-0"
              }`}
            >
              {item.label}
            </span>
          </a>
        );
      })}
    </nav>
  );
}
