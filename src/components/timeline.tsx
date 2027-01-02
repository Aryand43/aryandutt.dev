"use client";

import * as React from "react";

import { HoverList } from "@/components/hover-list";
import { Reveal } from "@/components/reveal";
import type { Experience } from "@/lib/data/experience";

/**
 * Compact preview: who, what, when. Each row opens to one line on what the
 * role was; the full record lives on /experience.
 */
export function TimelinePreview({ items }: { items: Experience[] }) {
  const [open, setOpen] = React.useState<string | null>(null);

  return (
    <HoverList as="ol" row="li" className="group/list">
      {items.map((role) => {
        const expanded = open === role.slug;
        const panelId = `role-${role.slug}`;

        return (
          <li
            key={role.slug}
            className="transition-opacity duration-300 group-hover/list:opacity-50 hover:opacity-100! focus-within:opacity-100!"
          >
            <Reveal className="border-b border-line-soft">
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpen(expanded ? null : role.slug)}
                className="grid w-full cursor-pointer grid-cols-[1fr_auto] items-start gap-x-6 py-5 text-left sm:grid-cols-[1fr_auto_auto]"
              >
                <span>
                  <span className="block font-medium text-ink">
                    {role.company}
                  </span>
                  <span className="mt-0.5 block text-sm text-ink-muted">
                    {role.role}
                    {role.mode ? ` · ${role.mode}` : null}
                  </span>
                  <span className="label mt-2 block sm:hidden">
                    {role.period}
                  </span>
                </span>
                <span className="label hidden pt-1 sm:block">
                  {role.period}
                </span>
                {/* A plus that turns into a cross. */}
                <svg
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                  className={`mt-1 size-4 fill-none stroke-current stroke-[1.25] text-ink-faint transition-transform duration-300 ease-out-quint ${
                    expanded ? "rotate-45" : ""
                  }`}
                >
                  <path d="M8 3v10M3 8h10" strokeLinecap="round" />
                </svg>
              </button>

              {/* Animating grid rows from 0fr to 1fr gives a true auto-height slide. */}
              <div
                id={panelId}
                inert={!expanded}
                className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out-quint ${
                  expanded
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="max-w-2xl pb-5 text-pretty text-sm leading-relaxed text-ink-muted">
                    {role.impact}
                  </p>
                </div>
              </div>
            </Reveal>
          </li>
        );
      })}
    </HoverList>
  );
}
