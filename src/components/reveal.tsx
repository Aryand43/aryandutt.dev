"use client";

import * as React from "react";

/**
 * Fades and lifts its content in the first time it scrolls into view.
 *
 * The element is server rendered visible. Only after hydration, and only if it
 * is still below the fold, is it hidden and handed to an IntersectionObserver.
 * Anything already on screen is left alone, so there is no flash, and without
 * JS or with reduced motion the content simply stays visible.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  /** Milliseconds, for staggering siblings that enter together. */
  delay?: number;
}) {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    el.dataset.reveal = "hidden";

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        el.dataset.reveal = "shown";
        observer.disconnect();
      },
      // The huge top margin counts everything above the viewport as in view,
      // so jumping down the page (End key, anchor link) never strands hidden
      // content behind the reader.
      { rootMargin: "100000px 0px -8% 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
