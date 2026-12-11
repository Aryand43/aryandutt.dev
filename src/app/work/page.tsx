import type { Metadata } from "next";

import { PageIntro } from "@/components/page-intro";
import { ProjectCard } from "@/components/project-card";
import { featuredProjects, otherProjects } from "@/lib/data/projects";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Selected engineering and research projects: point-in-time market data, maritime risk features, trading research, infrastructure automation, and scientific machine learning.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 pb-16">
      <PageIntro title="Work" />

      <section aria-label="Selected work" className="border-t border-line-soft">
        {featuredProjects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </section>

      {otherProjects.length > 0 ? (
        <section aria-labelledby="earlier-heading" className="pt-16">
          <h2
            id="earlier-heading"
            className="label border-b border-line-soft pb-4"
          >
            Earlier
          </h2>
          {otherProjects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </section>
      ) : null}
    </div>
  );
}
