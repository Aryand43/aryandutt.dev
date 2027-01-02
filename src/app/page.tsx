import * as React from "react";
import { Link } from "next-view-transitions";

import { Globe } from "@/components/globe";
import { HeroName } from "@/components/hero-name";
import { HoverList } from "@/components/hover-list";
import { Magnetic } from "@/components/magnetic";
import { ProjectCard } from "@/components/project-card";
import { Reveal } from "@/components/reveal";
import { SectionRail, type RailItem } from "@/components/section-rail";
import { TimelinePreview } from "@/components/timeline";
import { ButtonLink } from "@/components/ui/button-link";
import { experience } from "@/lib/data/experience";
import { featuredProjects } from "@/lib/data/projects";
import { siteConfig } from "@/lib/site";

const RAIL: RailItem[] = [
  { id: "top", label: "Intro" },
  { id: "work-heading", label: "Work" },
  { id: "experience-heading", label: "Experience" },
  { id: "contact-heading", label: "Contact" },
];

function SectionHeading({
  id,
  title,
  action,
}: {
  id: string;
  title: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="draw-rule flex items-baseline justify-between gap-6 pb-4">
      <h2 id={id} className="label scroll-mt-24">
        {title}
      </h2>
      {action ? (
        <Link
          href={action.href}
          className="shrink-0 text-sm text-ink-muted transition-colors hover:text-ink"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}

export default function HomePage() {
  // The data is already reverse chronological, so filtering keeps the order.
  const roles = experience.filter((role) => role.featured);
  const summaryWords = siteConfig.summary.split(" ");

  return (
    // Clipped sideways so the globe's bleed never adds horizontal scroll on phones.
    <div className="mx-auto max-w-5xl overflow-x-clip px-6">
      <SectionRail items={RAIL} />

      {/* ---------------------------------------------- Hero */}
      <section
        id="top"
        className="grid items-center gap-10 pt-16 pb-8 sm:pt-24 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16"
      >
        <div className="hero-drift">
          <HeroName name={siteConfig.name} />

          <p className="mt-4 max-w-xl text-pretty text-lead text-ink-muted">
            <span className="sr-only">{siteConfig.summary}</span>
            {/* Each word sharpens into place just after the one before it. */}
            <span aria-hidden>
              {summaryWords.map((word, index) => (
                <React.Fragment key={index}>
                  <span
                    className="animate-word inline-block"
                    style={{ animationDelay: `${520 + index * 32}ms` }}
                  >
                    {word}
                  </span>{" "}
                </React.Fragment>
              ))}
            </span>
          </p>

          <div
            className="animate-rise mt-9 flex flex-wrap gap-2.5"
            style={{ animationDelay: "1100ms" }}
          >
            <Magnetic>
              <ButtonLink href="/work" variant="primary">
                Selected work
              </ButtonLink>
            </Magnetic>
            <Magnetic>
              <ButtonLink href={`mailto:${siteConfig.email}`}>Email</ButtonLink>
            </Magnetic>
          </div>
        </div>

        {/* Contained on every screen: a quiet figure, not a backdrop. */}
        <div className="hero-globe-drift mx-auto w-full max-w-xs lg:max-w-none">
          <div className="animate-settle" style={{ animationDelay: "350ms" }}>
            <Globe />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------- Selected work */}
      <section aria-labelledby="work-heading" className="pt-16">
        <Reveal>
          <SectionHeading
            id="work-heading"
            title="Selected work"
            action={{ href: "/work", label: "All work" }}
          />
        </Reveal>
        <HoverList row="a" className="group/list">
          {featuredProjects.map((project) => (
            <Reveal key={project.slug}>
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </HoverList>
      </section>

      {/* ---------------------------------------------- Experience */}
      <section aria-labelledby="experience-heading" className="pt-20">
        <Reveal>
          <SectionHeading
            id="experience-heading"
            title="Experience"
            action={{ href: "/experience", label: "Full record" }}
          />
        </Reveal>
        <TimelinePreview items={roles} />
      </section>

      {/* ---------------------------------------------- Contact */}
      <section aria-labelledby="contact-heading" className="pt-20 pb-4">
        <Reveal>
          <SectionHeading id="contact-heading" title="Contact" />
        </Reveal>
        <Reveal className="pt-8" delay={80}>
          <a
            href={`mailto:${siteConfig.email}`}
            className="break-all text-title font-medium transition-colors hover:text-accent"
          >
            {siteConfig.email}
          </a>
        </Reveal>
      </section>
    </div>
  );
}
