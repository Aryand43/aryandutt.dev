import type { Metadata } from "next";

import { HoverList } from "@/components/hover-list";
import { PageIntro } from "@/components/page-intro";
import { ProjectCard } from "@/components/project-card";
import { Reveal } from "@/components/reveal";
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

      <HoverList
        as="section"
        row="a"
        aria-label="Selected work"
        className="group/list border-t border-line-soft"
      >
        {featuredProjects.map((project, index) => (
          <div
            key={project.slug}
            className="animate-rise"
            style={{ animationDelay: `${200 + index * 60}ms` }}
          >
            <ProjectCard project={project} />
          </div>
        ))}
      </HoverList>

      {otherProjects.length > 0 ? (
        <section aria-labelledby="earlier-heading" className="pt-16">
          <h2
            id="earlier-heading"
            className="label border-b border-line-soft pb-4"
          >
            Earlier
          </h2>
          <HoverList row="a" className="group/list">
            {otherProjects.map((project) => (
              <Reveal key={project.slug}>
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </HoverList>
        </section>
      ) : null}
    </div>
  );
}
