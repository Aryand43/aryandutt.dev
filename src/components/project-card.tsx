import { Link } from "next-view-transitions";

import type { Project } from "@/lib/data/projects";

/** One row per project: title, one line, dates. Detail lives on the page. */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/work/${project.slug}`}
      className="group grid gap-x-8 gap-y-1 border-b border-line-soft py-6 sm:grid-cols-[1fr_auto]"
    >
      <div>
        <h3 className="text-balance text-lg font-medium text-ink transition-colors group-hover:text-accent">
          {project.title}
        </h3>
        <p className="mt-1.5 max-w-2xl text-pretty leading-relaxed text-ink-muted">
          {project.thesis}
        </p>
      </div>
      <p className="label pt-1.5 sm:text-right">{project.period}</p>
    </Link>
  );
}
