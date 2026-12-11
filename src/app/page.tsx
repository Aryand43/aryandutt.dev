import { Link } from "next-view-transitions";

import { Globe } from "@/components/globe";
import { ProjectCard } from "@/components/project-card";
import { TimelinePreview } from "@/components/timeline";
import { ButtonLink } from "@/components/ui/button-link";
import { experience } from "@/lib/data/experience";
import { featuredProjects } from "@/lib/data/projects";
import { getAllPosts } from "@/lib/writing";
import { siteConfig } from "@/lib/site";
import { formatDate } from "@/lib/utils";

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
  const posts = getAllPosts().slice(0, 3);

  return (
    <div className="mx-auto max-w-5xl px-6">
      {/* ---------------------------------------------- Hero */}
      <section className="grid items-center gap-10 pt-16 pb-8 sm:pt-24 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16">
        <div>
          <h1 className="animate-rise text-balance text-hero font-medium">
            {siteConfig.name}
          </h1>

          <p
            className="animate-rise mt-6 max-w-xl text-pretty text-lead text-ink-muted"
            style={{ animationDelay: "70ms" }}
          >
            {siteConfig.summary}
          </p>

          <div
            className="animate-rise mt-9 flex flex-wrap gap-2.5"
            style={{ animationDelay: "130ms" }}
          >
            <ButtonLink href="/work" variant="primary">
              Selected work
            </ButtonLink>
            <ButtonLink href={`mailto:${siteConfig.email}`}>Email</ButtonLink>
          </div>
        </div>

        {/* Contained on every screen: a quiet figure, not a backdrop. */}
        <div
          className="animate-fade mx-auto w-full max-w-xs lg:max-w-none"
          style={{ animationDelay: "240ms" }}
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
        {featuredProjects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </section>

      {/* ---------------------------------------------- Experience */}
      <section aria-labelledby="experience-heading" className="pt-20">
        <SectionHeading
          id="experience-heading"
          title="Experience"
          action={{ href: "/experience", label: "Full record" }}
        />
        <TimelinePreview items={roles} />
      </section>

      {/* ---------------------------------------------- Writing */}
      {posts.length > 0 ? (
        <section aria-labelledby="writing-heading" className="pt-20">
          <SectionHeading
            id="writing-heading"
            title="Writing"
            action={{ href: "/writing", label: "All writing" }}
          />
          <ul>
            {posts.map((post) => (
              <li
                key={post.slug}
                className="grid gap-x-8 gap-y-1 border-b border-line-soft py-5 sm:grid-cols-[1fr_auto]"
              >
                <Link
                  href={`/writing/${post.slug}`}
                  className="font-medium text-ink transition-colors hover:text-accent"
                >
                  {post.title}
                </Link>
                <p className="label pt-1 sm:text-right">
                  {formatDate(post.date)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* ---------------------------------------------- Contact */}
      <section aria-labelledby="contact-heading" className="pt-20 pb-4">
        <SectionHeading id="contact-heading" title="Contact" />
        <div className="pt-8">
          <a
            href={`mailto:${siteConfig.email}`}
            className="break-all text-title font-medium transition-colors hover:text-accent"
          >
            {siteConfig.email}
          </a>
        </div>
      </section>
    </div>
  );
}
