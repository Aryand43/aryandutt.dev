import { Link } from "next-view-transitions";

import { Globe } from "@/components/globe";
import { ProjectCard } from "@/components/project-card";
import { Reveal } from "@/components/reveal";
import { TimelinePreview } from "@/components/timeline";
import { ButtonLink } from "@/components/ui/button-link";
import { experience } from "@/lib/data/experience";
import { featuredProjects } from "@/lib/data/projects";
import { siteConfig } from "@/lib/site";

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
    <div className="flex items-baseline justify-between gap-6 border-b border-line-soft pb-4">
      <h2 id={id} className="label">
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

  return (
    // Clipped sideways so the globe's bleed never adds horizontal scroll on phones.
    <div className="mx-auto max-w-5xl overflow-x-clip px-6">
      {/* ---------------------------------------------- Hero */}
      <section className="grid items-center gap-10 pt-16 pb-8 sm:pt-24 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16">
        <div>
          {/* The padding keeps descenders inside the clipping mask. */}
          <h1
            aria-label={siteConfig.name}
            className="overflow-hidden pb-[0.14em] text-hero font-medium"
          >
            {/* Letters rise one after another; the label above is what is read. */}
            <span aria-hidden className="block whitespace-nowrap">
              {Array.from(siteConfig.name).map((letter, index) => (
                <span
                  key={index}
                  className="animate-unmask inline-block"
                  style={{ animationDelay: `${index * 35}ms` }}
                >
                  {letter === " " ? "\u00A0" : letter}
                </span>
              ))}
            </span>
          </h1>

          <p
            className="animate-rise mt-4 max-w-xl text-pretty text-lead text-ink-muted"
            style={{ animationDelay: "420ms" }}
          >
            {siteConfig.summary}
          </p>

          <div
            className="animate-rise mt-9 flex flex-wrap gap-2.5"
            style={{ animationDelay: "520ms" }}
          >
            <ButtonLink href="/work" variant="primary">
              Selected work
            </ButtonLink>
            <ButtonLink href={`mailto:${siteConfig.email}`}>Email</ButtonLink>
          </div>
        </div>

        {/* Contained on every screen: a quiet figure, not a backdrop. */}
        <div
          className="animate-settle mx-auto w-full max-w-xs lg:max-w-none"
          style={{ animationDelay: "350ms" }}
        >
          <Globe />
        </div>
      </section>

      {/* ---------------------------------------------- Selected work */}
      <section aria-labelledby="work-heading" className="pt-16">
        <SectionHeading
          id="work-heading"
          title="Selected work"
          action={{ href: "/work", label: "All work" }}
        />
        <div className="group/list">
          {featuredProjects.map((project) => (
            <Reveal key={project.slug}>
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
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
