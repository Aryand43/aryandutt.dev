import type { Metadata } from "next";

import { PageIntro } from "@/components/page-intro";
import { Reveal } from "@/components/reveal";
import { education } from "@/lib/data/experience";
import {
  honors,
  organizations,
  publications,
  recommendations,
  skillGroups,
} from "@/lib/data/profile";

export const metadata: Metadata = {
  title: "About",
  description:
    "Aryan Dutt, software engineer intern at TikTok and computer science undergraduate at NTU Singapore, with research at the MIT Julia Lab and NTU SC3DP.",
  alternates: { canonical: "/about" },
};

const SECTION = "mt-16 scroll-mt-24";
const HEADING = "label draw-rule pb-4";
const ROW =
  "grid gap-x-8 gap-y-1 border-b border-line-soft py-5 sm:grid-cols-[1fr_auto]";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 pb-16">
      <PageIntro title="About" />

      <section
        className="animate-rise max-w-xl space-y-5 text-pretty leading-[1.75] text-ink-muted"
        style={{ animationDelay: "220ms" }}
      >
        <p>
          I&apos;m a computer science undergraduate at NTU Singapore, with a
          minor in Mathematics. I&apos;m a software engineer intern at TikTok,
          working on distributed payment infrastructure.
        </p>
        <p>
          I did research at the MIT Julia Lab on NeuralLyapunov.jl, and at
          NTU&apos;s Centre for 3D Printing on melt-pool monitoring and XRF
          models. My industry work includes the AIS feature pipeline at Akro,
          Ansible automation for InterSystems IRIS, and transaction anomaly
          detection at Tagit.
        </p>
        <p>
          I served two years of National Service in the Protective Security
          Command.
        </p>
      </section>

      <section id="publications" className={SECTION}>
        <Reveal className={HEADING}>
          <h2>Publications</h2>
        </Reveal>
        <ul>
          {publications.map((paper) => (
            <li key={paper.href}>
              <Reveal className={ROW}>
                <div>
                  <a
                    href={paper.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="font-medium text-pretty transition-colors hover:text-accent"
                  >
                    {paper.title}
                  </a>
                  <p className="mt-0.5 text-sm text-ink-muted">
                    {paper.authors}
                  </p>
                  <p className="mt-1 text-sm text-ink-faint">{paper.venue}</p>
                </div>
                <p className="label pt-1 sm:text-right">{paper.year}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section id="honors" className={SECTION}>
        <Reveal className={HEADING}>
          <h2>Honours</h2>
        </Reveal>
        <ul>
          {honors.map((honor) => (
            <li key={honor.name}>
              <Reveal className={ROW}>
                <div>
                  <p className="font-medium">{honor.name}</p>
                  {honor.detail ? (
                    <p className="mt-0.5 text-sm text-ink-muted">
                      {honor.detail}
                    </p>
                  ) : null}
                </div>
                <p className="label pt-1 sm:text-right">{honor.date}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section id="organizations" className={SECTION}>
        <Reveal className={HEADING}>
          <h2>University</h2>
        </Reveal>
        <ul>
          {organizations.map((org) => (
            <li key={org.name}>
              <Reveal className={ROW}>
                <div>
                  <p className="font-medium">{org.name}</p>
                  <p className="mt-0.5 text-sm text-ink-muted">{org.role}</p>
                  {org.detail ? (
                    <p className="mt-1 text-sm text-ink-faint">{org.detail}</p>
                  ) : null}
                </div>
                <p className="label pt-1 sm:text-right">{org.period}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section className={SECTION}>
        <Reveal className={HEADING}>
          <h2>Education</h2>
        </Reveal>
        <ul>
          {education.map((item) => (
            <li key={item.school}>
              <Reveal className={ROW}>
                <div>
                  <p className="font-medium">{item.school}</p>
                  <p className="mt-0.5 text-sm text-ink-muted">
                    {item.credential}
                  </p>
                </div>
                <p className="label pt-1 sm:text-right">{item.period}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section className={SECTION}>
        <Reveal className={HEADING}>
          <h2>Tools</h2>
        </Reveal>
        <dl>
          {skillGroups.map((group) => (
            <div
              key={group.title}
              className="grid gap-x-8 gap-y-1 border-b border-line-soft py-5 sm:grid-cols-[10rem_1fr]"
            >
              <dt className="font-medium">{group.title}</dt>
              <dd className="text-ink-muted">{group.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="recommendations" className={SECTION}>
        <Reveal className={HEADING}>
          <h2>Recommendations</h2>
        </Reveal>
        <ul className="mt-8 space-y-10">
          {recommendations.map((rec) => (
            <li key={rec.name}>
              <Reveal>
                <figure className="max-w-2xl">
                  <blockquote className="text-pretty leading-[1.75] text-ink-muted">
                    {rec.quote}
                  </blockquote>
                  <figcaption className="mt-3 text-sm">
                    <span className="font-medium">{rec.name}</span>
                    <span className="text-ink-faint">, {rec.title}</span>
                  </figcaption>
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
