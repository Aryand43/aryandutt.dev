import { Link } from "next-view-transitions";
import { ArrowRight } from "lucide-react";

import type { Project } from "@/lib/data/projects";

/**
 * One row per project: title, one line, dates. Detail lives on the page.
 * Inside a `group/list` parent, hovering one row dims its siblings.
 */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/work/${project.slug}`}
      className="group grid gap-x-8 gap-y-1 border-b border-line-soft py-6 transition-[border-color,opacity] duration-300 hover:border-ink-faint hover:opacity-100! focus-visible:opacity-100! group-hover/list:opacity-50 sm:grid-cols-[1fr_auto]"
    >
      {/* The copy nudges right on hover and the arrow slides in behind the title. */}
      <div className="transition-transform duration-300 ease-out-quint group-hover:translate-x-1.5 group-focus-visible:translate-x-1.5">
        <h3 className="flex items-center gap-2 text-lg font-medium text-ink">
          {/* Named so the title glides into the heading of the project page. */}
          <span
            className="text-balance"
            style={{ viewTransitionName: `project-${project.slug}` }}
          >
            {project.title}
          </span>
          <ArrowRight
            aria-hidden
            className="size-4 shrink-0 -translate-x-2 text-ink-muted opacity-0 transition-all duration-300 ease-out-quint group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
          />
        </h3>
        <p className="mt-1.5 max-w-2xl text-pretty leading-relaxed text-ink-muted">
          {project.thesis}
        </p>
      </div>
      <p className="label pt-1.5 sm:text-right">{project.period}</p>
    </Link>
  );
}
